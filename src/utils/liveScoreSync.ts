import type { Game, GameStatus, LeagueId, ScoringPlay, StatComparison } from '../types.ts';

export interface ScoreOverrideDoc {
  gameId: string;
  status: GameStatus;
  statusText: string;
  timeLabel: string;
  awayScore: number | null;
  homeScore: number | null;
  awayRecord: string;
  homeRecord: string;
  network: string;
  headlineNote: string;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomGameDoc {
  gameId: string;
  league: Exclude<LeagueId, 'ALL'>;
  isSanDiegoEvent: boolean;
  isNational: boolean;
  eventName: string;
  status: GameStatus;
  statusText: string;
  dateLabel: string;
  timeLabel: string;
  isoDate: string;
  venueName: string;
  network: string;
  headlineNote: string;
  awayCode: string;
  awayName: string;
  awayRecord: string;
  awayScore: number | null;
  awayColor: string;
  homeCode: string;
  homeName: string;
  homeRecord: string;
  homeScore: number | null;
  homeColor: string;
  createdBy: string;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LiveLeader {
  category: string;
  name: string;
  teamCode: string;
  line: string;
}

export interface LiveScorePatch {
  league: Exclude<LeagueId, 'ALL'>;
  espnEventId?: string;
  awayCode: string;
  homeCode: string;
  status: GameStatus;
  statusText: string;
  timeLabel: string;
  awayScore: number | null;
  homeScore: number | null;
  awayRecord: string;
  homeRecord: string;
  network?: string;
  periodHeaders?: string[];
  awayLineScores?: number[];
  homeLineScores?: number[];
  leaders?: LiveLeader[];
  headline?: string;
  situationText?: string;
  lastPlay?: string;
  winProbability?: { away: number; home: number };
}

export interface LiveGameSummary {
  statComparison: StatComparison[];
  scoringPlays: ScoringPlay[];
  teamLeaders: {
    teamCode: string;
    leaders: LiveLeader[];
  }[];
  headline?: string;
  recapParagraphs: string[];
  attendance?: string;
}

interface EspnLineScore {
  value?: number;
  displayValue?: string;
  period?: number;
}

interface EspnLeaderItem {
  displayValue?: string;
  athlete?: {
    displayName?: string;
    fullName?: string;
    shortName?: string;
  };
  team?: {
    id?: string;
    abbreviation?: string;
  };
}

interface EspnLeaderCategory {
  name?: string;
  shortDisplayName?: string;
  displayName?: string;
  leaders?: EspnLeaderItem[];
}

interface EspnCompetitor {
  id?: string;
  homeAway?: string;
  score?: string;
  team?: { id?: string; abbreviation?: string };
  records?: { summary?: string }[];
  linescores?: EspnLineScore[];
}

export interface EspnEvent {
  id?: string;
  date?: string;
  timeValid?: boolean;
  status?: {
    type?: {
      state?: string;
      shortDetail?: string;
    };
  };
  competitions?: {
    competitors?: EspnCompetitor[];
    broadcasts?: { names?: string[] }[];
    leaders?: EspnLeaderCategory[];
    headlines?: { shortLinkText?: string; description?: string }[];
    situation?: {
      downDistanceText?: string;
      lastPlay?: {
        text?: string;
        probability?: {
          awayWinPercentage?: number;
          homeWinPercentage?: number;
        };
      };
    };
  }[];
}

export const ESPN_ENDPOINTS: { league: Exclude<LeagueId, 'ALL'>; url: string }[] = [
  {
    league: 'NFL',
    url: 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?seasontype=2&week=16',
  },
  {
    league: 'NFL',
    url: 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?seasontype=2&week=17',
  },
  {
    league: 'NFL',
    url: 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?seasontype=2&week=18',
  },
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

export const ESPN_SUMMARY_BASE: Record<'NFL' | 'NCAAF' | 'FCS', string> = {
  NFL: 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/summary',
  NCAAF: 'https://site.api.espn.com/apis/site/v2/sports/football/college-football/summary',
  FCS: 'https://site.api.espn.com/apis/site/v2/sports/football/college-football/summary',
};

const CODE_ALIASES: Record<string, string> = {
  IU: 'IND',
  BOIS: 'BSU',
  WSH: 'WAS',
};

const LEADER_LABELS: Record<string, string> = {
  passingYards: 'Passing',
  rushingYards: 'Rushing',
  receivingYards: 'Receiving',
  sacks: 'Sacks',
  totalTackles: 'Tackles',
};

export function normalizeMatchupCode(code: string): string {
  const upper = code.trim().toUpperCase();
  return CODE_ALIASES[upper] ?? upper;
}

export function buildMatchupKey(
  league: Exclude<LeagueId, 'ALL'>,
  awayCode: string,
  homeCode: string
): string {
  return `${league}:${normalizeMatchupCode(awayCode)}@${normalizeMatchupCode(homeCode)}`;
}

function formatShortTimePT(isoUtc?: string): string {
  if (!isoUtc) return 'TBD';
  const d = new Date(isoUtc);
  if (Number.isNaN(d.getTime())) return 'TBD';
  const timeFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
  return `${timeFmt} PT`;
}

function buildPeriodHeader(period: number): string {
  if (period <= 4) return String(period);
  return period === 5 ? 'OT' : `${period - 4}OT`;
}

function cleanPlayText(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  return cleaned || undefined;
}

export function parseEspnScoreboardEvents(
  league: Exclude<LeagueId, 'ALL'>,
  events: EspnEvent[]
): LiveScorePatch[] {
  const patches: LiveScorePatch[] = [];
  for (const e of events) {
    const comp = e.competitions?.[0];
    if (!comp?.competitors?.length) continue;
    const away = comp.competitors.find((c) => c.homeAway === 'away');
    const home = comp.competitors.find((c) => c.homeAway === 'home');
    if (!away?.team?.abbreviation || !home?.team?.abbreviation) continue;

    const awayCode = away.team.abbreviation.toUpperCase();
    const homeCode = home.team.abbreviation.toUpperCase();
    const teamIdToCode: Record<string, string> = {};
    if (away.team.id) teamIdToCode[away.team.id] = awayCode;
    if (away.id) teamIdToCode[away.id] = awayCode;
    if (home.team.id) teamIdToCode[home.team.id] = homeCode;
    if (home.id) teamIdToCode[home.id] = homeCode;

    const rawState = e.status?.type?.state;
    const status: GameStatus =
      rawState === 'in' ? 'live' : rawState === 'post' ? 'final' : 'upcoming';
    const shortDetail = e.status?.type?.shortDetail?.trim() ?? '';
    const isTBD = e.timeValid === false || shortDetail.includes('TBD');

    const timeLabel =
      status === 'live'
        ? shortDetail || 'Live'
        : status === 'final'
          ? shortDetail.includes('OT')
            ? shortDetail.replace('/', ' · ')
            : 'Final'
          : isTBD
            ? 'TBD'
            : formatShortTimePT(e.date);

    const statusText =
      status === 'live'
        ? `${shortDetail || 'Live'} · ${league}`
        : status === 'final'
          ? `${timeLabel} · ${league}`
          : `${timeLabel}`;

    const awayScore =
      status === 'upcoming'
        ? null
        : away.score !== undefined && away.score !== ''
          ? Number(away.score)
          : null;
    const homeScore =
      status === 'upcoming'
        ? null
        : home.score !== undefined && home.score !== ''
          ? Number(home.score)
          : null;

    const bc = (comp.broadcasts ?? [])
      .flatMap((b) => b.names ?? [])
      .filter(Boolean)
      .join(' / ')
      .replace(/\bFox\b/g, 'FOX')
      .replace(/\bCW\b/g, 'The CW');

    // Quarter-by-quarter line scores
    const awayLs = away.linescores ?? [];
    const homeLs = home.linescores ?? [];
    const maxPeriods = Math.max(awayLs.length, homeLs.length);
    const periodHeaders =
      maxPeriods > 0
        ? Array.from({ length: maxPeriods }, (_, idx) => {
            const pNum = awayLs[idx]?.period ?? homeLs[idx]?.period ?? idx + 1;
            return buildPeriodHeader(pNum);
          })
        : undefined;
    const awayLineScores =
      maxPeriods > 0
        ? Array.from({ length: maxPeriods }, (_, idx) => Number(awayLs[idx]?.value ?? 0))
        : undefined;
    const homeLineScores =
      maxPeriods > 0
        ? Array.from({ length: maxPeriods }, (_, idx) => Number(homeLs[idx]?.value ?? 0))
        : undefined;

    // Live / final statistical leaders
    const leaders: LiveLeader[] = [];
    for (const cat of comp.leaders ?? []) {
      const top = cat.leaders?.[0];
      const name = top?.athlete?.displayName || top?.athlete?.fullName || top?.athlete?.shortName;
      const line = top?.displayValue?.trim();
      if (!name || !line) continue;
      const teamCode =
        (top?.team?.abbreviation && top.team.abbreviation.toUpperCase()) ||
        (top?.team?.id ? teamIdToCode[top.team.id] : undefined) ||
        league;
      const category =
        (cat.name && LEADER_LABELS[cat.name]) || cat.shortDisplayName || cat.displayName || 'Leader';
      leaders.push({ category, name, teamCode, line });
    }

    const rawHeadline =
      comp.headlines?.[0]?.shortLinkText?.trim() ||
      comp.headlines?.[0]?.description?.trim();
    const situationText = comp.situation?.downDistanceText?.trim() || undefined;
    const lastPlay = cleanPlayText(comp.situation?.lastPlay?.text);
    const prob = comp.situation?.lastPlay?.probability;
    const winProbability =
      status === 'live' &&
      typeof prob?.awayWinPercentage === 'number' &&
      typeof prob?.homeWinPercentage === 'number'
        ? {
            away: Math.round(prob.awayWinPercentage * 100),
            home: Math.round(prob.homeWinPercentage * 100),
          }
        : undefined;

    patches.push({
      league,
      espnEventId: e.id || undefined,
      awayCode: awayCode,
      homeCode: homeCode,
      status,
      statusText,
      timeLabel,
      awayScore: awayScore !== null && Number.isFinite(awayScore) ? awayScore : null,
      homeScore: homeScore !== null && Number.isFinite(homeScore) ? homeScore : null,
      awayRecord: away.records?.[0]?.summary ?? '',
      homeRecord: home.records?.[0]?.summary ?? '',
      network: bc || undefined,
      periodHeaders,
      awayLineScores,
      homeLineScores,
      leaders: leaders.length > 0 ? leaders : undefined,
      headline: rawHeadline || undefined,
      situationText,
      lastPlay,
      winProbability,
    });
  }
  return patches;
}

const TWO_WORD_MASCOTS = [
  'Red Raiders',
  'Crimson Tide',
  'Fighting Irish',
  'Demon Deacons',
  'Golden Gophers',
  'Golden Eagles',
  'Golden Bears',
  'Golden Hurricane',
  'Tar Heels',
  'Blue Devils',
  'Red Wolves',
  'Sun Devils',
  'Yellow Jackets',
  'Nittany Lions',
  'Black Knights',
  'Scarlet Knights',
  'Mean Green',
  'Green Wave',
  'Horned Frogs',
  'Ragin\' Cajuns',
  'Rainbow Warriors',
  'Runnin\' Rebels',
  'Wolf Pack',
  'Fighting Illini',
  'Blue Hens',
  'Purple Aces',
  'Red Storm',
];

const PLURAL_OVERRIDES: Record<string, string> = {
  'New York Giants': 'NY Giants',
  'New York Jets': 'NY Jets',
  'Los Angeles Rams': 'LA Rams',
  'Los Angeles Chargers': 'LA Chargers',
};

function getTeamStoryLabel(fullName: string): { label: string; plural: boolean } {
  const cleaned = fullName.replace(/^#\d+\s+/, '').trim();
  if (PLURAL_OVERRIDES[cleaned]) {
    return { label: PLURAL_OVERRIDES[cleaned], plural: true };
  }
  for (const mascot of TWO_WORD_MASCOTS) {
    if (cleaned.endsWith(` ${mascot}`)) {
      return {
        label: cleaned.slice(0, -(mascot.length + 1)).trim(),
        plural: false,
      };
    }
  }
  const parts = cleaned.split(/\s+/);
  if (parts.length <= 1) return { label: cleaned, plural: false };
  return { label: parts.slice(0, -1).join(' '), plural: false };
}

function formatLeaderSnippet(leaders?: LiveLeader[]): string {
  if (!leaders || leaders.length === 0) return '';
  const picked = leaders.slice(0, 2).map((l) => `${l.name} (${l.line})`);
  return picked.join(' · ');
}

export function buildLiveStoryline(game: Game, patch: LiveScorePatch): string | null {
  if (patch.status === 'upcoming') return null;
  if (patch.awayScore === null || patch.homeScore === null) return null;

  const away = getTeamStoryLabel(game.away.name);
  const home = getTeamStoryLabel(game.home.name);
  const leaderSnippet = formatLeaderSnippet(patch.leaders);

  if (patch.status === 'final') {
    if (patch.headline) {
      return patch.headline;
    }
    if (patch.awayScore === patch.homeScore) {
      const base = `Final: ${away.label} and ${home.label} finished tied ${patch.awayScore}–${patch.homeScore}.`;
      return leaderSnippet ? `${base} ${leaderSnippet}.` : base;
    }
    const awayWon = patch.awayScore > patch.homeScore;
    const winner = awayWon ? away : home;
    const loser = awayWon ? home : away;
    const hi = Math.max(patch.awayScore, patch.homeScore);
    const lo = Math.min(patch.awayScore, patch.homeScore);
    const base = `Final: ${winner.label} defeated ${loser.label} ${hi}–${lo}.`;
    return leaderSnippet ? `${base} ${leaderSnippet}.` : base;
  }

  // Live in-progress storyline
  let scoreLine: string;
  if (patch.awayScore === patch.homeScore) {
    scoreLine = `${away.label} and ${home.label} are tied ${patch.awayScore}–${patch.homeScore} (${patch.timeLabel}).`;
  } else {
    const awayLeads = patch.awayScore > patch.homeScore;
    const leader = awayLeads ? away : home;
    const trailer = awayLeads ? home : away;
    const verb = leader.plural ? 'lead' : 'leads';
    const hi = Math.max(patch.awayScore, patch.homeScore);
    const lo = Math.min(patch.awayScore, patch.homeScore);
    scoreLine = `${leader.label} ${verb} ${trailer.label} ${hi}–${lo} (${patch.timeLabel}).`;
  }

  const parts = [scoreLine];
  if (leaderSnippet) {
    parts.push(`${leaderSnippet}.`);
  } else if (patch.situationText) {
    parts.push(`${patch.situationText}.`);
  }
  return parts.join(' ');
}

export interface LiveScoresResult {
  patches: Record<string, LiveScorePatch>;
  syncedAt: string;
  count: number;
  liveCount: number;
}

export interface CachedLiveScoreBundle extends LiveScoresResult {
  cachedAtMs: number;
}

export const LIVE_PATCHES_CACHE_KEY = 'sdfn-live-patches-cache-v2';
export const LIVE_PATCHES_MAX_AGE_MS = 12 * 60 * 60 * 1000;

export function parseCachedLiveBundle(
  raw: unknown,
  nowMs = Date.now(),
  maxAgeMs = LIVE_PATCHES_MAX_AGE_MS
): CachedLiveScoreBundle | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<CachedLiveScoreBundle>;
  if (
    typeof candidate.cachedAtMs !== 'number' ||
    !Number.isFinite(candidate.cachedAtMs) ||
    nowMs - candidate.cachedAtMs > maxAgeMs
  ) {
    return null;
  }
  if (!candidate.patches || typeof candidate.patches !== 'object') return null;
  const count = Object.keys(candidate.patches).length;
  if (count === 0) return null;
  return {
    patches: candidate.patches,
    syncedAt: typeof candidate.syncedAt === 'string' ? candidate.syncedAt : new Date(candidate.cachedAtMs).toISOString(),
    count,
    liveCount:
      typeof candidate.liveCount === 'number'
        ? candidate.liveCount
        : Object.values(candidate.patches).filter((p) => p.status === 'live').length,
    cachedAtMs: candidate.cachedAtMs,
  };
}

export function readCachedLiveScores(
  maxAgeMs = LIVE_PATCHES_MAX_AGE_MS
): CachedLiveScoreBundle | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(LIVE_PATCHES_CACHE_KEY);
    if (!raw) return null;
    return parseCachedLiveBundle(JSON.parse(raw), Date.now(), maxAgeMs);
  } catch {
    return null;
  }
}

export function writeCachedLiveScores(result: LiveScoresResult): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (result.count <= 0) return;
    const bundle: CachedLiveScoreBundle = {
      ...result,
      cachedAtMs: Date.now(),
    };
    window.localStorage.setItem(LIVE_PATCHES_CACHE_KEY, JSON.stringify(bundle));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

let apiProxyUnavailable = false;
let inFlightLiveScores: Promise<LiveScoresResult> | null = null;

function isStaticGitHubHost(): boolean {
  if (typeof window === 'undefined') return false;
  return /(^|\.)sdfootball\.net$|\.github\.io$/i.test(window.location.hostname);
}

export function applyLivePatchToMap(
  patches: Record<string, LiveScorePatch>,
  patch: LiveScorePatch
): void {
  const key = buildMatchupKey(patch.league, patch.awayCode, patch.homeCode);
  const existing = patches[key];
  if (
    existing &&
    existing.status === 'final' &&
    patch.status === 'upcoming' &&
    existing.espnEventId &&
    patch.espnEventId &&
    existing.espnEventId !== patch.espnEventId
  ) {
    // Do not let a future rematch (e.g., playoff game) overwrite a completed regular-season final
    return;
  }
  patches[key] = patch;
}

async function fetchDirectFromEspn(): Promise<LiveScoresResult> {
  const patches: Record<string, LiveScorePatch> = {};
  const results = await Promise.allSettled(
    ESPN_ENDPOINTS.map(async (ep) => {
      const res = await fetch(ep.url);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${ep.league}`);
      const json = (await res.json()) as { events?: EspnEvent[] };
      return parseEspnScoreboardEvents(ep.league, json.events ?? []);
    })
  );

  for (const r of results) {
    if (r.status === 'fulfilled') {
      for (const patch of r.value) {
        applyLivePatchToMap(patches, patch);
      }
    }
  }

  const allPatches = Object.values(patches);
  const liveCount = allPatches.filter((p) => p.status === 'live').length;

  return {
    patches,
    syncedAt: new Date().toISOString(),
    count: allPatches.length,
    liveCount,
  };
}

async function performLiveScoresFetch(force: boolean): Promise<LiveScoresResult> {
  if (isStaticGitHubHost() || apiProxyUnavailable) {
    return fetchDirectFromEspn();
  }

  const url = force ? '/api/live-scores?force=1' : '/api/live-scores';
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as {
        patches?: Record<string, LiveScorePatch>;
        syncedAt?: string;
        count?: number;
        liveCount?: number;
      };
      const patches = data.patches ?? {};
      const count =
        typeof data.count === 'number' ? data.count : Object.keys(patches).length;
      const liveCount =
        typeof data.liveCount === 'number'
          ? data.liveCount
          : Object.values(patches).filter((p) => p.status === 'live').length;

      return {
        patches,
        syncedAt: data.syncedAt ?? new Date().toISOString(),
        count,
        liveCount,
      };
    }
    if (res.status === 404 || !contentType.includes('application/json')) {
      apiProxyUnavailable = true;
      return fetchDirectFromEspn();
    }
    throw new Error('Live scoreboard feed is temporarily unavailable.');
  } catch (err) {
    if (err instanceof TypeError) {
      apiProxyUnavailable = true;
      return fetchDirectFromEspn();
    }
    throw err;
  }
}

export function fetchLiveScores(force = false): Promise<LiveScoresResult> {
  if (!force && inFlightLiveScores) {
    return inFlightLiveScores;
  }
  const promise = performLiveScoresFetch(force).finally(() => {
    if (inFlightLiveScores === promise) {
      inFlightLiveScores = null;
    }
  });
  if (!force) {
    inFlightLiveScores = promise;
  }
  return promise;
}

export function prefetchLiveScores(): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = window.localStorage?.getItem('sdfn-live-autosync-v1');
    if (stored === 'false') return;
  } catch {
    // Proceed with prefetch if storage is unavailable
  }
  void fetchLiveScores(false)
    .then((res) => {
      if (res.count > 0) writeCachedLiveScores(res);
    })
    .catch(() => {
      // Handled gracefully when App invokes refreshLiveScores
    });
}

interface EspnSummaryStat {
  name?: string;
  label?: string;
  displayValue?: string;
}

interface EspnSummaryPayload {
  scoringPlays?: {
    period?: { number?: number };
    clock?: { displayValue?: string };
    team?: { abbreviation?: string };
    text?: string;
    awayScore?: number;
    homeScore?: number;
  }[];
  boxscore?: {
    teams?: {
      team?: { abbreviation?: string };
      statistics?: EspnSummaryStat[];
    }[];
  };
  leaders?: {
    team?: { abbreviation?: string };
    leaders?: EspnLeaderCategory[];
  }[];
  article?: {
    headline?: string;
    description?: string;
    story?: string;
  };
  gameInfo?: {
    attendance?: number;
  };
}

function parseFirstNumber(val: string): number | null {
  if (!val) return null;
  if (val.includes(':')) {
    const [m, s] = val.split(':').map(Number);
    if (Number.isFinite(m) && Number.isFinite(s)) return m * 60 + s;
  }
  const m = val.match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ldquo;/gi, '“')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

export function extractRecapParagraphs(
  rawStory?: string,
  maxParagraphs = 2
): string[] {
  if (!rawStory) return [];
  const normalized = rawStory
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  const chunks = decodeHtmlEntities(normalized)
    .split(/\r?\n\s*\r?\n+/)
    .map((p) =>
      p
        .replace(/\s+/g, ' ')
        .replace(/\s*--\s*—\s*/g, ' — ')
        .replace(/^—\s*/, '')
        .trim()
    )
    .filter((p) => p.length >= 35);

  return chunks.slice(0, maxParagraphs);
}

export function buildFallbackGameRecap(
  game: Game,
  summary?: LiveGameSummary | null
): string[] {
  if (game.status !== 'final' || game.away.score === null || game.home.score === null) {
    return [];
  }

  const awayName = game.away.name.replace(/^#\d+\s+/, '');
  const homeName = game.home.name.replace(/^#\d+\s+/, '');
  const awayScore = game.away.score;
  const homeScore = game.home.score;
  const isOT = game.timeLabel.includes('OT') || game.periodHeaders.some((p) => p.includes('OT'));
  const venuePhrase = game.venueName ? ` at ${game.venueName}` : '';
  const eventPhrase = game.eventName ? ` in ${game.eventName}` : '';

  let leadSentence: string;
  if (awayScore === homeScore) {
    leadSentence = `The ${awayName} and ${homeName} finished in a ${awayScore}–${homeScore}${isOT ? ' overtime' : ''} tie${eventPhrase}${venuePhrase}.`;
  } else {
    const awayWon = awayScore > homeScore;
    const winner = awayWon ? awayName : homeName;
    const loser = awayWon ? homeName : awayName;
    const hi = Math.max(awayScore, homeScore);
    const lo = Math.min(awayScore, homeScore);
    const margin = hi - lo;
    const verb =
      margin >= 21 ? 'rolled past' : margin >= 10 ? 'defeated' : isOT ? 'edged' : 'topped';
    leadSentence = `The ${winner} ${verb} the ${loser} ${hi}–${lo}${isOT ? ' in overtime' : ''}${eventPhrase}${venuePhrase}.`;
  }

  // Add quarter breakdown or existing editorial headline note to Paragraph 1
  const p1Sentences: string[] = [];
  const note = game.headlineNote?.trim();
  const noteAddsContext =
    note &&
    note.length > 20 &&
    !note.toLowerCase().startsWith('final:') &&
    !note.toLowerCase().includes('leads ');

  if (noteAddsContext) {
    const punctuated = /[.!?]$/.test(note) ? note : `${note}.`;
    if (
      punctuated.toLowerCase().includes(String(awayScore)) &&
      punctuated.toLowerCase().includes(String(homeScore))
    ) {
      p1Sentences.push(punctuated);
    } else {
      p1Sentences.push(leadSentence, punctuated);
    }
  } else {
    p1Sentences.push(leadSentence);
  }

  if (
    game.away.lineScores &&
    game.home.lineScores &&
    game.away.lineScores.length >= 4 &&
    game.home.lineScores.length >= 4
  ) {
    const awayHalf = Number(game.away.lineScores[0]) + Number(game.away.lineScores[1]);
    const homeHalf = Number(game.home.lineScores[0]) + Number(game.home.lineScores[1]);
    if (Number.isFinite(awayHalf) && Number.isFinite(homeHalf)) {
      const awaySecond = awayScore - awayHalf;
      const homeSecond = homeScore - homeHalf;
      if (awayHalf === homeHalf) {
        p1Sentences.push(
          `The two sides went into halftime knotted at ${awayHalf}–${homeHalf} before ${
            awaySecond === homeSecond
              ? `matching each other with ${awaySecond} points apiece the rest of the way.`
              : awaySecond > homeSecond
                ? `${awayName} outscored ${homeName} ${awaySecond}–${homeSecond} after the break.`
                : `${homeName} outscored ${awayName} ${homeSecond}–${awaySecond} after the break.`
          }`
        );
      } else {
        const halfLeader = awayHalf > homeHalf ? awayName : homeName;
        const halfHi = Math.max(awayHalf, homeHalf);
        const halfLo = Math.min(awayHalf, homeHalf);
        p1Sentences.push(
          `${halfLeader} held a ${halfHi}–${halfLo} halftime edge before the game closed with a ${awaySecond}–${homeSecond} second-half${isOT ? ' and overtime' : ''} split.`
        );
      }
    }
  }

  // Paragraph 2: Statistical leaders + team box score highlights
  const p2Parts: string[] = [];
  const allLeaders: LiveLeader[] = [];
  if (summary && summary.teamLeaders.length > 0) {
    for (const group of summary.teamLeaders) {
      const top = group.leaders.slice(0, 2);
      allLeaders.push(...top);
    }
  } else if (game.liveLeaders && game.liveLeaders.length > 0) {
    allLeaders.push(...game.liveLeaders.slice(0, 3));
  }

  if (allLeaders.length > 0) {
    const formatted = allLeaders
      .slice(0, 3)
      .map((l) => `${l.name} (${l.teamCode}, ${l.line})`);
    const joined =
      formatted.length === 1
        ? formatted[0]
        : formatted.length === 2
          ? `${formatted[0]} and ${formatted[1]}`
          : `${formatted[0]}, ${formatted[1]}, and ${formatted[2]}`;
    p2Parts.push(`Top individual performances came from ${joined}.`);
  } else if (
    game.topPerformer?.name &&
    game.topPerformer.line &&
    !/^(live action|game update|late afternoon)/i.test(game.topPerformer.name)
  ) {
    p2Parts.push(
      `${game.topPerformer.name} (${game.topPerformer.teamCode}) paced the box score with ${game.topPerformer.line}.`
    );
  }

  const stats = summary?.statComparison.length ? summary.statComparison : game.statComparison;
  const totalYds = stats.find((s) => s.label === 'Total Yards');
  const passYds = stats.find((s) => s.label === 'Passing Yards');
  const rushYds = stats.find((s) => s.label === 'Rushing Yards');
  const turnovers = stats.find((s) => s.label === 'Turnovers');

  if (totalYds) {
    const detailBits: string[] = [];
    if (passYds && rushYds) {
      detailBits.push(
        `${game.away.code} tallied ${passYds.awayValue} passing and ${rushYds.awayValue} rushing yards compared to ${passYds.homeValue} through the air and ${rushYds.homeValue} on the ground for ${game.home.code}`
      );
    }
    if (turnovers) {
      detailBits.push(
        `turnovers finished ${turnovers.awayValue}–${turnovers.homeValue}`
      );
    }
    p2Parts.push(
      `In total offense, ${game.away.code} recorded ${totalYds.awayValue} yards to ${game.home.code}'s ${totalYds.homeValue}${
        detailBits.length > 0 ? `, as ${detailBits.join(' while ')}` : ''
      }.`
    );
  } else if (/^\d+-\d+/.test(game.away.record) && /^\d+-\d+/.test(game.home.record)) {
    p2Parts.push(
      `With the result, the ${awayName} stand at ${game.away.record} and the ${homeName} sit at ${game.home.record}.`
    );
  }

  const paragraphs = [p1Sentences.join(' ')];
  if (p2Parts.length > 0) {
    paragraphs.push(p2Parts.join(' '));
  }
  return paragraphs;
}

export function parseEspnGameSummary(
  data: EspnSummaryPayload,
  awayCode: string,
  homeCode: string
): LiveGameSummary {
  const normAway = normalizeMatchupCode(awayCode);
  const normHome = normalizeMatchupCode(homeCode);

  const boxTeams = data.boxscore?.teams ?? [];
  const awayTeam = boxTeams.find(
    (t) => normalizeMatchupCode(t.team?.abbreviation ?? '') === normAway
  );
  const homeTeam = boxTeams.find(
    (t) => normalizeMatchupCode(t.team?.abbreviation ?? '') === normHome
  );

  const getStat = (
    stats: EspnSummaryStat[] | undefined,
    name: string
  ): string | null => {
    const found = stats?.find((s) => s.name === name);
    return found?.displayValue?.trim() || null;
  };

  const statDefs: { name: string; label: string; invertShare?: boolean; ratioStat?: boolean }[] = [
    { name: 'totalYards', label: 'Total Yards' },
    { name: 'netPassingYards', label: 'Passing Yards' },
    { name: 'rushingYards', label: 'Rushing Yards' },
    { name: 'yardsPerPlay', label: 'Yards / Play' },
    { name: 'firstDowns', label: '1st Downs' },
    { name: 'thirdDownEff', label: '3rd Down Conv.', ratioStat: true },
    { name: 'redZoneAttempts', label: 'Red Zone', ratioStat: true },
    { name: 'turnovers', label: 'Turnovers', invertShare: true },
    { name: 'totalPenaltiesYards', label: 'Penalties', invertShare: true },
    { name: 'possessionTime', label: 'Time of Possession' },
  ];

  const statComparison: StatComparison[] = [];
  if (awayTeam && homeTeam) {
    for (const def of statDefs) {
      const aVal = getStat(awayTeam.statistics, def.name);
      const hVal = getStat(homeTeam.statistics, def.name);
      if (!aVal || !hVal) continue;
      let awayShare = 50;
      if (def.ratioStat) {
        const [aM, aA] = aVal.split('-').map(Number);
        const [hM, hA] = hVal.split('-').map(Number);
        const aPct = aA > 0 ? aM / aA : 0;
        const hPct = hA > 0 ? hM / hA : 0;
        if (aPct + hPct > 0) awayShare = Math.round((aPct / (aPct + hPct)) * 100);
      } else {
        const aNum = parseFirstNumber(aVal);
        const hNum = parseFirstNumber(hVal);
        if (aNum !== null && hNum !== null && aNum + hNum > 0) {
          awayShare = def.invertShare
            ? Math.round((hNum / (aNum + hNum)) * 100)
            : Math.round((aNum / (aNum + hNum)) * 100);
        }
      }
      statComparison.push({
        label: def.label,
        awayValue: aVal,
        homeValue: hVal,
        awayShare: Math.max(8, Math.min(92, awayShare)),
      });
    }
  }

  const scoringPlays: ScoringPlay[] = (data.scoringPlays ?? []).map((sp) => ({
    period: sp.period?.number ? `Q${sp.period.number}`.replace(/^Q5$/, 'OT') : '',
    clock: sp.clock?.displayValue ?? '',
    teamCode: sp.team?.abbreviation?.toUpperCase() ?? '',
    description: cleanPlayText(sp.text) ?? '',
    scoreAfter: `${sp.awayScore ?? 0}–${sp.homeScore ?? 0}`,
  }));

  const teamLeaders = (data.leaders ?? [])
    .map((t) => {
      const teamCode = t.team?.abbreviation?.toUpperCase() ?? '';
      const leaders: LiveLeader[] = [];
      for (const cat of t.leaders ?? []) {
        if (!cat.name || !['passingYards', 'rushingYards', 'receivingYards', 'sacks'].includes(cat.name)) {
          continue;
        }
        const top = cat.leaders?.[0];
        const name = top?.athlete?.displayName || top?.athlete?.fullName;
        const line = top?.displayValue?.trim();
        if (!name || !line) continue;
        leaders.push({
          category: LEADER_LABELS[cat.name] || cat.name,
          name,
          teamCode,
          line,
        });
      }
      return { teamCode, leaders };
    })
    .filter((t) => t.teamCode && t.leaders.length > 0);

  const recapParagraphs = extractRecapParagraphs(data.article?.story, 2);
  const rawAttendance = data.gameInfo?.attendance;
  const attendance =
    typeof rawAttendance === 'number' && rawAttendance > 0
      ? rawAttendance.toLocaleString('en-US')
      : undefined;

  return {
    statComparison,
    scoringPlays,
    teamLeaders,
    headline: data.article?.headline?.trim() || undefined,
    recapParagraphs,
    attendance,
  };
}

const SUMMARY_CLIENT_TTL_MS = 60_000;
const gameSummaryCache = new Map<string, { fetchedAtMs: number; summary: LiveGameSummary }>();
const gameSummaryInFlight = new Map<string, Promise<LiveGameSummary | null>>();

function getTimeoutSignal(ms: number): AbortSignal | undefined {
  return typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
    ? AbortSignal.timeout(ms)
    : undefined;
}

export async function fetchGameSummary(
  league: Exclude<LeagueId, 'ALL'>,
  eventId: string,
  awayCode: string,
  homeCode: string
): Promise<LiveGameSummary | null> {
  if (league !== 'NFL' && league !== 'NCAAF' && league !== 'FCS') return null;
  if (!/^\d+$/.test(eventId)) return null;

  const cacheKey = `${league}:${eventId}:${awayCode}:${homeCode}`;
  const cached = gameSummaryCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAtMs < SUMMARY_CLIENT_TTL_MS) {
    return cached.summary;
  }

  const inFlight = gameSummaryInFlight.get(cacheKey);
  if (inFlight) return inFlight;

  const parseOrNull = (json: unknown) =>
    parseEspnGameSummary(json as EspnSummaryPayload, awayCode, homeCode);

  const task = (async (): Promise<LiveGameSummary | null> => {
    if (!isStaticGitHubHost() && !apiProxyUnavailable) {
      try {
        const res = await fetch(
          `/api/game-summary?league=${encodeURIComponent(league)}&eventId=${encodeURIComponent(eventId)}`,
          {
            headers: { Accept: 'application/json' },
            signal: getTimeoutSignal(12_000),
          }
        );
        const ct = res.headers.get('content-type') ?? '';
        if (res.ok && ct.includes('application/json')) {
          const parsed = parseOrNull(await res.json());
          if (parsed) {
            gameSummaryCache.set(cacheKey, { fetchedAtMs: Date.now(), summary: parsed });
            return parsed;
          }
          return null;
        }
        // Only disable proxy when the route truly doesn't exist (static host)
        if (res.status === 404 || !ct.includes('application/json')) {
          apiProxyUnavailable = true;
        } else {
          // Transient 502/504 from proxy: return cached value if available
          return cached?.summary ?? null;
        }
      } catch {
        // Timeout or transient network failure should not poison /api/live-scores
        return cached?.summary ?? null;
      }
    }

    try {
      const res = await fetch(
        `${ESPN_SUMMARY_BASE[league]}?event=${encodeURIComponent(eventId)}`,
        { signal: getTimeoutSignal(6500) }
      );
      if (!res.ok) return cached?.summary ?? null;
      const parsed = parseOrNull(await res.json());
      if (parsed) {
        gameSummaryCache.set(cacheKey, { fetchedAtMs: Date.now(), summary: parsed });
        return parsed;
      }
      return null;
    } catch {
      return cached?.summary ?? null;
    }
  })().finally(() => {
    gameSummaryInFlight.delete(cacheKey);
  });

  gameSummaryInFlight.set(cacheKey, task);
  return task;
}

export function leagueToCategories(
  league: Exclude<LeagueId, 'ALL'>
): Game['categories'] {
  switch (league) {
    case 'NFL':
    case 'IFL':
    case 'WNFC':
      return ['pro'];
    case 'NCAAF':
    case 'FCS':
      return ['college'];
    case 'JUCO':
      return ['juco'];
    case 'CIFSDS':
      return ['prep'];
  }
}

export function customGameDocToGame(doc: CustomGameDoc): Game {
  return {
    id: doc.gameId,
    league: doc.league,
    categories: leagueToCategories(doc.league),
    isSanDiegoEvent: doc.isSanDiegoEvent,
    isNational: doc.isNational,
    eventName: doc.eventName || undefined,
    status: doc.status,
    statusText: doc.statusText,
    dateLabel: doc.dateLabel,
    timeLabel: doc.timeLabel,
    isoDate: doc.isoDate,
    venueName: doc.venueName,
    isHome: doc.isSanDiegoEvent,
    network: doc.network || 'TBD',
    headlineNote: doc.headlineNote,
    away: {
      code: doc.awayCode,
      name: doc.awayName,
      record: doc.awayRecord,
      score: doc.awayScore,
      color: doc.awayColor || '#2b2c2d',
    },
    home: {
      code: doc.homeCode,
      name: doc.homeName,
      record: doc.homeRecord,
      score: doc.homeScore,
      color: doc.homeColor || '#663333',
      isSanDiego: doc.isSanDiegoEvent || undefined,
    },
    periodHeaders: [],
    scoringPlays: [],
    statComparison: [],
    topPerformer: {
      name: doc.eventName || 'Game Update',
      teamCode: doc.league,
      line: `${doc.dateLabel} · ${doc.timeLabel}`,
    },
  };
}

export function mergeGamesWithUpdates(
  baseGames: Game[],
  customGames: CustomGameDoc[],
  livePatches: Record<string, LiveScorePatch>,
  overrides: Record<string, ScoreOverrideDoc>
): Game[] {
  const customAsGames = customGames.map(customGameDocToGame);
  const existingIds = new Set(baseGames.map((g) => g.id));
  const combined = [...baseGames, ...customAsGames.filter((g) => !existingIds.has(g.id))];

  const patchesByEventId = new Map<string, LiveScorePatch>();
  for (const patch of Object.values(livePatches)) {
    if (patch.espnEventId) {
      patchesByEventId.set(`${patch.league}:${patch.espnEventId}`, patch);
    }
  }

  return combined.map((game) => {
    let next = game;

    // 1. Live ESPN auto-update (applies to NFL, NCAAF, FCS — prefers exact espnEventId match to avoid cross-week/rematch collisions)
    const eventMatch = game.espnEventId
      ? patchesByEventId.get(`${game.league}:${game.espnEventId}`)
      : undefined;
    const patchKey = buildMatchupKey(game.league, game.away.code, game.home.code);
    const matchupMatch = livePatches[patchKey];
    const safeMatchupMatch =
      matchupMatch &&
      !(game.espnEventId && matchupMatch.espnEventId && game.espnEventId !== matchupMatch.espnEventId)
        ? matchupMatch
        : undefined;
    const livePatch = eventMatch ?? safeMatchupMatch;
    if (livePatch) {
      const dynamicStoryline = buildLiveStoryline(next, livePatch);
      const topLeader = livePatch.leaders?.[0];

      next = {
        ...next,
        status: livePatch.status,
        statusText:
          livePatch.status === 'live'
            ? livePatch.statusText
            : livePatch.status === 'final'
              ? next.eventName
                ? `${livePatch.timeLabel} · ${next.eventName}`
                : livePatch.statusText
              : next.statusText,
        timeLabel: livePatch.status === 'upcoming' ? next.timeLabel : livePatch.timeLabel,
        network: livePatch.network && next.network === 'TBD' ? livePatch.network : next.network,
        headlineNote: dynamicStoryline ?? next.headlineNote,
        periodHeaders:
          livePatch.periodHeaders && livePatch.periodHeaders.length > 0
            ? livePatch.periodHeaders
            : next.periodHeaders,
        espnEventId: livePatch.espnEventId ?? next.espnEventId,
        liveSituation: livePatch.status === 'live' ? livePatch.situationText : undefined,
        lastPlay: livePatch.status === 'live' ? livePatch.lastPlay : undefined,
        liveLeaders: livePatch.leaders ?? next.liveLeaders,
        winProbability: livePatch.status === 'live' ? livePatch.winProbability : undefined,
        topPerformer:
          topLeader && livePatch.status !== 'upcoming'
            ? {
                name: topLeader.name,
                teamCode: topLeader.teamCode,
                line: topLeader.line,
              }
            : next.topPerformer,
        away: {
          ...next.away,
          score: livePatch.awayScore,
          record: livePatch.awayRecord || next.away.record,
          lineScores:
            livePatch.awayLineScores && livePatch.awayLineScores.length > 0
              ? livePatch.awayLineScores
              : next.away.lineScores,
        },
        home: {
          ...next.home,
          score: livePatch.homeScore,
          record: livePatch.homeRecord || next.home.record,
          lineScores:
            livePatch.homeLineScores && livePatch.homeLineScores.length > 0
              ? livePatch.homeLineScores
              : next.home.lineScores,
        },
      };
    }

    // 2. Admin manual override (highest priority — always wins over default & live feed)
    const ov = overrides[game.id];
    if (ov) {
      next = {
        ...next,
        status: ov.status,
        statusText: ov.statusText,
        timeLabel: ov.timeLabel,
        network: ov.network || next.network,
        headlineNote: ov.headlineNote || next.headlineNote,
        away: {
          ...next.away,
          score: ov.awayScore,
          record: ov.awayRecord || next.away.record,
        },
        home: {
          ...next.home,
          score: ov.homeScore,
          record: ov.homeRecord || next.home.record,
        },
      };
    }

    return next;
  });
}

export function slugifyGameId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `game-${Date.now()}`;
}
