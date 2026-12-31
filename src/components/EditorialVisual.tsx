import { TEAM_CODE_LOGO_PATHS, TEAM_LOGO_PATHS } from '../data/sdSportsData';
import type { Article, Team } from '../types';

interface EditorialVisualProps {
  article: Article;
  team?: Team;
  aspectClass?: string;
  compact?: boolean;
}

const VISUAL_BADGE_CODES: Record<string, { code: string; name: string }[]> = {
  'hero-sd-bowls': [
    { code: 'STAN', name: 'Stanford Cardinal' },
    { code: 'ORST', name: 'Oregon State Beavers' },
    { code: 'DUKE', name: 'Duke Blue Devils' },
    { code: 'ARIZ', name: 'Arizona Wildcats' },
  ],
  'sdfn-cif-state': [
    { code: 'SAINTS', name: 'St. Augustine Saints' },
    { code: 'CCHS', name: 'Cathedral Catholic Dons' },
  ],
  'nfl-week15-recap': [
    { code: 'CAR', name: 'Carolina Panthers' },
    { code: 'BUF', name: 'Buffalo Bills' },
    { code: 'DET', name: 'Detroit Lions' },
    { code: 'SF', name: 'San Francisco 49ers' },
  ],
  'nfl-week16-recap': [
    { code: 'BUF', name: 'Buffalo Bills' },
    { code: 'CHI', name: 'Chicago Bears' },
    { code: 'DET', name: 'Detroit Lions' },
    { code: 'KC', name: 'Kansas City Chiefs' },
  ],
  'poinsettia-bowl-recap': [
    { code: 'STAN', name: 'Stanford Cardinal' },
    { code: 'ORST', name: 'Oregon State Beavers' },
  ],
  'sdsu-hawaii-bowl-recap': [
    { code: 'SDSU', name: 'San Diego State Aztecs' },
    { code: 'UNLV', name: 'UNLV Rebels' },
  ],
  'holiday-bowl-halftime-2026': [
    { code: 'DUKE', name: 'Duke Blue Devils' },
    { code: 'ARIZ', name: 'Arizona Wildcats' },
  ],
};

const GRAPHIC_META: Record<
  string,
  {
    bg: string;
    accent: string;
    label: string;
    bigStat: string;
    statLabel: string;
    venue: string;
  }
