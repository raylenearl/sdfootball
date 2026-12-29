import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import firebaseConfig from '../firebase-applet-config.json' with { type: 'json' };
import type { ArticleSourceLink, ScoutFocus } from '../src/types.ts';
import {
  extractJsonFromModelOutput,
  isSimilarHeadline,
  normalizeScoutDraft,
  normalizeScoutFocus,
  sanitizeHttpUrl,
  type ScoutDraftCandidate,
} from '../src/utils/newsScout.ts';

const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const BOOTSTRAPPED_ADMIN_EMAIL = 'sdfootballnetwork@gmail.com';
const SCOUT_USER_AGENT = 'SanDiegoFootballNetwork/1.0 (+https://www.sdfootball.net)';
const WIRE_CACHE_TTL_MS = 90_000;

interface CertCache {
  certs: Record<string, string>;
  expiresAtMs: number;
}

interface WireStoryItem {
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: string;
  channel: 'google-news' | 'social-buzz' | 'espn-nfl' | 'espn-ncaa';
}

interface CachedWireResult {
  fetchedAtMs: number;
  items: WireStoryItem[];
}

let certCache: CertCache | null = null;
let sharedAiClient: GoogleGenAI | null = null;
const wireCache = new Map<string, CachedWireResult>();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets.'
    );
    (err as Error & { status?: number }).status = 503;
    throw err;
  }
  if (!sharedAiClient) {
    sharedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return sharedAiClient;
}

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (certCache && Date.now() < certCache.expiresAtMs) {
    return certCache.certs;
  }
  const res = await fetch(FIREBASE_CERTS_URL, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Unable to fetch Firebase verification keys (HTTP ${res.status}).`);
  }
  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') ?? '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) : 3600;
  certCache = {
    certs,
    expiresAtMs: Date.now() + maxAgeSec * 1000,
  };
  return certs;
}

function base64UrlToBuffer(segment: string): Buffer {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export interface VerifiedAdminUser {
  uid: string;
  email: string;
}

/**
 * Cryptographically verifies a Firebase Auth ID token against Google's official
 * Firebase Secure Token public X.509 certificates and enforces verified admin identity.
 */
export async function verifyAdminIdToken(authHeader?: string): Promise<VerifiedAdminUser> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const err = new Error('Missing administrator authorization token.');
    (err as Error & { status?: number }).status = 401;
    throw err;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    const err = new Error('Invalid authentication token format.');
    (err as Error & { status?: number }).status = 401;
    throw err;
  }

  const [headerB64, payloadB64, sigB64] = parts;
  let header: { alg?: string; kid?: string };
  let payload: {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  try {
    header = JSON.parse(base64UrlToBuffer(headerB64).toString('utf8'));
    payload = JSON.parse(base64UrlToBuffer(payloadB64).toString('utf8'));
  } catch {
    const err = new Error('Malformed authentication token.');
    (err as Error & { status?: number }).status = 401;
    throw err;
  }

  if (header.alg !== 'RS256' || !header.kid) {
    const err = new Error('Unsupported authentication token algorithm.');
    (err as Error & { status?: number }).status = 401;
    throw err;
  }

  const certs = await getFirebasePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    certCache = null;
    const refreshed = await getFirebasePublicCerts();
    if (!refreshed[header.kid]) {
      const err = new Error('Authentication token signing key is unrecognized.');
      (err as Error & { status?: number }).status = 401;
      throw err;
    }
  }

  const activeCert = (certCache?.certs ?? certs)[header.kid];
  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const signature = base64UrlToBuffer(sigB64);
  if (!verifier.verify(activeCert, signature)) {
    const err = new Error('Invalid authentication token signature.');
    (err as Error & { status?: number }).status = 401;
    throw err;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;
  if (
    payload.aud !== FIREBASE_PROJECT_ID ||
    payload.iss !== expectedIssuer ||
    typeof payload.sub !== 'string' ||
    payload.sub.length === 0 ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300
  ) {
    const err = new Error('Authentication token expired or invalid for this app.');
    (err as Error & { status?: number }).status = 401;
    throw err;
  }

  if (
    payload.email_verified !== true ||
    typeof payload.email !== 'string' ||
    payload.email.toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  ) {
    const err = new Error('Forbidden: only the verified site administrator can run the News Scout.');
    (err as Error & { status?: number }).status = 403;
    throw err;
  }

  return {
    uid: payload.sub,
    email: payload.email,
  };
}

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCodePoint(code) : '';
    });
}

function stripHtmlTags(raw: string): string {
  return decodeXmlEntities(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractXmlTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(re);
  return match?.[1] ? match[1].trim() : '';
}

function parseGoogleNewsRss(
  xml: string,
  channel: 'google-news' | 'social-buzz',
  limit: number
): WireStoryItem[] {
  const items: WireStoryItem[] = [];
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];

  for (const block of itemMatches) {
    const rawTitle = decodeXmlEntities(extractXmlTag(block, 'title')).trim();
    const rawLink = decodeXmlEntities(extractXmlTag(block, 'link')).trim();
    const rawSource = stripHtmlTags(extractXmlTag(block, 'source'));
    const rawPubDate = decodeXmlEntities(extractXmlTag(block, 'pubDate')).trim();
    const rawDesc = stripHtmlTags(extractXmlTag(block, 'description'));

    const cleanUrl = sanitizeHttpUrl(rawLink);
    if (!rawTitle || !cleanUrl) continue;

    // Google News titles often end with " - Publisher"
    let title = rawTitle;
    let source = rawSource;
    const dashIdx = rawTitle.lastIndexOf(' - ');
    if (dashIdx > 20) {
      title = rawTitle.slice(0, dashIdx).trim();
      if (!source) {
        source = rawTitle.slice(dashIdx + 3).trim();
      }
    }

    items.push({
      title: title.slice(0, 220),
      description: rawDesc && rawDesc !== rawTitle ? rawDesc.slice(0, 320) : '',
      source: (source || 'Google News').slice(0, 80),
      url: cleanUrl,
      publishedAt: rawPubDate.slice(0, 50),
      channel,
    });

    if (items.length >= limit) break;
  }

  return items;
}

async function fetchGoogleNewsQuery(
  query: string,
  channel: 'google-news' | 'social-buzz',
  limit: number
): Promise<WireStoryItem[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/rss+xml, application/xml, text/xml',
      'User-Agent': SCOUT_USER_AGENT,
    },
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) {
    throw new Error(`Google News RSS returned HTTP ${res.status}`);
  }
  const xml = await res.text();
  return parseGoogleNewsRss(xml, channel, limit);
}

interface EspnNewsArticle {
  headline?: string;
  description?: string;
  published?: string;
  links?: { web?: { href?: string } };
  byline?: string;
}

async function fetchEspnFootballNews(
  sportPath: 'nfl' | 'college-football',
  limit: number
): Promise<WireStoryItem[]> {
  const url = `https://site.api.espn.com/apis/site/v2/sports/football/${sportPath}/news?limit=${limit}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': SCOUT_USER_AGENT,
    },
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) {
    throw new Error(`ESPN ${sportPath} news returned HTTP ${res.status}`);
  }
  const json = (await res.json()) as { articles?: EspnNewsArticle[] };
  const out: WireStoryItem[] = [];
  for (const a of json.articles ?? []) {
    const title = typeof a.headline === 'string' ? a.headline.trim() : '';
    const cleanUrl = sanitizeHttpUrl(a.links?.web?.href);
    if (!title || !cleanUrl) continue;
    out.push({
      title: title.slice(0, 220),
      description: typeof a.description === 'string' ? a.description.trim().slice(0, 320) : '',
      source: a.byline ? `ESPN (${a.byline.slice(0, 40)})` : 'ESPN',
      url: cleanUrl,
      publishedAt: typeof a.published === 'string' ? a.published.slice(0, 40) : '',
      channel: sportPath === 'nfl' ? 'espn-nfl' : 'espn-ncaa',
    });
  }
  return out;
}

