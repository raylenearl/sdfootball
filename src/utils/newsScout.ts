import type {
  Article,
  ArticleSourceLink,
  EditorialDraftDoc,
  LeagueId,
  PublishedArticleDoc,
  ScoutFocus,
  ScoutStoryType,
  SportCategory,
} from '../types';

export const SCOUT_LIMITS = {
  articleIdMax: 128,
  kickerMax: 120,
  titleMax: 240,
  deckMax: 500,
  publishedAgoMax: 40,
  readTimeMax: 30,
  imageUrlMax: 500,
  imageAltMax: 240,
  captionMax: 320,
  bodyMaxItems: 12,
  paragraphMaxChars: 2000,
  pullQuoteMax: 400,
  keyNumbersMax: 4,
  sourceSummaryMax: 500,
  sourcesMax: 8,
  publishedAtIsoMax: 40,
} as const;

export type ScoutVisualKey =
  | 'scout-breaking-news'
  | 'scout-rumor-wire'
  | 'scout-nfl-wire'
  | 'scout-college-wire';

const VALID_LEAGUES = new Set<Exclude<LeagueId, 'ALL'>>([
  'NCAAF',
  'FCS',
  'NFL',
  'IFL',
  'WNFC',
  'JUCO',
  'CIFSDS',
]);

const VALID_CATEGORIES = new Set<Exclude<SportCategory, 'all'>>([
  'college',
  'pro',
  'juco',
  'prep',
]);

const VALID_STORY_TYPES = new Set<ScoutStoryType>([
  'breaking',
  'rumor',
  'analysis',
  'recap',
]);

const VALID_SCOUT_FOCUSES = new Set<ScoutFocus>([
  'all',
  'nfl',
  'ncaa',
  'sandiego',
  'rumors',
  'manual',
]);

const VALID_VISUAL_KEYS = new Set<ScoutVisualKey>([
  'scout-breaking-news',
  'scout-rumor-wire',
  'scout-nfl-wire',
  'scout-college-wire',
]);

export interface ScoutDraftCandidate {
  articleId: string;
  storyType: ScoutStoryType;
  scoutFocus: ScoutFocus;
  league: Exclude<LeagueId, 'ALL'>;
  categories: Exclude<SportCategory, 'all'>[];
  kicker: string;
  title: string;
  deck: string;
  publishedAgo: string;
  readTime: string;
  visualKey: ScoutVisualKey;
  imageUrl: string;
  imageAlt: string;
  caption: string;
  body: string[];
  pullQuote: string;
  keyNumbers: { label: string; value: string }[];
  sourceSummary: string;
  sources: ArticleSourceLink[];
}

export function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > SCOUT_LIMITS.imageUrlMax) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, SCOUT_LIMITS.imageUrlMax);
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeImageUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/assets/') && !trimmed.includes('..')) {
    return trimmed.slice(0, SCOUT_LIMITS.imageUrlMax);
  }
  return sanitizeHttpUrl(trimmed) ?? '';
}

export function slugifyArticleId(title: string, now: Date = new Date()): string {
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  const suffix = Math.abs(
    Array.from(`${title}:${datePart}`).reduce(
      (hash, ch) => ((hash << 5) - hash + ch.charCodeAt(0)) | 0,
      0
    )
  )
    .toString(36)
    .slice(0, 6);
  const combined = `scout-${datePart}-${slug || 'story'}-${suffix || '1'}`;
  return combined.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, SCOUT_LIMITS.articleIdMax);
}

export function formatEditorialDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/Los_Angeles',
  }).format(now);
}

export function normalizeLeague(raw: unknown): Exclude<LeagueId, 'ALL'> {
  if (typeof raw === 'string') {
    const upper = raw.trim().toUpperCase();
    if (VALID_LEAGUES.has(upper as Exclude<LeagueId, 'ALL'>)) {
      return upper as Exclude<LeagueId, 'ALL'>;
    }
    if (upper === 'NCAA' || upper === 'CFB' || upper === 'FBS') return 'NCAAF';
    if (upper === 'PREP' || upper === 'HS' || upper === 'CIF') return 'CIFSDS';
  }
  return 'NFL';
}

