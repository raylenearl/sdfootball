import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  buildMatchupKey,
  parseEspnScoreboardEvents,
  type EspnEvent,
  type LiveScorePatch,
} from './src/utils/liveScoreSync.ts';
import type { LeagueId } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const CACHE_TTL_MS = 30_000;

const ESPN_ENDPOINTS: { league: Exclude<LeagueId, 'ALL'>; url: string }[] = [
  {
    league: 'NFL',
    url: 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard',
  },
  {
    league: 'NCAAF',
    url: 'https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?seasontype=3&groups=80&limit=60',
  },
  {
    league: 'FCS',
    url: 'https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?seasontype=3&groups=81&limit=40',
  },
];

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
  let liveCount = 0;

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
    if (r.status === 'fulfilled') {
      sources[ep.league] = { ok: true, count: r.value.list.length };
      for (const patch of r.value.list) {
        const key = buildMatchupKey(patch.league, patch.awayCode, patch.homeCode);
        patches[key] = patch;
        if (patch.status === 'live') liveCount += 1;
      }
    } else {
      sources[ep.league] = { ok: false, count: 0 };
      console.error(`[live-scores] ${ep.league} fetch failed:`, r.reason);
    }
  }

  const payload: CachedLiveScores['payload'] = {
    patches,
    syncedAt: new Date().toISOString(),
    count: Object.keys(patches).length,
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