async function gatherLiveFootballWire(
  focus: ScoutFocus,
  customTopic: string
): Promise<WireStoryItem[]> {
  const cacheKey = `${focus}::${customTopic.toLowerCase()}`;
  const cached = wireCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAtMs < WIRE_CACHE_TTL_MS) {
    return cached.items;
  }

  const tasks: Promise<WireStoryItem[]>[] = [];

  if (customTopic) {
    tasks.push(
      fetchGoogleNewsQuery(`${customTopic} football when:7d`, 'google-news', 10),
      fetchGoogleNewsQuery(`${customTopic} football rumors OR social media OR twitter when:7d`, 'social-buzz', 8)
    );
  }

  if (focus === 'nfl') {
    tasks.push(
      fetchEspnFootballNews('nfl', 12),
      fetchGoogleNewsQuery('NFL breaking news OR injury OR playoff race when:2d', 'google-news', 10),
      fetchGoogleNewsQuery('NFL rumors OR trade buzz OR coaching carousel OR twitter insider when:3d', 'social-buzz', 10)
    );
  } else if (focus === 'ncaa') {
    tasks.push(
      fetchEspnFootballNews('college-football', 12),
      fetchGoogleNewsQuery('college football CFP OR bowl game news when:3d', 'google-news', 10),
      fetchGoogleNewsQuery('college football transfer portal rumors OR coaching buzz OR recruiting twitter when:3d', 'social-buzz', 10)
    );
  } else if (focus === 'sandiego') {
    tasks.push(
      fetchGoogleNewsQuery(
        '"San Diego State football" OR "SDSU Aztecs football" OR "Holiday Bowl" OR "USD Toreros football" when:10d',
        'google-news',
        12
      ),
      fetchGoogleNewsQuery(
        '"San Diego" high school football OR "San Diego Strike Force" OR "San Diego Rebellion" OR "Snapdragon Stadium" football when:14d',
        'social-buzz',
        10
      ),
      fetchEspnFootballNews('college-football', 6)
    );
  } else if (focus === 'rumors') {
    tasks.push(
      fetchGoogleNewsQuery('NFL rumors OR coaching rumors OR quarterback rumors OR trade speculation when:3d', 'social-buzz', 12),
      fetchGoogleNewsQuery('college football transfer portal rumors OR coaching carousel rumors when:3d', 'social-buzz', 10),
      fetchGoogleNewsQuery('NFL OR CFB viral reaction twitter OR instagram OR locker room buzz when:3d', 'social-buzz', 8),
      fetchEspnFootballNews('nfl', 6)
    );
  } else {
    // 'all' or 'manual'
    tasks.push(
      fetchEspnFootballNews('nfl', 10),
      fetchEspnFootballNews('college-football', 10),
      fetchGoogleNewsQuery('NFL OR college football breaking news when:2d', 'google-news', 10),
      fetchGoogleNewsQuery('NFL OR college football rumors OR transfer portal OR insider twitter buzz when:3d', 'social-buzz', 10)
    );
  }

  const settled = await Promise.allSettled(tasks);
  const rawItems: WireStoryItem[] = [];
  for (const r of settled) {
    if (r.status === 'fulfilled') {
      rawItems.push(...r.value);
    }
  }

  // Deduplicate live wire items by URL and headline similarity
  const seenUrls = new Set<string>();
  const seenTitles: string[] = [];
  const deduped: WireStoryItem[] = [];

  for (const item of rawItems) {
    if (seenUrls.has(item.url)) continue;
    if (isSimilarHeadline(item.title, seenTitles)) continue;
    seenUrls.add(item.url);
    seenTitles.push(item.title);
    deduped.push(item);
    if (deduped.length >= 28) break;
  }

  if (deduped.length > 0) {
    if (wireCache.size > 20) {
      const oldestKey = wireCache.keys().next().value;
      if (oldestKey) wireCache.delete(oldestKey);
    }
    wireCache.set(cacheKey, { fetchedAtMs: Date.now(), items: deduped });
  }

  return deduped;
}

