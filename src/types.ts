export type TeamId =
  | 'sdsu-fb'
  | 'usd-fb'
  | 'strike-force'
  | 'rebellion'
  | 'swc-fb'
  | 'mesa-fb'
  | 'grossmont-fb'
  | 'palomar-fb';

export type SportCategory = 'all' | 'college' | 'pro' | 'juco' | 'prep';

export type LeagueId =
  | 'ALL'
  | 'NCAAF'
  | 'FCS'
  | 'NFL'
  | 'IFL'
  | 'WNFC'
  | 'JUCO'
  | 'CIFSDS';

export type ScoreSectionFilter =
  | 'ALL'
  | 'SAN_DIEGO'
  | 'PREP'
  | 'NFL'
  | 'NCAA'
  | 'IFL'
  | 'WNFC'
  | 'JUCO';

export type ScoreStatusFilter = 'all' | 'final' | 'upcoming';

export type NavTab = 'home' | 'scores' | 'teams' | 'standings' | 'schedule' | 'admin';

export type TeamSubTab = 'home' | 'schedule' | 'roster' | 'stats' | 'news';

export type GameStatus = 'live' | 'final' | 'upcoming';

export interface Player {
  number: string;
  name: string;
  position: string;
  height?: string;
  weight?: string;
  classYear?: string;
  highSchool?: string;
  keyStatLabel: string;
  keyStatValue: string;
  secondaryStatLabel: string;
  secondaryStatValue: string;
  hometown: string;
}

export interface TeamStatLine {
  label: string;
  value: string;
  rank: string;
}

export interface Venue {
  id: string;
  name: string;
  neighborhood: string;
  capacity: string;
  surface: string;
  tenantTeamIds: TeamId[];
}

export interface Team {
  id: TeamId;
  name: string;
  shortName: string;
  monogram: string;
  league: Exclude<LeagueId, 'ALL'>;
  leagueLabel: string;
  sport: string;
  categories: Exclude<SportCategory, 'all'>[];
  city: string;
  record: string;
  conferenceRecord: string;
  standing: string;
  streak: string;
  seasonLabel: string;
  venueId: string;
  venueName: string;
  headCoach: string;
  coachTitle: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textOnPrimary: string;
  summary: string;
  roster: Player[];
  teamStats: TeamStatLine[];
}

export interface GameParticipant {
  code: string;
  name: string;
  record: string;
  score: number | null;
  color: string;
  logoUrl?: string;
  isSanDiego?: boolean;
  teamId?: TeamId;
  lineScores?: (string | number)[];
}

export interface ScoringPlay {
  period: string;
  clock: string;
  teamCode: string;
  description: string;
  scoreAfter: string;
}

export interface StatComparison {
  label: string;
  awayValue: string;
  homeValue: string;
  awayShare: number;
}

export interface MediaVideo {
  title: string;
  url: string;
  embedType?: 'video' | 'instagram';
  poster?: string;
  duration?: string;
  caption: string;
}

export interface Game {
  id: string;
  sanDiegoTeamId?: TeamId;
  eventName?: string;
  isSanDiegoEvent?: boolean;
  isNational?: boolean;
  league: Exclude<LeagueId, 'ALL'>;
  categories: Exclude<SportCategory, 'all'>[];
  status: GameStatus;
  statusText: string;
  dateLabel: string;
  timeLabel: string;
  isoDate: string;
  venueName: string;
  isHome: boolean;
  network: string;
  watchUrl?: string;
  photo?: {
    url: string;
    alt: string;
    caption: string;
  };
  video?: MediaVideo;
  headlineNote: string;
  away: GameParticipant;
  home: GameParticipant;
  periodHeaders: string[];
  scoringPlays: ScoringPlay[];
  statComparison: StatComparison[];
  topPerformer: {
    name: string;
    teamCode: string;
    line: string;
  };
  attendance?: string;
  espnEventId?: string;
  liveSituation?: string;
  lastPlay?: string;
  liveLeaders?: {
    category: string;
    name: string;
    teamCode: string;
    line: string;
  }[];
  winProbability?: {
    away: number;
    home: number;
  };
}