export function inferCategoriesForLeague(
  league: Exclude<LeagueId, 'ALL'>,
  rawCategories?: unknown
): Exclude<SportCategory, 'all'>[] {
  const picked: Exclude<SportCategory, 'all'>[] = [];
  if (Array.isArray(rawCategories)) {
    for (const entry of rawCategories) {
      if (typeof entry === 'string') {
        const lower = entry.trim().toLowerCase() as Exclude<SportCategory, 'all'>;
        if (VALID_CATEGORIES.has(lower) && !picked.includes(lower)) {
          picked.push(lower);
        }
      }
    }
  }
  if (picked.length > 0) return picked.slice(0, 4);
  if (league === 'NCAAF' || league === 'FCS') return ['college'];
  if (league === 'JUCO') return ['juco'];
  if (league === 'CIFSDS') return ['prep'];
  return ['pro'];
}

export function pickVisualKey(
  league: Exclude<LeagueId, 'ALL'>,
  storyType: ScoutStoryType,
  rawVisualKey?: unknown
): ScoutVisualKey {
  if (typeof rawVisualKey === 'string' && VALID_VISUAL_KEYS.has(rawVisualKey as ScoutVisualKey)) {
    return rawVisualKey as ScoutVisualKey;
  }
  if (storyType === 'rumor') return 'scout-rumor-wire';
  if (league === 'NFL') return 'scout-nfl-wire';
  if (league === 'NCAAF' || league === 'FCS') return 'scout-college-wire';
  return 'scout-breaking-news';
}

export function normalizeStoryType(raw: unknown): ScoutStoryType {
  if (typeof raw === 'string') {
    const lower = raw.trim().toLowerCase() as ScoutStoryType;
    if (VALID_STORY_TYPES.has(lower)) return lower;
  }
  return 'breaking';
}

export function normalizeScoutFocus(raw: unknown): ScoutFocus {
  if (typeof raw === 'string') {
    const lower = raw.trim().toLowerCase() as ScoutFocus;
    if (VALID_SCOUT_FOCUSES.has(lower)) return lower;
  }
  return 'all';
}

export function estimateReadTime(paragraphs: string[]): string {
  const words = paragraphs.join(' ').trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.min(12, Math.ceil(words / 200)));
  return `${mins} min read`;
}

export function extractJsonFromModelOutput(rawText: string): unknown {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Model returned an empty response.');
  }

  // Try direct parse first
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown fences if present
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch {
      // Continue to balanced-brace extraction
    }
  }

  const firstObj = trimmed.indexOf('{');
  const firstArr = trimmed.indexOf('[');
  const start =
    firstObj === -1
      ? firstArr
      : firstArr === -1
        ? firstObj
        : Math.min(firstObj, firstArr);

  if (start !== -1) {
    const openChar = trimmed[start];
    const closeChar = openChar === '{' ? '}' : ']';
    const end = trimmed.lastIndexOf(closeChar);
    if (end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
  }

  throw new Error('Could not parse structured article JSON from scout response.');
}

function dedupeSources(list: ArticleSourceLink[]): ArticleSourceLink[] {
  const seen = new Set<string>();
  const out: ArticleSourceLink[] = [];
  for (const item of list) {
    const cleanUrl = sanitizeHttpUrl(item.url);
    if (!cleanUrl || seen.has(cleanUrl)) continue;
    seen.add(cleanUrl);
    let fallbackHost = 'Source';
    try {
      fallbackHost = new URL(cleanUrl).hostname.replace(/^www\./, '');
    } catch {
      // ignore
    }
    const title = (item.title || fallbackHost).trim().slice(0, 120) || fallbackHost;
    out.push({ title, url: cleanUrl });
    if (out.length >= SCOUT_LIMITS.sourcesMax) break;
  }
  return out;
}

