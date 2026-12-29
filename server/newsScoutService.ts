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

interface CertCache {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let certCache: CertCache | null = null;
let sharedAiClient: GoogleGenAI | null = null;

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
    // Force refresh once in case Google rotated keys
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

const FOCUS_PROMPTS: Record<ScoutFocus, string> = {
  all:
    'Cover the broadest, freshest American Football developments right now across the NFL (playoff race, injuries, coaching/QB rumors, roster moves), College Football / CFP / Bowl Season & Transfer Portal, and any trending football stories on Google News, X (Twitter), Instagram, and Reddit.',
  nfl:
    'Focus on breaking NFL news, playoff race storylines, injury updates, locker-room reactions, coaching hot-seat/hiring rumors, and insider social media buzz (X/Twitter & Google News).',
  ncaa:
    'Focus on College Football (NCAA FBS/FCS): College Football Playoff & Bowl games, Transfer Portal commitments and rumors, coaching carousel moves, NIL/recruiting buzz from Google News and social media.',
  sandiego:
    'Focus on San Diego football and Southern California gridiron news: San Diego State Aztecs (SDSU), USD Toreros, San Diego Bowl Week (Holiday Bowl / Poinsettia Bowl), CIF San Diego Section high school football recruiting/honors, San Diego Strike Force (IFL), San Diego Rebellion (WNFC), and local NFL/CFB players from San Diego.',
  rumors:
    'Focus specifically on trending American Football rumors, insider buzz, trade/free-agency speculation, coaching carousel whispers, transfer portal smoke, and viral social media football chatter on X/Twitter, Instagram, and sports talk — clearly distinguishing unconfirmed rumors from confirmed reports.',
  manual:
    'Focus on the custom American Football beat requested by the editor.',
};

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

  const systemInstruction = `You are the Senior Football News Desk Editor for San Diego Football Network (sdfootball.net).
Your job is to actively search Google News, sports outlets, and public social media discussions (X/Twitter football insiders, Instagram, Reddit r/nfl & r/CFB, and beat reporters) for the newest American Football news stories and rumors happening right now, then write 100% ORIGINAL, publication-ready newsroom articles for editorial approval.

STRICT EDITORIAL RULES:
1. Search live Google & public social media coverage using the google_search tool before writing. Never fabricate game scores, signings, injuries, quotes, or dates.
2. Every article must be 100% originally written in crisp, authoritative sports journalism prose — never copy sentences from source articles.
3. For rumors or social media chatter, clearly attribute what insiders/fans are discussing and distinguish speculation from confirmed reporting (set storyType to "rumor").
4. Write 4 to 5 well-developed paragraphs per article (concise, concrete, rich with verified context and implications).
5. Avoid duplicating any headline already listed under "Already Covered Headlines".
6. Return ONLY valid JSON matching this exact shape (no markdown prose outside JSON):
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
      "sourceSummary": "Brief note for the admin editor citing which news outlets or social media insiders sparked this story.",
      "sources": [
        { "title": "Outlet / Post Title", "url": "https://..." }
      ]
    }
  ]
}`;

  const promptLines = [
    `Current date and time: ${todayReadable}.`,
    `Requested beat focus: ${FOCUS_PROMPTS[focus]}`,
    customTopic ? `Editor custom topic priority: "${customTopic}"` : '',
    `Produce exactly ${count} distinct, fresh, original American Football article drafts based on what is trending RIGHT NOW on Google and social media.`,
    existingTitles.length > 0
      ? `Already Covered Headlines (DO NOT repeat these topics or angles):\n- ${existingTitles.join('\n- ')}`
      : '',
    'Return ONLY the JSON object with the "articles" array.',
  ].filter(Boolean);

  let interaction;
  try {
    interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptLines.join('\n\n'),
      system_instruction: systemInstruction,
      tools: [{ type: 'google_search' }],
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });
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
        'Gemini API rate limit reached. Wait a moment and try scanning again.'
      );
      (wrapped as Error & { status?: number }).status = 429;
      throw wrapped;
    }
    throw err;
  }

  // Extract verified web citations from Google Search grounding annotations
  const groundingMap = new Map<string, ArticleSourceLink>();
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url) {
              const cleanUrl = sanitizeHttpUrl(ann.url);
              if (cleanUrl && !groundingMap.has(cleanUrl)) {
                groundingMap.set(cleanUrl, {
                  url: cleanUrl,
                  title: (ann.title || new URL(cleanUrl).hostname.replace(/^www\./, '')).slice(0, 120),
                });
              }
            }
          }
        }
      }
    }
  }
  const groundingSources = Array.from(groundingMap.values());

  const outputText = interaction.output_text ?? '';
  const parsed = extractJsonFromModelOutput(outputText);
  const rawArticles = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { articles?: unknown }).articles)
      ? (parsed as { articles: unknown[] }).articles
      : [];

  const drafts: ScoutDraftCandidate[] = [];
  const seenTitles = [...existingTitles];

  for (const entry of rawArticles) {
    if (!entry || typeof entry !== 'object') continue;
    const normalized = normalizeScoutDraft(
      entry as Record<string, unknown>,
      groundingSources,
      focus,
      now
    );
    if (!normalized) continue;
    if (isSimilarHeadline(normalized.title, seenTitles)) continue;
    seenTitles.push(normalized.title);
    drafts.push(normalized);
    if (drafts.length >= count) break;
  }

  return {
    drafts,
    groundingSources,
    scannedAt: now.toISOString(),
    focus,
  };
}
