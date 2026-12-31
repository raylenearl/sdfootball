import type { Article, Game, NavTab, Team, TeamId, TeamSubTab, Venue } from '../types';

export const SITE_ORIGIN = 'https://www.sdfootball.net';
export const SITE_TITLE = 'San Diego Football Network';

const DEFAULT_TITLE = SITE_TITLE;
const DEFAULT_DESCRIPTION =
  'Live scores, game recaps, breaking news, standings, and schedules for San Diego County high school (CIF-SDS), college, indoor pro, women’s tackle, and JuCo football.';

export const TEAM_SLUGS: Record<TeamId, string> = {
  'sdsu-fb': 'sdsu-aztecs',
  'usd-fb': 'usd-toreros',
  'strike-force': 'san-diego-strike-force',
  'rebellion': 'san-diego-rebellion',
  'swc-fb': 'southwestern-jaguars',
  'mesa-fb': 'san-diego-mesa-olympians',
  'grossmont-fb': 'grossmont-griffins',
  'palomar-fb': 'palomar-comets',
};

const SLUG_TO_TEAM_ID: Record<string, TeamId> = Object.entries(TEAM_SLUGS).reduce(
  (acc, [teamId, slug]) => {
    acc[slug] = teamId as TeamId;
    acc[teamId] = teamId as TeamId;
    return acc;
  },
  {} as Record<string, TeamId>
);

export const ARTICLE_SLUGS: Record<string, string> = {
  'a-sdfn-top26-lb-2026': 'top-26-in-2026-linebackers-william-junge',
  'a-nfl-week16-recap-2026': 'nfl-week-16-scores-stats-stories-players-of-the-week',
  'a-holiday-bowl-halftime-2026': '2026-onion-holiday-bowl-halftime-recap-photo-gallery',
  'a-sdfnl-all-star-recap-2026': 'blue-starz-edge-red-starz-28-21-2026-sdfnl-all-star-game',
  'a-sdsu-hawaii-bowl-recap-2026': 'unlv-rolls-past-sdsu-47-25-2026-sheraton-hawaii-bowl',
  'a-poinsettia-bowl-recap-2026': 'stanford-tops-oregon-state-50-35-2026-sdccu-poinsettia-bowl',
  'a-sd-bowl-week': 'poinsettia-bowl-holiday-bowl-snapdragon-stadium',
  'a-nfl-week15-recap-2026': 'nfl-week-15-scores-stats-stories-players-of-the-week',
  'a-sdfn-top26-qbs-2026': 'top-26-in-2026-quarterbacks-zachary-benitez',
  'a-sdsu-fb-pac12': 'sdsu-aztecs-pac-12-title-hawaii-bowl-preview',
  'a-sdsu-2027-noncon-schedule': 'sdsu-aztecs-2027-non-conference-schedule',
  'a-sdfn-top26-dl-2026': 'top-26-in-2026-defensive-linemen-ethan-rivera',
  'a-sdfn-top26-ol-2026': 'top-26-in-2026-offensive-line',
  'a-sdfn-cif-state-dec-2026': 'december-cif-state-bowls-st-augustine-cathedral-catholic',
  'a-sdfn-rebellion-2027-schedule': 'san-diego-rebellion-2027-wnfc-schedule',
  'a-sd-juco-fb-roundup': 'san-diego-county-juco-football-2026-recap',
  'a-strike-force-west': 'san-diego-strike-force-2026-ifl-west-recap',
  'a-usd-toreros-fb': 'usd-toreros-2026-pfl-season-recap',
  'a-rebellion-ix-cup': 'san-diego-rebellion-2026-wnfc-pacific-title-recap',
};

const SLUG_TO_ARTICLE_ID: Record<string, string> = Object.entries(ARTICLE_SLUGS).reduce(
  (acc, [articleId, slug]) => {
    acc[slug] = articleId;
    acc[articleId] = articleId;
    return acc;
  },
  {} as Record<string, string>
);

const VALID_TABS = new Set<NavTab>(['home', 'scores', 'teams', 'standings', 'schedule', 'admin']);
const VALID_TEAM_SUBTABS = new Set<TeamSubTab>(['home', 'schedule', 'roster', 'stats', 'news']);