export function normalizeScoutDraft(
  raw: Record<string, unknown>,
  groundingSources: ArticleSourceLink[],
  focus: ScoutFocus,
  now: Date = new Date()
): ScoutDraftCandidate | null {
  const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, SCOUT_LIMITS.titleMax) : '';
  const deck = typeof raw.deck === 'string' ? raw.deck.trim().slice(0, SCOUT_LIMITS.deckMax) : '';

  const rawBody = Array.isArray(raw.body)
    ? raw.body
        .filter((p): p is string => typeof p === 'string')
        .map((p) => p.trim().slice(0, SCOUT_LIMITS.paragraphMaxChars))
        .filter((p) => p.length > 0)
        .slice(0, SCOUT_LIMITS.bodyMaxItems)
    : [];

  if (!title || !deck || rawBody.length === 0) {
    return null;
  }

  const league = normalizeLeague(raw.league);
  const storyType = normalizeStoryType(raw.storyType);
  const categories = inferCategoriesForLeague(league, raw.categories);
  const visualKey = pickVisualKey(league, storyType, raw.visualKey);

  const kickerRaw = typeof raw.kicker === 'string' ? raw.kicker.trim() : '';
  const defaultKicker =
    storyType === 'rumor'
      ? `${league} Rumor Wire · Social & Insider Buzz`
      : `${league} Breaking Wire · Original Report`;
  const kicker = (kickerRaw || defaultKicker).slice(0, SCOUT_LIMITS.kickerMax);

  const pullQuote =
    typeof raw.pullQuote === 'string'
      ? raw.pullQuote.trim().slice(0, SCOUT_LIMITS.pullQuoteMax)
      : '';

  const keyNumbers = Array.isArray(raw.keyNumbers)
    ? raw.keyNumbers
        .filter(
          (item): item is { label: string; value: string } =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as { label?: unknown }).label === 'string' &&
            typeof (item as { value?: unknown }).value === 'string'
        )
        .map((item) => ({
          label: item.label.trim().slice(0, 60),
          value: item.value.trim().slice(0, 40),
        }))
        .filter((item) => item.label && item.value)
        .slice(0, SCOUT_LIMITS.keyNumbersMax)
    : [];

  const modelSources: ArticleSourceLink[] = Array.isArray(raw.sources)
    ? raw.sources
        .filter(
          (item): item is { title?: unknown; url?: unknown } =>
            Boolean(item) && typeof item === 'object'
        )
        .map((item) => ({
          title: typeof item.title === 'string' ? item.title : '',
          url: typeof item.url === 'string' ? item.url : '',
        }))
    : [];

  // Prefer verified grounded citations from Gemini Search, merged with any valid URLs
  const sources = dedupeSources([...modelSources, ...groundingSources]);

  const sourceSummary =
    typeof raw.sourceSummary === 'string'
      ? raw.sourceSummary.trim().slice(0, SCOUT_LIMITS.sourceSummaryMax)
      : 'Compiled from live Google Search and public football social media reporting.';

  const captionRaw = typeof raw.caption === 'string' ? raw.caption.trim() : '';
  const caption = (
    captionRaw ||
    `${league} editorial report compiled from verified Google and social media coverage.`
  ).slice(0, SCOUT_LIMITS.captionMax);

  const imageAltRaw = typeof raw.imageAlt === 'string' ? raw.imageAlt.trim() : '';
  const imageAlt = (imageAltRaw || `${league} football editorial graphic for ${title}`).slice(
    0,
    SCOUT_LIMITS.imageAltMax
  );

  const readTimeRaw = typeof raw.readTime === 'string' ? raw.readTime.trim() : '';
  const readTime = (readTimeRaw || estimateReadTime(rawBody)).slice(0, SCOUT_LIMITS.readTimeMax);

  const articleId = slugifyArticleId(title, now);
  const publishedAgo = formatEditorialDate(now).slice(0, SCOUT_LIMITS.publishedAgoMax);

  return {
    articleId,
    storyType,
    scoutFocus: normalizeScoutFocus(focus),
    league,
    categories,
    kicker,
    title,
    deck,
    publishedAgo,
    readTime,
    visualKey,
    imageUrl: sanitizeImageUrl(raw.imageUrl),
    imageAlt,
    caption,
    body: rawBody,
    pullQuote,
    keyNumbers,
    sourceSummary,
    sources,
  };
}