> = {
  'hero-sd-bowls': {
    bg: 'linear-gradient(135deg, #2d1414 0%, #663333 56%, #824444 100%)',
    accent: '#f5c542',
    label: 'SAN DIEGO BOWL WEEK',
    bigStat: 'DEC 23 & 28',
    statLabel: 'Poinsettia Bowl (STAN vs. ORST) · Holiday Bowl (DUKE vs. #14 ARIZ)',
    venue: 'Snapdragon Stadium',
  },
  'sdsu-fb-action': {
    bg: 'linear-gradient(135deg, #1b1013 0%, #6b1020 55%, #8b1225 100%)',
    accent: '#e2bd4a',
    label: 'SDSU AZTECS FOOTBALL',
    bigStat: '5-2 PAC-12',
    statLabel: 'Pac-12 Runner-Up · Hawaiʻi Bowl vs. UNLV (Dec. 24 · ESPN)',
    venue: 'Snapdragon Stadium',
  },
  'strike-force-arena': {
    bg: 'linear-gradient(135deg, #0b162a 0%, #15315b 55%, #1e4b8c 100%)',
    accent: '#fdb927',
    label: 'INDOOR FOOTBALL · OCEANSIDE',
    bigStat: '14-4 · #1 WEST',
    statLabel: '12-3 Conference · Western Conference Finalist',
    venue: 'Frontwave Arena',
  },
  'rebellion-tackle': {
    bg: 'linear-gradient(135deg, #171219 0%, #581c2b 55%, #8f1d22 100%)',
    accent: '#f5b041',
    label: 'WOMEN’S TACKLE · ESCONDIDO',
    bigStat: '7-2 · 5 SHUTOUTS',
    statLabel: '1st Pacific Division · 238–73 Point Differential',
    venue: 'Wilson Stadium',
  },
  'juco-fb-night': {
    bg: 'linear-gradient(135deg, #180c12 0%, #6b1126 52%, #0b2d52 100%)',
    accent: '#ffc72c',
    label: '3C2A · SCFA PLAYOFFS',
    bigStat: '10-3 & 9-3',
    statLabel: 'SWC SoCal Finalist · Mesa #4 Seed · Grossmont 7-4',
    venue: 'DeVore / Merrill Douglas',
  },
  'graphic-usd-fb': {
    bg: 'linear-gradient(135deg, #001c38 0%, #003b70 55%, #164f87 100%)',
    accent: '#75b2dd',
    label: 'USD TOREROS FOOTBALL',
    bigStat: '6-5 · 5-3 PFL',
    statLabel: 'Dom Nankil 2,717 Yds, 17 TD · 3-0 Finish',
    venue: 'Torero Stadium',
  },
  'sdfn-top26-qbs': {
    bg: 'linear-gradient(135deg, #241010 0%, #663333 55%, #471d1d 100%)',
    accent: '#f5c542',
    label: 'SDFN · TOP 26 IN 2026 QBS',
    bigStat: '11,534 YDS',
    statLabel: 'Zachary Benitez Sets CIF-SDS Career Passing Record · Dietrich 4,363 · Manuel 4,144',
    venue: 'CIF San Diego Section',
  },
  'sdfn-top26-dl': {
    bg: 'linear-gradient(135deg, #1b1d20 0%, #3d2121 52%, #663333 100%)',
    accent: '#f4c430',
    label: 'SDFN · TOP 26 IN 2026 DL',
    bigStat: '18.5 SACKS',
    statLabel: 'Ethan Rivera (Olympian) · Ryder Molchanoff (18) · Jameson Garrison (15, 23 TFL)',
    venue: 'CIF San Diego Section',
  },
  'sdfn-top26-ol': {
    bg: 'linear-gradient(135deg, #1b1d20 0%, #4d2222 54%, #663333 100%)',
    accent: '#f5c542',
    label: 'SDFN · TOP 26 IN 2026 OL',
    bigStat: '26 LINEMEN',
    statLabel: '18 Seniors · 6 Juniors · 2 Sophomores · 20 CIF-SDS Programs · Helix Leads (3)',
    venue: 'CIF San Diego Section',
  },
  'sdfn-top26-lb': {
    bg: 'linear-gradient(135deg, #1a1026 0%, #4b1d6b 52%, #663333 100%)',
    accent: '#f5c542',
    label: 'SDFN · TOP 26 IN 2026 LB',
    bigStat: '26 LINEBACKERS',
    statLabel: '15 Seniors · 8 Juniors · 3 Sophomores · 20 CIF-SDS Programs · 6 Schools Tie (2)',
    venue: 'CIF San Diego Section',
  },
  'sdfn-cif-state': {
    bg: 'linear-gradient(135deg, #23162b 0%, #4b1d3f 52%, #663333 100%)',
    accent: '#facc15',
    label: 'CIF STATE BOWLS · DEC 2026',
    bigStat: '36-28 TITLE',
    statLabel: 'Polamalu 278 Yds, 3 TD · CIF-SDS Record: 3,388 Yds, 52 TD · CCHS D1-AA Final',
    venue: 'CIF State Championships',
  },
  'sdfn-rebellion-2027': {
    bg: 'linear-gradient(135deg, #161118 0%, #661922 52%, #663333 100%)',
    accent: '#f5b041',
    label: 'WNFC · 2027 SCHEDULE',
    bigStat: 'MAR 27 · TX',
    statLabel: 'IX Cup Rematch at Texas Elite · Home Opener Apr. 3 vs. LA Legends',
    venue: 'Wilson Stadium',
  },
  'nfl-week15-recap': {
    bg: 'linear-gradient(135deg, #0d1626 0%, #1d2f4d 54%, #663333 100%)',
    accent: '#f5c542',
    label: 'NFL WEEK 15 RECAP & HONORS',
    bigStat: 'WEEK 15',
    statLabel: 'Patriots Stun Chiefs 23–20 on MNF · Bills, Panthers & Jaguars Clinch · Players of the Week',
    venue: 'Dec. 17–21, 2026',
  },
  'nfl-week16-recap': {
    bg: 'linear-gradient(135deg, #0c192c 0%, #1a365d 54%, #663333 100%)',
    accent: '#f5c542',
    label: 'NFL WEEK 16 RECAP & HONORS',
    bigStat: 'WEEK 16',
    statLabel: 'Bills Stun Broncos · Bears Clinch · Chiefs Top 49ers · Lions Win MNF · Players of the Week',
    venue: 'Dec. 24–28, 2026',
  },
  'sdsu-2027-noncon': {
    bg: 'linear-gradient(135deg, #1a0d11 0%, #6b1020 54%, #a6192e 100%)',
    accent: '#e2bd4a',
    label: 'SDSU · 2027 NON-CONFERENCE',
    bigStat: 'AUG 26 · NDSU',
    statLabel: 'at North Dakota State · at Eastern Michigan · vs. Villanova · vs. Hawaiʻi',
    venue: 'Fargo · Ypsilanti · Snapdragon',
  },
  'poinsettia-bowl-recap': {
    bg: 'linear-gradient(135deg, #2a0a0d 0%, #8C1515 52%, #b83a08 100%)',
    accent: '#f5c542',
    label: '2026 SDCCU POINSETTIA BOWL · FINAL',
    bigStat: 'STAN 50, ORST 35',
    statLabel: 'Record 85 Combined Pts · Ford 3 TD (Off. MVP) · Kenney 5/5 FG · Galvan (Def. MVP)',
    venue: 'Snapdragon Stadium · Att. 23,202',
  },
  'sdsu-hawaii-bowl-recap': {
    bg: 'linear-gradient(135deg, #16090c 0%, #8B1225 52%, #2b1014 100%)',
    accent: '#f5c542',
    label: '2026 SHERATON HAWAIʻI BOWL · FINAL',
    bigStat: 'UNLV 47, SDSU 25',
    statLabel: 'Sutton 148 Yds, TD · Diehl 53 Rec Yds · Acevedo 33-Yd TD · UNLV Closes 33–0',
    venue: 'Ching Complex · Honolulu',
  },
  'sdfnl-all-star-2026-recap': {
    bg: 'linear-gradient(135deg, #0b1e46 0%, #1d4ed8 52%, #b91c1c 100%)',
    accent: '#f5c542',
    label: '2026 SDFNL ALL-STAR GAME · FINAL',
    bigStat: 'BLUE 28, RED 21',
    statLabel: 'Roa 3 TD Passes · Joseph 3 TD Catches · 4th-Down Winner (1:22)',
    venue: 'Mission Bay H.S.',
  },
  'holiday-bowl-halftime-2026': {
    bg: 'linear-gradient(135deg, #0c1f4a 0%, #003087 48%, #ab0520 100%)',
    accent: '#f5c542',
    label: 'THE ONION HOLIDAY BOWL · FINAL',
    bigStat: 'ARIZ 24, DUKE 14',
    statLabel: 'Fifita 297 Yds, TD · Reescano Seals 10th Win · Sheppard 2 TD (ACC Record)',
    venue: 'Snapdragon Stadium',
  },
};

