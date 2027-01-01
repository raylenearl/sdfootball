import type {
  Article,
  Game,
  LeagueId,
  Player,
  ScoreSectionFilter,
  ScoreStatusFilter,
  SearchResult,
  SportCategory,
  StandingsGroup,
  StandingsRow,
  Team,
  TeamId,
  Venue,
} from '../types';

export const SCORE_SECTION_OPTIONS: { id: ScoreSectionFilter; label: string }[] = [
  { id: 'ALL', label: 'All Scores' },
  { id: 'SAN_DIEGO', label: 'Football in San Diego' },
  { id: 'PREP', label: 'Prep' },
  { id: 'NFL', label: 'NFL' },
  { id: 'NCAA', label: 'NCAA' },
  { id: 'IFL', label: 'IFL' },
  { id: 'WNFC', label: 'WNFC' },
  { id: 'JUCO', label: 'JuCo' },
];

export const SCORE_STATUS_OPTIONS: { id: ScoreStatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'final', label: 'FINAL' },
  { id: 'upcoming', label: 'UPCOMING' },
];

export function matchesScoreSection(game: Game, section: ScoreSectionFilter): boolean {
  switch (section) {
    case 'ALL':
      return true;
    case 'SAN_DIEGO':
      return isSanDiegoGame(game);
    case 'PREP':
      return game.league === 'CIFSDS';
    case 'NFL':
      return game.league === 'NFL';
    case 'NCAA':
      return game.league === 'NCAAF' || game.league === 'FCS';
    case 'IFL':
      return game.league === 'IFL';
    case 'WNFC':
      return game.league === 'WNFC';
    case 'JUCO':
      return game.league === 'JUCO';
  }
}

export function getLeagueBadgeLabel(game: Game, compact = false): string {
  switch (game.league) {
    case 'CIFSDS':
      return 'Prep';
    case 'NFL':
      return 'NFL';
    case 'NCAAF':
      if (compact) return game.isNational ? 'NCAA FBS' : 'NCAA';
      return game.isNational ? 'NCAA FBS' : 'NCAA · San Diego';
    case 'FCS':
      return 'NCAA FCS';
    case 'IFL':
      return 'IFL';
    case 'WNFC':
      return 'WNFC';
    case 'JUCO':
      return 'JuCo';
  }
}

export function filterTeamsByCategory(teams: Team[], category: SportCategory): Team[] {
  if (category === 'all') return teams;
  return teams.filter((team) => team.categories.includes(category));
}

export function filterGames(
  games: Game[],
  options: {
    league?: LeagueId;
    category?: SportCategory;
    teamId?: TeamId | 'ALL';
    venueName?: string | 'ALL';
    location?: 'all' | 'home' | 'away';
    status?: Game['status'] | 'all';
    scope?: 'all' | 'san-diego' | 'national';
  }
): Game[] {
  const {
    league = 'ALL',
    category = 'all',
    teamId = 'ALL',
    venueName = 'ALL',
    location = 'all',
    status = 'all',
    scope = 'all',
  } = options;

  return games.filter((game) => {
    if (league !== 'ALL' && game.league !== league) return false;
    if (category !== 'all' && !game.categories.includes(category)) return false;
    if (scope === 'san-diego' && game.isNational) return false;
    if (scope === 'national' && !game.isNational) return false;
    if (
      teamId !== 'ALL' &&
      game.sanDiegoTeamId !== teamId &&
      game.home.teamId !== teamId &&
      game.away.teamId !== teamId
    ) {
      return false;
    }
    if (venueName !== 'ALL' && game.venueName !== venueName) return false;
    if (location === 'home' && !game.isHome) return false;
    if (location === 'away' && game.isHome) return false;
    if (status !== 'all' && game.status !== status) return false;
    return true;
  });
}

export function filterArticles(
  articles: Article[],
  options: {
    category?: SportCategory;
    league?: LeagueId;
    teamId?: TeamId | 'ALL';
    savedIds?: string[];
    onlySaved?: boolean;
  }
): Article[] {
  const {
    category = 'all',
    league = 'ALL',
    teamId = 'ALL',
    savedIds = [],
    onlySaved = false,
  } = options;

  return articles.filter((article) => {
    if (category !== 'all' && !article.categories.includes(category)) return false;
    if (league !== 'ALL' && article.league !== league) return false;
    if (teamId !== 'ALL' && article.teamId !== teamId) return false;
    if (onlySaved && !savedIds.includes(article.id)) return false;
    return true;
  });
}