export function isSimilarHeadline(candidate: string, existingTitles: string[]): boolean {
  const tokenize = (str: string) =>
    new Set(
      str
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 4)
    );

  const candTokens = tokenize(candidate);
  if (candTokens.size === 0) return false;

  for (const existing of existingTitles) {
    if (existing.trim().toLowerCase() === candidate.trim().toLowerCase()) return true;
    const existTokens = tokenize(existing);
    if (existTokens.size === 0) continue;
    let overlap = 0;
    for (const token of candTokens) {
      if (existTokens.has(token)) overlap += 1;
    }
    const similarity = overlap / Math.min(candTokens.size, existTokens.size);
    if (similarity >= 0.72) return true;
  }
  return false;
}

export function publishedDocToArticle(doc: PublishedArticleDoc): Article {
  const cleanImage = sanitizeImageUrl(doc.imageUrl);
  const cleanSources = dedupeSources(doc.sources ?? []);
  return {
    id: doc.articleId,
    league: normalizeLeague(doc.league),
    categories: inferCategoriesForLeague(normalizeLeague(doc.league), doc.categories),
    kicker: doc.kicker,
    title: doc.title,
    deck: doc.deck,
    publishedAgo: doc.publishedAgo,
    publishedAtIso: doc.publishedAtIso,
    readTime: doc.readTime,
    sourceName: 'San Diego Football Network',
    storyType: normalizeStoryType(doc.storyType),
    sources: cleanSources.length > 0 ? cleanSources : undefined,
    visualKey: pickVisualKey(normalizeLeague(doc.league), normalizeStoryType(doc.storyType), doc.visualKey),
    imageUrl: cleanImage || undefined,
    imageAlt: doc.imageAlt,
    caption: doc.caption,
    body: doc.body,
    pullQuote: doc.pullQuote || undefined,
    keyNumbers: doc.keyNumbers && doc.keyNumbers.length > 0 ? doc.keyNumbers : undefined,
  };
}

export function draftDocToArticle(doc: EditorialDraftDoc): Article {
  return publishedDocToArticle({
    articleId: doc.articleId,
    storyType: doc.storyType,
    league: doc.league,
    categories: doc.categories,
    kicker: doc.kicker,
    title: doc.title,
    deck: doc.deck,
    publishedAgo: doc.publishedAgo,
    readTime: doc.readTime,
    visualKey: doc.visualKey,
    imageUrl: doc.imageUrl,
    imageAlt: doc.imageAlt,
    caption: doc.caption,
    body: doc.body,
    pullQuote: doc.pullQuote,
    keyNumbers: doc.keyNumbers,
    sources: doc.sources,
    publishedAtIso: doc.publishedAtIso || new Date().toISOString(),
    createdBy: doc.createdBy,
    updatedBy: doc.updatedBy,
  });
}

export function mergeSiteArticles(
  baseArticles: Article[],
  publishedDocs: PublishedArticleDoc[]
): Article[] {
  if (publishedDocs.length === 0) return baseArticles;

  const sortedPublished = [...publishedDocs]
    .sort((a, b) => (b.publishedAtIso || '').localeCompare(a.publishedAtIso || ''))
    .map(publishedDocToArticle);

  const publishedIds = new Set(sortedPublished.map((a) => a.id));
  const remainingBase = baseArticles.filter((a) => !publishedIds.has(a.id));

  if (remainingBase.length === 0) return sortedPublished;

  // Keep the curated lead story in slot 0 if marked isLead, and place newly approved stories immediately after it
  const [first, ...rest] = remainingBase;
  if (first?.isLead) {
    return [first, ...sortedPublished, ...rest];
  }
  return [...sortedPublished, ...remainingBase];
}