export function getTeamSlug(teamId: TeamId): string {
  return TEAM_SLUGS[teamId] ?? teamId;
}

export function getArticleSlug(articleId: string): string {
  return ARTICLE_SLUGS[articleId] ?? articleId.replace(/^a-/, '');
}

export function getGameSlug(gameId: string): string {
  return gameId.replace(/^g-/, '');
}

export function getVenueSlug(venueId: string): string {
  return venueId;
}

export function getTabPath(tab: NavTab): string {
  return tab === 'home' ? '/' : `/${tab}`;
}

export function getTeamPath(teamId: TeamId, subTab: TeamSubTab = 'home'): string {
  const base = `/teams/${getTeamSlug(teamId)}`;
  return subTab === 'home' ? base : `${base}/${subTab}`;
}

export function getArticlePath(articleId: string): string {
  return `/articles/${getArticleSlug(articleId)}`;
}

export function getGamePath(gameId: string): string {
  return `/games/${getGameSlug(gameId)}`;
}

export function getVenuePath(venueId: string): string {
  return `/venues/${getVenueSlug(venueId)}`;
}

export function getCanonicalUrl(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_ORIGIN}${normalized}`;
}

export interface ParsedRoute {
  kind: 'tab' | 'team' | 'venue' | 'article' | 'game' | 'privacy';
  tab: NavTab;
  teamId: TeamId | null;
  teamSubTab: TeamSubTab;
  venueId: string | null;
  articleId: string | null;
  gameId: string | null;
  privacyOpen: boolean;
}

export interface RouteLookupData {
  teams: Team[];
  articles: Article[];
  games: Game[];
  venues: Venue[];
}

function normalizePathname(raw: string): string {
  const clean = (raw.split('?')[0] ?? '/').split('#')[0] ?? '/';
  if (clean === '/' || clean === '') return '/';
  return clean.replace(/\/+$/, '').toLowerCase() || '/';
}

export function parseAppRoute(pathname: string, data: RouteLookupData): ParsedRoute {
  const normalized = normalizePathname(pathname);
  const segments = normalized.split('/').filter(Boolean);

  const fallback: ParsedRoute = {
    kind: 'tab',
    tab: 'home',
    teamId: null,
    teamSubTab: 'home',
    venueId: null,
    articleId: null,
    gameId: null,
    privacyOpen: false,
  };

  if (segments.length === 0) {
    return fallback;
  }

  const [head, rawSlug, rawSub] = segments;

  if (segments.length === 1 && (head === 'privacy' || head === 'privacy-policy')) {
    return { ...fallback, kind: 'privacy', privacyOpen: true };
  }

  if (segments.length === 1 && head === 'manage') {
    return { ...fallback, kind: 'tab', tab: 'admin' };
  }

  if (segments.length === 1 && VALID_TABS.has(head as NavTab)) {
    return { ...fallback, kind: 'tab', tab: head as NavTab };
  }

  if (head === 'teams' && rawSlug) {
    const teamId = SLUG_TO_TEAM_ID[rawSlug];
    if (teamId && data.teams.some((t) => t.id === teamId)) {
      const subTab =
        rawSub && VALID_TEAM_SUBTABS.has(rawSub as TeamSubTab)
          ? (rawSub as TeamSubTab)
          : 'home';
      return {
        ...fallback,
        kind: 'team',
        tab: 'teams',
        teamId,
        teamSubTab: subTab,
      };
    }
    return { ...fallback, kind: 'tab', tab: 'teams' };
  }

  if (head === 'articles' && rawSlug) {
    const mappedId = SLUG_TO_ARTICLE_ID[rawSlug];
    const match =
      (mappedId ? data.articles.find((a) => a.id === mappedId) : undefined) ??
      data.articles.find((a) => getArticleSlug(a.id) === rawSlug || a.id === rawSlug);
    if (match) {
      return {
        ...fallback,
        kind: 'article',
        tab: 'home',
        articleId: match.id,
      };
    }
    return fallback;
  }

  if (head === 'games' && rawSlug) {
    const match = data.games.find(
      (g) => g.id === rawSlug || getGameSlug(g.id) === rawSlug
    );
    if (match) {
      return {
        ...fallback,
        kind: 'game',
        tab: 'scores',
        gameId: match.id,
      };
    }
    return { ...fallback, kind: 'tab', tab: 'scores' };
  }

  if (head === 'venues' && rawSlug) {
    const match = data.venues.find((v) => v.id === rawSlug);
    if (match) {
      return {
        ...fallback,
        kind: 'venue',
        tab: 'schedule',
        venueId: match.id,
      };
    }
    return { ...fallback, kind: 'tab', tab: 'schedule' };
  }

  return fallback;
}

export function getRouteMeta(
  state: {
    activeTab: NavTab;
    selectedTeam: Team | null;
    teamSubTab: TeamSubTab;
    selectedVenue: Venue | null;
    activeArticle: Article | null;
    activeGame: Game | null;
    privacyOpen?: boolean;
  }
): { title: string; description: string; canonicalPath: string; canonicalUrl: string } {
  if (state.privacyOpen) {
    return {
      title: 'Privacy Policy | San Diego Football Network',
      description:
        'Privacy policy and Google AdSense advertising disclosure for San Diego Football Network (sdfootball.net).',
      canonicalPath: '/privacy',
      canonicalUrl: getCanonicalUrl('/privacy'),
    };
  }

  if (state.activeArticle) {
    const path = getArticlePath(state.activeArticle.id);
    return {
      title: `${state.activeArticle.title} | San Diego Football Network`,
      description: state.activeArticle.deck,
      canonicalPath: path,
      canonicalUrl: getCanonicalUrl(path),
    };
  }

  if (state.activeGame) {
    const path = getGamePath(state.activeGame.id);
    const matchup = `${state.activeGame.away.name} vs. ${state.activeGame.home.name}`;
    const label = state.activeGame.eventName
      ? `${state.activeGame.eventName}: ${matchup}`
      : matchup;
    return {
      title: `${label} | San Diego Football Network`,
      description: state.activeGame.headlineNote || DEFAULT_DESCRIPTION,
      canonicalPath: path,
      canonicalUrl: getCanonicalUrl(path),
    };
  }

  if (state.selectedTeam) {
    const path = getTeamPath(state.selectedTeam.id, state.teamSubTab);
    const subLabels: Record<TeamSubTab, string> = {
      home: '',
      schedule: ' 2026 Schedule & Results',
      roster: ' Roster',
      stats: ' Team Stats',
      news: ' News',
    };
    return {
      title: `${state.selectedTeam.name}${subLabels[state.teamSubTab]} | San Diego Football Network`,
      description: state.selectedTeam.summary,
      canonicalPath: path,
      canonicalUrl: getCanonicalUrl(path),
    };
  }

  if (state.activeTab === 'schedule' && state.selectedVenue) {
    const path = getVenuePath(state.selectedVenue.id);
    return {
      title: `${state.selectedVenue.name} Schedule | San Diego Football Network`,
      description: `Football schedule and games played at ${state.selectedVenue.name} in ${state.selectedVenue.neighborhood}.`,
      canonicalPath: path,
      canonicalUrl: getCanonicalUrl(path),
    };
  }

  const tabMeta: Record<NavTab, { title: string; description: string }> = {
    home: { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
    scores: {
      title: 'San Diego Football Scores & Results | San Diego Football Network',
      description: 'Final scores, box scores, and bowl results across all San Diego County football teams.',
    },
    teams: {
      title: 'San Diego Football Teams | San Diego Football Network',
      description: 'Directory of all 8 San Diego County football teams across NCAA, IFL, WNFC, and 3C2A JuCo.',
    },
    standings: {
      title: 'San Diego Football Standings | San Diego Football Network',
      description: 'Conference and division standings for SDSU, USD, Strike Force, Rebellion, Southwestern, Mesa, Grossmont, and Palomar.',
    },
    schedule: {
      title: 'San Diego Football Schedule & Venues | San Diego Football Network',
      description: 'Upcoming bowl games, 2026 results, and San Diego County football venue schedules.',
    },
    admin: {
      title: 'Admin | San Diego Football Network',
      description: 'Administrator sign-in and score management for San Diego Football Network.',
    },
  };

  const path = getTabPath(state.activeTab);
  return {
    ...tabMeta[state.activeTab],
    canonicalPath: path,
    canonicalUrl: getCanonicalUrl(path),
  };
}