export function groupGamesByStatus(games: Game[]): {
  live: Game[];
  upcoming: Game[];
  final: Game[];
} {
  return {
    live: games.filter((g) => g.status === 'live'),
    upcoming: games
      .filter((g) => g.status === 'upcoming')
      .sort((a, b) => a.isoDate.localeCompare(b.isoDate)),
    final: games
      .filter((g) => g.status === 'final')
      .sort((a, b) => b.isoDate.localeCompare(a.isoDate)),
  };
}

export function toggleIdInList(list: string[], id: string): string[] {
  if (list.includes(id)) {
    return list.filter((item) => item !== id);
  }
  return [...list, id];
}

export function getFollowedTeams(teams: Team[], followedIds: TeamId[]): Team[] {
  return followedIds
    .map((id) => teams.find((t) => t.id === id))
    .filter((t): t is Team => Boolean(t));
}

export function isSanDiegoGame(game: Game): boolean {
  return Boolean(game.home.isSanDiego || game.away.isSanDiego || game.isSanDiegoEvent);
}

export function getSanDiegoOutcome(
  game: Game,
  forTeamId?: TeamId
): 'W' | 'L' | 'D' | null {
  if (game.status !== 'final') return null;
  if (game.home.score === null || game.away.score === null) return null;
  const targetTeamId = forTeamId ?? game.sanDiegoTeamId;
  if (!targetTeamId && !game.home.isSanDiego && !game.away.isSanDiego) return null;
  const targetIsHome =
    (targetTeamId && game.home.teamId === targetTeamId) ||
    (!game.away.teamId && Boolean(game.home.isSanDiego));
  const sdScore = targetIsHome ? game.home.score : game.away.score;
  const oppScore = targetIsHome ? game.away.score : game.home.score;
  if (sdScore > oppScore) return 'W';
  if (sdScore < oppScore) return 'L';
  return 'D';
}

export function searchSanDiegoSports(
  query: string,
  data: {
    teams: Team[];
    articles: Article[];
    games: Game[];
    venues: Venue[];
  }
): SearchResult {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return {
      teams: data.teams.slice(0, 6),
      articles: data.articles.slice(0, 4),
      games: data.games.slice(0, 4),
      venues: data.venues.slice(0, 4),
      players: [],
    };
  }

  const teams = data.teams.filter((t) =>
    `${t.name} ${t.shortName} ${t.league} ${t.leagueLabel} ${t.sport} ${t.venueName} ${t.headCoach} ${t.monogram}`
      .toLowerCase()
      .includes(normalized)
  );

  const articles = data.articles.filter((a) =>
    `${a.title} ${a.deck} ${a.kicker} ${a.league}`
      .toLowerCase()
      .includes(normalized)
  );

  const games = data.games.filter((g) =>
    `${g.eventName ?? ''} ${g.away.name} ${g.away.code} ${g.home.name} ${g.home.code} ${g.league} ${g.venueName} ${g.headlineNote} ${g.topPerformer.name}`
      .toLowerCase()
      .includes(normalized)
  );

  const venues = data.venues.filter((v) =>
    `${v.name} ${v.neighborhood} ${v.surface}`.toLowerCase().includes(normalized)
  );

  const players: { player: Player; team: Team }[] = [];
  for (const team of data.teams) {
    for (const player of team.roster) {
      if (
        `${player.name} ${player.position} ${player.hometown} ${team.name}`
          .toLowerCase()
          .includes(normalized)
      ) {
        players.push({ player, team });
      }
    }
  }

  return { teams, articles, games, venues, players: players.slice(0, 8) };
}

export function getStandingsHighlight(group: StandingsGroup) {
  return group.rows.find((row) => row.isSanDiego) ?? null;
}

export function getStandingsHighlights(group: StandingsGroup) {
  return group.rows.filter((row) => row.isSanDiego);
}

const JUCO_STANDINGS_TEAM_ORDER: TeamId[] = [
  'swc-fb',
  'mesa-fb',
  'grossmont-fb',
  'palomar-fb',
];

export function getOrderedStandingsSnapshot(
  standings: StandingsGroup[],
  miniGroup: StandingsGroup['miniGroup']
): { group: StandingsGroup; row: StandingsRow }[] {
  const entries = standings
    .filter((group) => group.miniGroup === miniGroup)
    .flatMap((group) => getStandingsHighlights(group).map((row) => ({ group, row })));

  if (miniGroup !== 'juco') return entries;

  return [...entries].sort((a, b) => {
    const aIdx = a.row.teamId ? JUCO_STANDINGS_TEAM_ORDER.indexOf(a.row.teamId) : -1;
    const bIdx = b.row.teamId ? JUCO_STANDINGS_TEAM_ORDER.indexOf(b.row.teamId) : -1;
    const aRank = aIdx === -1 ? Number.MAX_SAFE_INTEGER : aIdx;
    const bRank = bIdx === -1 ? Number.MAX_SAFE_INTEGER : bIdx;
    return aRank - bRank;
  });
}