const FOCUS_PROMPTS: Record<ScoutFocus, string> = {
  all:
    'Cover the broadest, freshest American Football developments right now across the NFL (playoff race, injuries, coaching/QB rumors, roster moves), College Football / CFP / Bowl Season & Transfer Portal, and trending football buzz across Google News and social media.',
  nfl:
    'Focus on breaking NFL news, playoff race storylines, injury updates, locker-room reactions, coaching hot-seat/hiring rumors, and insider social media buzz.',
  ncaa:
    'Focus on College Football (NCAA FBS/FCS): College Football Playoff & Bowl games, Transfer Portal commitments and rumors, coaching carousel moves, and NIL/recruiting buzz.',
  sandiego:
    'Focus on San Diego football and Southern California gridiron news: San Diego State Aztecs (SDSU), USD Toreros, San Diego Bowl Week (Holiday Bowl / Poinsettia Bowl), CIF San Diego Section high school football recruiting/honors, San Diego Strike Force (IFL), San Diego Rebellion (WNFC), and local NFL/CFB players from San Diego.',
  rumors:
    'Focus specifically on trending American Football rumors, insider buzz, trade/free-agency speculation, coaching carousel whispers, transfer portal smoke, and viral social media football chatter — clearly distinguishing unconfirmed rumors from confirmed reports.',
  manual:
    'Focus on the custom American Football beat requested by the editor.',
};