const SCOUT_VISUAL_THEMES: Record<
  string,
  { bg: string; accent: string; fallbackLabel: string; fallbackStat: string; venue: string }
> = {
  'scout-breaking-news': {
    bg: 'linear-gradient(135deg, #1b0e10 0%, #663333 54%, #25282c 100%)',
    accent: '#f5c542',
    fallbackLabel: 'BREAKING FOOTBALL WIRE',
    fallbackStat: 'BREAKING NEWS',
    venue: 'SDFN News Desk',
  },
  'scout-rumor-wire': {
    bg: 'linear-gradient(135deg, #191524 0%, #43284f 52%, #663333 100%)',
    accent: '#f5b041',
    fallbackLabel: 'FOOTBALL RUMOR & BUZZ WIRE',
    fallbackStat: 'RUMOR MILL',
    venue: 'Insider & Social Watch',
  },
  'scout-nfl-wire': {
    bg: 'linear-gradient(135deg, #0b162a 0%, #17335e 52%, #663333 100%)',
    accent: '#f5c542',
    fallbackLabel: 'NFL NEWS & RUMORS WIRE',
    fallbackStat: 'NFL WIRE',
    venue: 'Pro Football Desk',
  },
  'scout-college-wire': {
    bg: 'linear-gradient(135deg, #1c1013 0%, #6b1525 54%, #2c2f36 100%)',
    accent: '#f5c542',
    fallbackLabel: 'COLLEGE FOOTBALL WIRE',
    fallbackStat: 'NCAA WIRE',
    venue: 'CFB & Portal Desk',
  },
};

