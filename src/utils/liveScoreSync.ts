import type { Game, GameStatus, LeagueId } from '../types.ts';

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

export interface LiveScorePatch {
  league: Exclude<LeagueId, 'ALL'>;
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
}

interface EspnCompetitor {
  homeAway?: string;
  score?: string;
  team?: { abbreviation?: string };
  records?: { summary?: string }[];
}

export interface EspnEvent {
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
  }[];
}

const CODE_ALIASES: Record<string, string> = {
  IU: 'IND',
  BOIS: 'BSU',
  WSH: 'WAS',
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

    patches.push({
      league,
      awayCode: away.team.abbreviation.toUpperCase(),
      homeCode: home.team.abbreviation.toUpperCase(),
      status,
      statusText,
      timeLabel,
      awayScore: awayScore !== null && Number.isFinite(awayScore) ? awayScore : null,
      homeScore: homeScore !== null && Number.isFinite(homeScore) ? homeScore : null,
      awayRecord: away.records?.[0]?.summary ?? '',
      homeRecord: home.records?.[0]?.summary ?? '',
      network: bc || undefined,
    });
  }
  return patches;
}

export async function fetchLiveScores(force = false): Promise<{
  patches: Record<string, LiveScorePatch>;
  syncedAt: string;
  count: number;
  liveCount: number;
}> {
  const url = force ? '/api/live-scores?force=1' : '/api/live-scores';
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  const contentType = res.headers.get('content-type') ?? '';
  if (!res.ok || !contentType.includes('application/json')) {
    throw new Error('Live scoreboard feed is temporarily unavailable.');
  }

  const data = (await res.json()) as {
    patches?: Record<string, LiveScorePatch>;
    syncedAt?: string;
    count?: number;
    liveCount?: number;
  };
  const patches = data.patches ?? {};
  const count = typeof data.count === 'number' ? data.count : Object.keys(patches).length;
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

  return combined.map((game) => {
    let next = game;

    // 1. Live ESPN auto-update (applies to NFL, NCAAF, FCS — never overrides manual edits)
    const patchKey = buildMatchupKey(game.league, game.away.code, game.home.code);
    const livePatch = livePatches[patchKey];
    if (livePatch) {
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
        away: {
          ...next.away,
          score: livePatch.awayScore,
          record: livePatch.awayRecord || next.away.record,
        },
        home: {
          ...next.home,
          score: livePatch.homeScore,
          record: livePatch.homeRecord || next.home.record,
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