async function createGeminiDraftInteraction(
  ai: GoogleGenAI,
  input: string,
  systemInstruction: string
) {
  const attempts: Array<{ model: string; thinkingLevel?: 'minimal' }> = [
    { model: 'gemini-3.5-flash-lite' },
    { model: 'gemini-3.5-flash-lite' },
    { model: 'gemini-helium', thinkingLevel: 'minimal' },
  ];

  let lastErr: unknown;
  for (let i = 0; i < attempts.length; i += 1) {
    const plan = attempts[i];
    try {
      return await ai.interactions.create({
        model: plan.model,
        input,
        system_instruction: systemInstruction,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
        },
        ...(plan.thinkingLevel
          ? { generation_config: { thinking_level: plan.thinkingLevel } }
          : {}),
        store: false,
      });
    } catch (err) {
      lastErr = err;
      const rawMsg = err instanceof Error ? err.message : String(err);
      const status = (err as { status?: number })?.status;
      const isRetryable =
        status === 429 ||
        status === 503 ||
        status === 500 ||
        rawMsg.includes('RESOURCE_EXHAUSTED') ||
        rawMsg.includes('UNAVAILABLE');

      if (!isRetryable || i === attempts.length - 1) {
        break;
      }
      const backoffMs = 600 * Math.pow(2, i) + Math.floor(Math.random() * 200);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }
  throw lastErr;
}

export interface ScoutRunRequest {
  focus: ScoutFocus;
  customTopic?: string;
  count: number;
  existingTitles: string[];
}

export interface ScoutRunResult {
  drafts: ScoutDraftCandidate[];
  groundingSources: ArticleSourceLink[];
  scannedAt: string;
  focus: ScoutFocus;
}