export function EditorialVisual({
  article,
  team,
  aspectClass = 'aspect-[16/9]',
  compact = false,
}: EditorialVisualProps) {
  const scoutTheme = SCOUT_VISUAL_THEMES[article.visualKey];
  const meta =
    GRAPHIC_META[article.visualKey] ??
    (scoutTheme
      ? {
          bg: scoutTheme.bg,
          accent: scoutTheme.accent,
          label: (article.kicker || scoutTheme.fallbackLabel).toUpperCase().slice(0, 48),
          bigStat: article.keyNumbers?.[0]?.value || scoutTheme.fallbackStat,
          statLabel: article.keyNumbers?.[0]?.label || article.deck.slice(0, 110),
          venue: article.publishedAgo || scoutTheme.venue,
        }
      : {
          bg: `linear-gradient(135deg, ${team?.primaryColor ?? '#663333'} 0%, #111315 100%)`,
          accent: team?.secondaryColor ?? '#f5c542',
          label: (team?.shortName ?? article.league).toUpperCase(),
          bigStat: team?.record ?? 'San Diego',
          statLabel: team?.standing ?? 'San Diego Football',
          venue: team?.venueName ?? 'San Diego, CA',
        });

  const teamLogoSrc = team ? TEAM_LOGO_PATHS[team.id] : undefined;
  const featureBadges = VISUAL_BADGE_CODES[article.visualKey];

  if (article.imageUrl) {
    return (
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-[#151617]`}>
        <img
          src={article.imageUrl}
          alt={article.imageAlt}
          className={`w-full h-full object-cover ${article.imageObjectPosition ?? 'object-center'} transition-transform duration-300 group-hover:scale-[1.02]`}
        />
      </div>
    );
  }

  return (
    <div
      className={`@container relative w-full ${aspectClass} overflow-hidden flex flex-col justify-between text-white select-none ${compact ? 'p-3' : 'p-4 @md:p-6'}`}
      style={{ background: meta.bg }}
      role="img"
      aria-label={article.imageAlt}
    >
      {/* Subtle football yard-line and hash-mark broadcast schematic */}
      <svg
        viewBox="0 0 420 200"
        className="absolute inset-0 w-full h-full opacity-[0.13] pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <line x1="70" y1="0" x2="70" y2="200" stroke="#ffffff" strokeWidth="1" />
        <line x1="140" y1="0" x2="140" y2="200" stroke="#ffffff" strokeWidth="1" />
        <line x1="210" y1="0" x2="210" y2="200" stroke={meta.accent} strokeWidth="1.5" />
        <line x1="280" y1="0" x2="280" y2="200" stroke="#ffffff" strokeWidth="1" />
        <line x1="350" y1="0" x2="350" y2="200" stroke="#ffffff" strokeWidth="1" />
        <line x1="0" y1="68" x2="420" y2="68" stroke="#ffffff" strokeWidth="0.75" strokeDasharray="3 11" />
        <line x1="0" y1="132" x2="420" y2="132" stroke="#ffffff" strokeWidth="0.75" strokeDasharray="3 11" />
        <rect x="0" y="0" width="8" height="200" fill={meta.accent} opacity="0.85" />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2 text-[10.5px] @md:text-[11px] font-semibold tracking-[0.08em] text-white/85">
        <span className="truncate">{meta.label}</span>
        {!compact && (
          <span className="shrink-0 font-normal tracking-normal text-white/75">
            {meta.venue}
          </span>
        )}
      </div>

      <div className="relative z-10 flex items-end justify-between gap-2.5 @md:gap-3">
        <div className="min-w-0">
          <div
            className={`font-display font-extrabold italic leading-none tracking-tight tabular-nums transition-transform duration-200 group-hover:translate-x-0.5 ${
              compact ? 'text-[22px] sm:text-2xl' : 'text-[30px] @md:text-5xl'
            }`}
            style={{ color: meta.accent }}
          >
            {meta.bigStat}
          </div>
          {!compact && (
            <div className="mt-1.5 @md:mt-2 text-[11.5px] @md:text-[13px] font-medium text-white/90 tracking-tight leading-snug max-w-xl">
              {meta.statLabel}
            </div>
          )}
        </div>

        {featureBadges ? (
          <div className={`shrink-0 flex items-center ${compact ? 'gap-1' : 'gap-1 @md:gap-2'}`}>
            {featureBadges.map((badge) => {
              const src = TEAM_CODE_LOGO_PATHS[badge.code];
              if (!src) return null;
              return (
                <span
                  key={badge.code}
                  className={`rounded-lg bg-white/95 ring-1 ring-black/15 shadow-md flex items-center justify-center overflow-hidden ${
                    compact
                      ? 'w-7 h-7 p-0.5'
                      : featureBadges.length > 2
                        ? 'w-8 h-8 @md:w-12 @md:h-12 p-1'
                        : 'w-10 h-10 @md:w-14 @md:h-14 p-1.5'
                  }`}
                >
                  <img
                    src={src}
                    alt={`${badge.name} logo`}
                    className="w-full h-full object-contain"
                  />
                </span>
              );
            })}
          </div>
        ) : teamLogoSrc ? (
          <span
            className={`shrink-0 rounded-lg bg-white/95 ring-1 ring-black/15 shadow-md flex items-center justify-center overflow-hidden ${
              compact ? 'w-9 h-9 p-1' : 'w-11 h-11 @md:w-16 @md:h-16 p-1.5'
            }`}
          >
            <img
              src={teamLogoSrc}
              alt={`${team?.shortName ?? 'Team'} logo`}
              className="w-full h-full object-contain"
            />
          </span>
        ) : null}
      </div>
    </div>
  );
}