export type ArticleVisualKey =
  | 'hero-sd-bowls'
  | 'sdsu-fb-action'
  | 'strike-force-arena'
  | 'rebellion-tackle'
  | 'juco-fb-night'
  | 'graphic-usd-fb'
  | 'sdfn-top26-qbs'
  | 'sdfn-top26-dl'
  | 'sdfn-top26-ol'
  | 'sdfn-top26-lb'
  | 'sdfn-cif-state'
  | 'sdfn-rebellion-2027'
  | 'nfl-week15-recap'
  | 'nfl-week16-recap'
  | 'sdsu-2027-noncon'
  | 'poinsettia-bowl-recap'
  | 'sdsu-hawaii-bowl-recap'
  | 'sdfnl-all-star-2026-recap'
  | 'holiday-bowl-halftime-2026'
  | 'scout-breaking-news'
  | 'scout-rumor-wire'
  | 'scout-nfl-wire'
  | 'scout-college-wire';

export type ScoutStoryType = 'breaking' | 'rumor' | 'analysis' | 'recap';
export type DraftApprovalStatus = 'pending' | 'approved' | 'rejected';
export type ScoutFocus = 'all' | 'nfl' | 'ncaa' | 'sandiego' | 'rumors' | 'manual';

export interface ArticleSourceLink {
  title: string;
  url: string;
}

export interface Article {
  id: string;
  teamId?: TeamId;
  league: Exclude<LeagueId, 'ALL'>;
  categories: Exclude<SportCategory, 'all'>[];
  kicker: string;
  title: string;
  deck: string;
  publishedAgo: string;
  publishedAtIso?: string;
  readTime: string;
  sourceName?: string;
  sourceUrl?: string;
  storyType?: ScoutStoryType;
  sources?: ArticleSourceLink[];
  visualKey: ArticleVisualKey;
  imageUrl?: string;
  imageObjectPosition?: string;
  imageAlt: string;
  caption: string;
  isLead?: boolean;
  isSecondary?: boolean;
  body: string[];
  sections?: {
    heading?: string;
    paragraphs: string[];
    photo?: {
      url: string;
      alt: string;
      caption: string;
    };
  }[];
  video?: MediaVideo;
  gallery?: {
    title: string;
    subtitle?: string;
    credit: string;
    externalUrl?: string;
    externalLabel?: string;
    items: {
      url: string;
      alt: string;
      caption: string;
    }[];
  };
  schedule?: {
    title: string;
    items: { week: string; date: string; matchup: string; note?: string }[];
  };
  honorees?: {
    title: string;
    subtitle?: string;
    items: { name: string; school: string; classYear: string }[];
  };
  pullQuote?: string;
  keyNumbers?: { label: string; value: string }[];
}

export interface EditorialDraftDoc {
  articleId: string;
  status: DraftApprovalStatus;
  storyType: ScoutStoryType;
  scoutFocus: ScoutFocus;
  league: Exclude<LeagueId, 'ALL'>;
  categories: Exclude<SportCategory, 'all'>[];
  kicker: string;
  title: string;
  deck: string;
  publishedAgo: string;
  readTime: string;
  visualKey: 'scout-breaking-news' | 'scout-rumor-wire' | 'scout-nfl-wire' | 'scout-college-wire';
  imageUrl: string;
  imageAlt: string;
  caption: string;
  body: string[];
  pullQuote: string;
  keyNumbers: { label: string; value: string }[];
  sourceSummary: string;
  sources: ArticleSourceLink[];
  publishedAtIso: string;
  createdBy: string;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublishedArticleDoc {
  articleId: string;
  storyType: ScoutStoryType;
  league: Exclude<LeagueId, 'ALL'>;
  categories: Exclude<SportCategory, 'all'>[];
  kicker: string;
  title: string;
  deck: string;
  publishedAgo: string;
  readTime: string;
  visualKey: 'scout-breaking-news' | 'scout-rumor-wire' | 'scout-nfl-wire' | 'scout-college-wire';
  imageUrl: string;
  imageAlt: string;
  caption: string;
  body: string[];
  pullQuote: string;
  keyNumbers: { label: string; value: string }[];
  sources: ArticleSourceLink[];
  publishedAtIso: string;
  createdBy: string;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StandingsRow {
  rank: number;
  teamName: string;
  code: string;
  isSanDiego?: boolean;
  teamId?: TeamId;
  metrics: Record<string, string | number>;
}

export interface StandingsGroup {
  id: string;
  title: string;
  subtitle: string;
  league: Exclude<LeagueId, 'ALL'>;
  miniGroup: 'college' | 'pro' | 'juco';
  columns: { key: string; label: string; align?: 'left' | 'right' }[];
  rows: StandingsRow[];
}

export interface SearchResult {
  teams: Team[];
  articles: Article[];
  games: Game[];
  venues: Venue[];
  players: { player: Player; team: Team }[];
}