export async function runFootballNewsScout(req: ScoutRunRequest): Promise<ScoutRunResult> {
  const ai = getGeminiClient();
  const focus = normalizeScoutFocus(req.focus);
  const count = Math.max(1, Math.min(3, Math.round(req.count || 2)));
  const customTopic = (req.customTopic ?? '').trim().slice(0, 160);
  const existingTitles = (req.existingTitles ?? [])
    .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
    .map((t) => t.trim().slice(0, 180))
    .slice(0, 40);

  const now = new Date();
  const todayReadable = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/Los_Angeles',
    timeZoneName: 'short',
  }).format(now);

  // 1. Fetch live Google News, social buzz, and ESPN football wire stories
  const allWireItems = await gatherLiveFootballWire(focus, customTopic);
  if (allWireItems.length === 0) {
    const err = new Error(
      'Unable to fetch live American Football feeds from Google News or ESPN right now. Please try again shortly.'
    );
    (err as Error & { status?: number }).status = 502;
    throw err;
  }

  // Prefer fresh wire stories that don't overlap already covered headlines
  const freshWireItems = allWireItems.filter(
    (item) => !isSimilarHeadline(item.title, existingTitles)
  );
  const selectedWire = (freshWireItems.length >= count ? freshWireItems : allWireItems).slice(0, 14);

  const wireDossier = selectedWire
    .map((item, idx) => {
      const parts = [
        `[${idx + 1}] (${item.channel} | ${item.source}${item.publishedAt ? ` | ${item.publishedAt}` : ''})`,
        `Headline: ${item.title}`,
        item.description ? `Summary: ${item.description}` : '',
        `URL: ${item.url}`,
      ].filter(Boolean);
      return parts.join('\n');
    })
    .join('\n\n');

  const systemInstruction = `You are the Senior Football News Desk Editor for San Diego Football Network (sdfootball.net).
You will be given a LIVE WIRE DOSSIER just pulled from Google News, social media buzz coverage, and ESPN American Football feeds.
Your job is to select the most newsworthy stories or rumors from the dossier and write 100% ORIGINAL, publication-ready newsroom articles for editorial approval.

STRICT EDITORIAL RULES:
1. Base EVERY factual claim, score, injury, transaction, rumor, and name ONLY on the provided LIVE WIRE DOSSIER. Never invent scores, stats, quotes, signings, or dates not supported by the dossier.
2. Every article must be 100% originally written in crisp, authoritative sports journalism prose — never copy sentences verbatim from the wire headlines or summaries.
3. For rumors, trade/coaching whispers, or social media chatter, clearly attribute the report as buzz/speculation (set storyType to "rumor").
4. Write 4 well-developed paragraphs per article (concise, concrete, rich with context and playoff/season/program implications).
5. Avoid duplicating any headline already listed under "Already Covered Headlines".
6. For each article's "sourceIndices", include the 1-based dossier index numbers (e.g. [1, 4]) of the wire items that informed that article.
7. Return ONLY valid JSON matching this exact shape:
{
  "articles": [
    {
      "storyType": "breaking" | "rumor" | "analysis" | "recap",
      "league": "NFL" | "NCAAF" | "FCS" | "IFL" | "WNFC" | "JUCO" | "CIFSDS",
      "categories": ["pro" | "college" | "juco" | "prep"],
      "kicker": "Short beat kicker, max 80 chars",
      "title": "Punchy original headline, max 140 chars",
      "deck": "1-2 sentence summary deck, max 260 chars",
      "caption": "Short editorial visual caption, max 180 chars",
      "imageAlt": "Short alt description of the topic, max 140 chars",
      "body": ["Paragraph 1...", "Paragraph 2...", "Paragraph 3...", "Paragraph 4..."],
      "pullQuote": "One sharp editorial takeaway sentence summarizing the stakes",
      "keyNumbers": [
        { "label": "Short Metric Label", "value": "Stat or Date" }
      ],
      "sourceSummary": "Brief note for the admin editor citing which news outlets or social buzz items sparked this story.",
      "sourceIndices": [1, 2]
    }
  ]
}`;

  const promptLines = [
    `Current date and time: ${todayReadable}.`,
    `Requested beat focus: ${FOCUS_PROMPTS[focus]}`,
    customTopic ? `Editor custom topic priority: "${customTopic}"` : '',
    `Produce exactly ${count} distinct, fresh, original American Football article drafts grounded strictly in the LIVE WIRE DOSSIER below.`,
    existingTitles.length > 0
      ? `Already Covered Headlines (DO NOT repeat these topics or angles):\n- ${existingTitles.join('\n- ')}`
      : '',
    `LIVE WIRE DOSSIER:\n\n${wireDossier}`,
    'Return ONLY the JSON object with the "articles" array.',
  ].filter(Boolean);

  let interaction;
  try {
    interaction = await createGeminiDraftInteraction(
      ai,
      promptLines.join('\n\n'),
      systemInstruction
    );
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const status = (err as { status?: number })?.status;
    if (status === 403 || rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')) {
      const wrapped = new Error(
        'Gemini API key error. Please check your GEMINI_API_KEY in Settings > Secrets.'
      );
      (wrapped as Error & { status?: number }).status = 502;
      throw wrapped;
    }
    if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
      const wrapped = new Error(
        'Gemini API quota or rate limit reached. Wait a moment and try again, or select a billing-enabled API key in Settings > Secrets for higher quota.'
      );
      (wrapped as Error & { status?: number }).status = 429;
      throw wrapped;
    }
    throw err;
  }

  const outputText = interaction.output_text ?? '';
  const parsed = extractJsonFromModelOutput(outputText);
  const rawArticles = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { articles?: unknown }).articles)
      ? (parsed as { articles: unknown[] }).articles
      : [];

  const allWireSources: ArticleSourceLink[] = selectedWire.map((item) => ({
    title: `${item.source}: ${item.title}`.slice(0, 120),
    url: item.url,
  }));

  const drafts: ScoutDraftCandidate[] = [];
  const seenTitles = [...existingTitles];
  const usedSourcesMap = new Map<string, ArticleSourceLink>();

  for (const entry of rawArticles) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;

    // Map cited 1-based sourceIndices back to verified live wire URLs
    const articleWireSources: ArticleSourceLink[] = [];
    if (Array.isArray(obj.sourceIndices)) {
      for (const idxRaw of obj.sourceIndices) {
        const idx = typeof idxRaw === 'number' ? Math.round(idxRaw) - 1 : -1;
        const item = selectedWire[idx];
        if (item) {
          const link: ArticleSourceLink = {
            title: `${item.source}: ${item.title}`.slice(0, 120),
            url: item.url,
          };
          articleWireSources.push(link);
          usedSourcesMap.set(link.url, link);
        }
      }
    }

    const fallbackSources =
      articleWireSources.length > 0 ? articleWireSources : allWireSources.slice(0, 2);

    const normalized = normalizeScoutDraft(
      obj,
      fallbackSources,
      focus,
      now
    );
    if (!normalized) continue;
    if (isSimilarHeadline(normalized.title, seenTitles)) continue;
    seenTitles.push(normalized.title);
    drafts.push(normalized);
    if (drafts.length >= count) break;
  }

  const groundingSources =
    usedSourcesMap.size > 0
      ? Array.from(usedSourcesMap.values())
      : allWireSources.slice(0, 8);

  return {
    drafts,
    groundingSources,
    scannedAt: now.toISOString(),
    focus,
  };
}