export function getGameTimestampMs(isoDate: string): number {
  const trimmed = isoDate.trim();
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  const parsed = Date.parse(hasTimezone ? trimmed : `${trimmed}-08:00`);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function compareGamesChronologicalAsc(a: Game, b: Game): number {
  const timeDiff = getGameTimestampMs(a.isoDate) - getGameTimestampMs(b.isoDate);
  if (timeDiff !== 0) return timeDiff;
  const rank: Record<Game['status'], number> = { final: 0, live: 1, upcoming: 2 };
  const statusDiff = rank[a.status] - rank[b.status];
  if (statusDiff !== 0) return statusDiff;
  return a.id.localeCompare(b.id);
}

export function formatScoreboardOrder(games: Game[]): Game[] {
  const rank: Record<Game['status'], number> = {
    live: 0,
    final: 1,
    upcoming: 2,
  };
  return [...games].sort((a, b) => {
    const statusDiff = rank[a.status] - rank[b.status];
    if (statusDiff !== 0) return statusDiff;
    if (a.status === 'upcoming') {
      return getGameTimestampMs(a.isoDate) - getGameTimestampMs(b.isoDate);
    }
    return getGameTimestampMs(b.isoDate) - getGameTimestampMs(a.isoDate);
  });
}

export function orderScoreTickerGames(games: Game[], maxFinals = 30): Game[] {
  const recentFinalsAsc = games
    .filter((g) => g.status === 'final')
    .sort((a, b) => getGameTimestampMs(b.isoDate) - getGameTimestampMs(a.isoDate))
    .slice(0, maxFinals)
    .sort(compareGamesChronologicalAsc);
  const liveAsc = games
    .filter((g) => g.status === 'live')
    .sort(compareGamesChronologicalAsc);
  const upcomingAsc = games
    .filter((g) => g.status === 'upcoming')
    .sort(compareGamesChronologicalAsc);
  return [...recentFinalsAsc, ...liveAsc, ...upcomingAsc];
}

export function getScoreTickerTimeline(
  games: Game[],
  statusFilter: ScoreStatusFilter = 'all',
  maxFinals = 50
): { games: Game[]; anchorIndex: number } {
  if (statusFilter === 'final') {
    return {
      games: games
        .filter((g) => g.status === 'final')
        .sort((a, b) => getGameTimestampMs(b.isoDate) - getGameTimestampMs(a.isoDate))
        .slice(0, maxFinals),
      anchorIndex: 0,
    };
  }
  if (statusFilter === 'upcoming') {
    return {
      games: games
        .filter((g) => g.status === 'upcoming')
        .sort(compareGamesChronologicalAsc),
      anchorIndex: 0,
    };
  }

  const timeline = orderScoreTickerGames(games, Math.min(maxFinals, 30));
  if (timeline.length === 0) {
    return { games: [], anchorIndex: 0 };
  }

  const firstLiveIdx = timeline.findIndex((g) => g.status === 'live');
  if (firstLiveIdx !== -1) {
    return { games: timeline, anchorIndex: firstLiveIdx };
  }

  let lastFinalIdx = -1;
  for (let i = timeline.length - 1; i >= 0; i -= 1) {
    if (timeline[i].status === 'final') {
      lastFinalIdx = i;
      break;
    }
  }
  if (lastFinalIdx !== -1) {
    return { games: timeline, anchorIndex: lastFinalIdx };
  }

  return { games: timeline, anchorIndex: 0 };
}

export function filterAndOrderScoreTickerGames(
  games: Game[],
  statusFilter: ScoreStatusFilter = 'all',
  maxFinals = 50
): Game[] {
  return getScoreTickerTimeline(games, statusFilter, maxFinals).games;
}

export function isCollegeBowlGame(game: Game): boolean {
  return (
    (game.league === 'NCAAF' || game.league === 'FCS') &&
    /\bbowl\b/i.test(game.eventName ?? '')
  );
}

export function filterUpcomingBowlGames(games: Game[], referenceTimeMs?: number): Game[] {
  const cutoffMs = referenceTimeMs !== undefined ? referenceTimeMs - 4 * 60 * 60 * 1000 : null;
  return games
    .filter((game) => {
      if (game.status !== 'upcoming' || !isCollegeBowlGame(game)) return false;
      if (cutoffMs !== null) {
        const kickoffMs = Date.parse(game.isoDate);
        if (Number.isFinite(kickoffMs) && kickoffMs < cutoffMs) return false;
      }
      return true;
    })
    .sort((a, b) => a.isoDate.localeCompare(b.isoDate));
}

export function formatLeagueDisplayLabel(league: LeagueId): string {
  switch (league) {
    case 'CIFSDS':
      return 'Prep';
    case 'NCAAF':
      return 'NCAA';
    case 'FCS':
      return 'NCAA FCS';
    case 'JUCO':
      return 'JuCo';
    case 'ALL':
      return 'All';
    default:
      return league;
  }
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stripLeadingLeaguePrefix(text: string, leagueToken: string): string {
  if (!text || !leagueToken) return text;
  const re = new RegExp(`^${escapeRegExp(leagueToken)}\\s+`, 'i');
  return text.replace(re, '').trim();
}

function stripRedundantNetworkToken(network: string, leagueLabel: string, eventName?: string): string {
  const net = network.trim();
  if (!net) return '';
  const leagueLower = leagueLabel.toLowerCase();
  const netLower = net.toLowerCase();

  // Exact match (e.g. WNFC + WNFC)
  if (netLower === leagueLower) return '';
  // "San Diego Prep" when badge already says "Prep"
  if (leagueLower === 'prep' && /\bprep\b/i.test(net)) return '';
  // Event name already contains the exact network token (e.g. "SDFNL All-Star Game" + network "SDFNL")
  if (eventName && new RegExp(`\\b${escapeRegExp(net)}\\b`, 'i').test(eventName)) return '';

  // Slash-separated network like "WNFC / DAZN" -> strip redundant "WNFC / "
  const parts = net
    .split('/')
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && p.toLowerCase() !== leagueLower);
  return parts.join(' / ');
}

export function formatGameLeagueAndNetwork(game: Game, compact = true): string {
  const leagueBadge = getLeagueBadgeLabel(game, compact);
  const net = stripRedundantNetworkToken(game.network, leagueBadge, game.eventName);
  if (!net) return leagueBadge;
  // If network starts with the league name (e.g. "IFL Network" for league "IFL"), avoid "IFL · IFL Network"
  if (new RegExp(`^${escapeRegExp(leagueBadge)}\\b`, 'i').test(net)) {
    return net;
  }
  return `${leagueBadge} · ${net}`;
}

export function formatGameCardHeader(game: Game): string {
  const leagueShort = getLeagueBadgeLabel(game, true);
  if (game.status === 'live') {
    const cleanStatus = game.statusText
      .split('·')
      .map((s) => s.trim())
      .filter((s) => s && !new RegExp(`^${escapeRegExp(game.league)}\\b`, 'i').test(s))
      .join(' · ');
    return `LIVE · ${cleanStatus || game.statusText}`;
  }

  if (game.eventName) {
    const cleanEvent = stripLeadingLeaguePrefix(game.eventName, game.league);
    if (game.status === 'final') {
      const otLabel = game.timeLabel.includes('OT')
        ? game.timeLabel.replace(/^Final\s*·\s*/i, 'Final · ')
        : 'Final';
      return `${cleanEvent} · ${game.dateLabel} · ${otLabel}`;
    }
    return `${cleanEvent} · ${game.dateLabel} · ${game.timeLabel}`;
  }

  // No eventName: clean statusText so "Final · WNFC" becomes "Final" and "Final · IFL West" becomes "Final · West"
  const rawParts = game.statusText.split('·').map((s) => s.trim()).filter(Boolean);
  const cleanedParts = rawParts
    .map((part) => {
      if (part.toLowerCase() === game.league.toLowerCase() || part.toLowerCase() === leagueShort.toLowerCase()) {
        return '';
      }
      return stripLeadingLeaguePrefix(part, game.league);
    })
    .filter(Boolean);

  const statusClean = cleanedParts.length > 0 ? cleanedParts.join(' · ') : 'Final';
  return `${statusClean} · ${game.dateLabel}`;
}

export function formatTickerFooter(game: Game): string {
  const leagueShort = getLeagueBadgeLabel(game, true);
  const net = stripRedundantNetworkToken(game.network, leagueShort, game.eventName);
  const hideNetworkForBadge =
    !net || new RegExp(`^${escapeRegExp(leagueShort)}\\b`, 'i').test(net);

  if (game.eventName) {
    const cleanEvent = stripLeadingLeaguePrefix(game.eventName, game.league);
    if (hideNetworkForBadge) {
      return game.status === 'upcoming' ? `${cleanEvent} · ${game.timeLabel}` : cleanEvent;
    }
    return `${cleanEvent} · ${net}`;
  }

  if (game.status === 'upcoming') {
    return hideNetworkForBadge ? game.timeLabel : `${game.timeLabel} · ${net}`;
  }

  return game.venueName;
}

export function formatParticipantSubLabel(
  participant: Game['away'],
  league?: LeagueId
): string {
  let record = participant.record.trim();
  if (record && league) {
    const recordLower = record.toLowerCase();
    const leagueDisplay = formatLeagueDisplayLabel(league).toLowerCase();
    if (recordLower === league.toLowerCase() || recordLower === leagueDisplay) {
      record = '';
    }
  }
  const nameAlreadyMentionsSD = /\b(san diego|sdsu|usd)\b/i.test(participant.name);
  if (participant.isSanDiego && !nameAlreadyMentionsSD) {
    return record ? `${record} · San Diego` : 'San Diego';
  }
  return record;
}

export function formatScheduleEventLabel(game: Game): string {
  if (!game.eventName) return '';
  return stripLeadingLeaguePrefix(game.eventName, game.league);
}

export function formatScheduleLiveText(game: Game): string {
  const cleanStatus = game.statusText
    .split('·')
    .map((s) => s.trim())
    .filter((s) => s && !new RegExp(`^${escapeRegExp(game.league)}\\b`, 'i').test(s))
    .join(' · ');
  return `LIVE · ${cleanStatus || game.statusText}`;
}

export function orderScheduleGames(games: Game[]): Game[] {
  const rank: Record<Game['status'], number> = {
    live: 0,
    upcoming: 1,
    final: 2,
  };
  return [...games].sort((a, b) => {
    const diff = rank[a.status] - rank[b.status];
    if (diff !== 0) return diff;
    if (a.status === 'upcoming') return a.isoDate.localeCompare(b.isoDate);
    return b.isoDate.localeCompare(a.isoDate);
  });
}

export function getRelatedArticles(articles: Article[], current: Article, limit = 3): Article[] {
  const sameTeam = current.teamId
    ? articles.filter((a) => a.id !== current.id && a.teamId === current.teamId)
    : [];
  const sameCategory = articles.filter(
    (a) =>
      a.id !== current.id &&
      !sameTeam.includes(a) &&
      a.categories.some((c) => current.categories.includes(c))
  );
  const rest = articles.filter(
    (a) =>
      a.id !== current.id &&
      !sameTeam.includes(a) &&
      !sameCategory.includes(a)
  );
  return [...sameTeam, ...sameCategory, ...rest].slice(0, limit);
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

/**
 * Converts an article display date (e.g. "Dec 21, 2026", "Dec 2026", "2026 Recap")
 * into a sortable [timestampMs, precision] key so exact dates always rank ahead
 * of month-only or year-only labels within the same period.
 */
export function parseArticleDateSortKey(publishedAgo: string): {
  timestamp: number;
  precision: number;
} {
  const raw = publishedAgo.trim();
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return {
      timestamp: Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])),
      precision: 3,
    };
  }

  const fullDateMatch = raw.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/);
  if (fullDateMatch) {
    const month = MONTH_INDEX[fullDateMatch[1].toLowerCase()];
    if (month !== undefined) {
      return {
        timestamp: Date.UTC(Number(fullDateMatch[3]), month, Number(fullDateMatch[2])),
        precision: 3,
      };
    }
  }

  const monthYearMatch = raw.match(/^([A-Za-z]+)\.?\s+(\d{4})$/);
  if (monthYearMatch) {
    const month = MONTH_INDEX[monthYearMatch[1].toLowerCase()];
    if (month !== undefined) {
      return {
        timestamp: Date.UTC(Number(monthYearMatch[2]), month, 1),
        precision: 2,
      };
    }
  }

  const yearMatch = raw.match(/\b(\d{4})\b/);
  if (yearMatch) {
    return {
      timestamp: Date.UTC(Number(yearMatch[1]), 0, 1),
      precision: 1,
    };
  }

  return { timestamp: 0, precision: 0 };
}

export function orderArticlesByDate(articles: Article[]): Article[] {
  return [...articles].sort((a, b) => {
    const ka = parseArticleDateSortKey(a.publishedAgo);
    const kb = parseArticleDateSortKey(b.publishedAgo);
    if (ka.timestamp !== kb.timestamp) return kb.timestamp - ka.timestamp;
    if (ka.precision !== kb.precision) return kb.precision - ka.precision;
    if (a.publishedAtIso || b.publishedAtIso) {
      return (b.publishedAtIso ?? '').localeCompare(a.publishedAtIso ?? '');
    }
    return 0;
  });
}

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}
