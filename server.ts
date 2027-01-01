import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  runFootballNewsScout,
  verifyAdminIdToken,
} from './server/newsScoutService.ts';
import { normalizeScoutFocus } from './src/utils/newsScout.ts';
import {
  ESPN_ENDPOINTS,
  ESPN_SUMMARY_BASE,
  applyLivePatchToMap,
  parseEspnScoreboardEvents,
  type EspnEvent,
  type LiveScorePatch,
} from './src/utils/liveScoreSync.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const CACHE_TTL_MS = 30_000;

interface CachedLiveScores {
  fetchedAtMs: number;
  payload: {
    patches: Record<string, LiveScorePatch>;
    syncedAt: string;
    count: number;
    liveCount: number;
    sources: Record<string, { ok: boolean; count: number }>;
  };
}

let cached: CachedLiveScores | null = null;
let inFlightFetch: Promise<CachedLiveScores['payload']> | null = null;

async function fetchUpstreamLiveScores(): Promise<CachedLiveScores['payload']> {
  const patches: Record<string, LiveScorePatch> = {};
  const sources: Record<string, { ok: boolean; count: number }> = {};

  const results = await Promise.allSettled(
    ESPN_ENDPOINTS.map(async (ep) => {
      const res = await fetch(ep.url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'SanDiegoFootballNetwork/1.0',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${ep.league}`);
      }
      const json = (await res.json()) as { events?: EspnEvent[] };
      return {
        league: ep.league,
        list: parseEspnScoreboardEvents(ep.league, json.events ?? []),
      };
    })
  );

  for (let i = 0; i < results.length; i += 1) {
    const ep = ESPN_ENDPOINTS[i];
    const r = results[i];
    const prev = sources[ep.league] ?? { ok: false, count: 0 };
    if (r.status === 'fulfilled') {
      sources[ep.league] = { ok: true, count: prev.count + r.value.list.length };
      for (const patch of r.value.list) {
        applyLivePatchToMap(patches, patch);
      }
    } else {
      sources[ep.league] = prev;
      console.error(`[live-scores] ${ep.league} fetch failed:`, r.reason);
    }
  }

  const allPatches = Object.values(patches);
  const liveCount = allPatches.filter((p) => p.status === 'live').length;

  const payload: CachedLiveScores['payload'] = {
    patches,
    syncedAt: new Date().toISOString(),
    count: allPatches.length,
    liveCount,
    sources,
  };

  if (payload.count > 0) {
    cached = { fetchedAtMs: Date.now(), payload };
  }
  return payload;
}

async function getLiveScores(force: boolean): Promise<CachedLiveScores['payload']> {
  if (!force && cached && Date.now() - cached.fetchedAtMs < CACHE_TTL_MS) {
    return cached.payload;
  }
  if (!inFlightFetch) {
    inFlightFetch = fetchUpstreamLiveScores().finally(() => {
      inFlightFetch = null;
    });
  }
  return inFlightFetch;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  const summaryCache = new Map<
    string,
    { fetchedAtMs: number; ttlMs: number; data: unknown }
  >();
  const summaryInFlight = new Map<string, Promise<unknown>>();
  const SUMMARY_LIVE_TTL_MS = 20_000;
  const SUMMARY_FINAL_TTL_MS = 10 * 60_000;
  const SUMMARY_TIMEOUT_MS = 10_000;

  async function fetchEspnSummaryJson(url: string): Promise<unknown> {
    let lastErr: unknown;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const upstream = await fetch(url, {
          headers: {
            Accept: 'application/json',
            'User-Agent': 'SanDiegoFootballNetwork/1.0',
          },
          signal: AbortSignal.timeout(SUMMARY_TIMEOUT_MS),
        });
        if (!upstream.ok) {
          const err = new Error(`HTTP ${upstream.status} from ESPN summary`);
          (err as Error & { status?: number }).status = upstream.status;
          throw err;
        }
        return await upstream.json();
      } catch (err) {
        lastErr = err;
        const status = (err as { status?: number })?.status;
        // Do not retry non-transient 4xx responses
        if (typeof status === 'number' && status >= 400 && status < 500) {
          throw err;
        }
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 250));
        }
      }
    }
    throw lastErr;
  }

  function isTimeoutError(err: unknown): boolean {
    if (!err || typeof err !== 'object') return false;
    const name = (err as { name?: string }).name;
    return name === 'TimeoutError' || name === 'AbortError';
  }

  app.get('/api/game-summary', async (req, res) => {
    const league = String(req.query.league ?? '').toUpperCase();
    const eventId = String(req.query.eventId ?? '');
    if (
      (league !== 'NFL' && league !== 'NCAAF' && league !== 'FCS') ||
      !/^\d{5,15}$/.test(eventId)
    ) {
      res.status(400).json({ error: 'Invalid league or eventId parameter.' });
      return;
    }

    const cacheKey = `${league}:${eventId}`;
    const hit = summaryCache.get(cacheKey);
    if (hit && Date.now() - hit.fetchedAtMs < hit.ttlMs) {
      res.setHeader('Cache-Control', 'no-cache');
      res.json(hit.data);
      return;
    }

    let pending = summaryInFlight.get(cacheKey);
    if (!pending) {
      const url = `${ESPN_SUMMARY_BASE[league]}?event=${encodeURIComponent(eventId)}`;
      pending = fetchEspnSummaryJson(url)
        .then((data) => {
          const completed = Boolean(
            (data as { header?: { competitions?: { status?: { type?: { completed?: boolean } } }[] } })
              ?.header?.competitions?.[0]?.status?.type?.completed
          );
          if (summaryCache.size > 100) {
            const oldestKey = summaryCache.keys().next().value;
            if (oldestKey) summaryCache.delete(oldestKey);
          }
          summaryCache.set(cacheKey, {
            fetchedAtMs: Date.now(),
            ttlMs: completed ? SUMMARY_FINAL_TTL_MS : SUMMARY_LIVE_TTL_MS,
            data,
          });
          return data;
        })
        .finally(() => {
          summaryInFlight.delete(cacheKey);
        });
      summaryInFlight.set(cacheKey, pending);
    }

    try {
      const data = await pending;
      res.setHeader('Cache-Control', 'no-cache');
      res.json(data);
    } catch (err) {
      if (hit) {
        // Serve stale cached summary cleanly rather than failing the user
        res.setHeader('Cache-Control', 'no-cache');
        res.json(hit.data);
        return;
      }
      if (isTimeoutError(err)) {
        console.warn(`[game-summary] upstream timeout for ${cacheKey}`);
        res.status(504).json({ error: 'Game summary request timed out.' });
        return;
      }
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[game-summary] upstream unavailable for ${cacheKey}: ${msg}`);
      res.status(502).json({ error: 'Game summary is temporarily unavailable.' });
    }
  });

  app.get('/api/live-scores', async (req, res) => {
    try {
      const force = req.query.force === '1';
      const payload = await getLiveScores(force);
      if (payload.count === 0) {
        res.status(502).json({
          error: 'Live scoreboard feed is temporarily unavailable.',
          ...payload,
        });
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.json(payload);
    } catch (err) {
      console.error('[live-scores] unexpected error:', err);
      res.status(502).json({
        error: 'Unable to reach live scoreboard feed.',
      });
    }
  });

  let scoutInFlight = false;
  app.use('/api/admin', express.json({ limit: '32kb' }));

  app.post('/api/admin/news-scout', async (req, res) => {
    try {
      await verifyAdminIdToken(req.headers.authorization);
    } catch (err) {
      const status = (err as { status?: number })?.status ?? 401;
      const message = err instanceof Error ? err.message : 'Unauthorized.';
      res.status(status).json({ error: message });
      return;
    }

    if (scoutInFlight) {
      res.status(409).json({ error: 'A news scout scan is already in progress. Please wait a moment.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const focus = normalizeScoutFocus(body.focus);
    const customTopic =
      typeof body.customTopic === 'string' ? body.customTopic.trim().slice(0, 160) : '';
    const countRaw = typeof body.count === 'number' ? body.count : 2;
    const count = Math.max(1, Math.min(3, Math.round(countRaw)));
    const existingTitles = Array.isArray(body.existingTitles)
      ? body.existingTitles
          .filter((t): t is string => typeof t === 'string')
          .map((t) => t.trim().slice(0, 180))
          .filter(Boolean)
          .slice(0, 40)
      : [];

    scoutInFlight = true;
    try {
      const result = await runFootballNewsScout({
        focus,
        customTopic,
        count,
        existingTitles,
      });
      res.setHeader('Cache-Control', 'no-store');
      res.json(result);
    } catch (err) {
      const status = (err as { status?: number })?.status ?? 502;
      const message =
        err instanceof Error ? err.message : 'Unable to complete the football news scout scan.';
      console.error('[news-scout] error:', message);
      res.status(status >= 400 && status < 600 ? status : 502).json({ error: message });
    } finally {
      scoutInFlight = false;
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `San Diego Football Network server listening on http://localhost:${PORT}`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
