import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { Game, ScoreSectionFilter, ScoreStatusFilter, Team, TeamId } from '../types';
import { downloadGameGraphic } from '../utils/graphicExport';
import { fetchGameSummary } from '../utils/liveScoreSync';
import { getCanonicalUrl, getRouteMeta } from '../utils/routes';
import { buildGameSharePayload } from '../utils/shareUtils';
import {
  SCORE_SECTION_OPTIONS,
  SCORE_STATUS_OPTIONS,
  filterGames,
  formatGameCardHeader,
  formatGameLeagueAndNetwork,
  formatParticipantSubLabel,
  groupGamesByStatus,
  isSanDiegoGame,
  matchesScoreSection,
} from '../utils/sportsLogic';
import { DownloadGraphicButton } from './DownloadGraphicButton';
import { ShareButton } from './ShareButton';
import { TeamLogo } from './TeamLogo';

interface ScoresViewProps {
  games: Game[];
  teams: Team[];
  statusFilter: ScoreStatusFilter;
  onStatusFilterChange: (status: ScoreStatusFilter) => void;
  isHydrating?: boolean;
  onSelectGame: (game: Game) => void;
  onSelectTeam: (teamId: TeamId) => void;
}

interface ScoreSectionBlock {
  id: ScoreSectionFilter;
  title: string;
  subtitle: string;
  games: Game[];
  previewLimit: number;
}

function isRecentFinal(game: Game): boolean {
  if (game.status !== 'final') return false;
  const gameTime = Date.parse(game.isoDate);
  if (Number.isNaN(gameTime)) return false;
  const ageDays = (Date.now() - gameTime) / (1000 * 60 * 60 * 24);
  return ageDays <= 4;
}

function sortSectionGames(items: Game[]): Game[] {
  const getRank = (g: Game): number => {
    if (g.status === 'live') return 0;
    if (isRecentFinal(g)) return 1;
    if (g.status === 'upcoming') return 2;
    return 3;
  };
  return [...items].sort((a, b) => {
    const diff = getRank(a) - getRank(b);
    if (diff !== 0) return diff;
    if (a.status === 'upcoming') return a.isoDate.localeCompare(b.isoDate);
    return b.isoDate.localeCompare(a.isoDate);
  });
}

function GameScoreCard({
  game,
  onSelectGame,
  onSelectTeam,
}: {
  game: Game;
  onSelectGame: (game: Game) => void;
  onSelectTeam: (teamId: TeamId) => void;
}) {
  const isLive = game.status === 'live';
  const awayWon =
    game.status === 'final' &&
    game.away.score !== null &&
    game.home.score !== null &&
    game.away.score > game.home.score;
  const homeWon =
    game.status === 'final' &&
    game.away.score !== null &&
    game.home.score !== null &&
    game.home.score > game.away.score;

  return (
    <div className="espn-card p-4 flex flex-col justify-between hover:border-[#b7bbc0] transition-colors">
      <div>
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#e9eaec] text-xs">
          <span
            className={`font-bold ${
              isLive || game.eventName ? 'text-[#663333]' : 'text-[#151617]'
            }`}
          >
            {formatGameCardHeader(game)}
          </span>
          <span className="text-[#595c60] whitespace-nowrap shrink-0">
            {formatGameLeagueAndNetwork(game, true)}
          </span>
        </div>

        <div className="py-3 space-y-2.5">
          {[
            { p: game.away, won: awayWon },
            { p: game.home, won: homeWon },
          ].map(({ p, won }) => (
            <div
              key={`${game.id}-${p.code}-${p.name}`}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <TeamLogo
                  teamId={p.teamId}
                  code={p.code}
                  color={p.color}
                  logoUrl={p.logoUrl}
                  size="md"
                />
                <div className="min-w-0">
                  {p.teamId ? (
                    <button
                      type="button"
                      onClick={() => onSelectTeam(p.teamId!)}
                      className={`text-sm hover:text-[#663333] transition-colors cursor-pointer truncate block text-left ${
                        won || p.isSanDiego
                          ? 'font-bold text-[#151617]'
                          : 'font-medium text-[#45484c]'
                      }`}
                    >
                      {p.name}
                    </button>
                  ) : (
                    <div
                      className={`text-sm truncate ${
                        won ? 'font-bold text-[#151617]' : 'font-medium text-[#45484c]'
                      }`}
                    >
                      {p.name}
                    </div>
                  )}
                  {(() => {
                    const subLabel = formatParticipantSubLabel(p, game.league);
                    return subLabel ? (
                      <div className="text-[11px] text-[#767a80] tabular-nums">
                        {subLabel}
                      </div>
                    ) : null;
                  })()}
                </div>
              </div>

              <div
                className={`font-display text-3xl font-bold tabular-nums leading-none ${
                  won
                    ? 'text-[#151617]'
                    : game.status === 'final'
                      ? 'text-[#767a80]'
                      : 'text-[#151617]'
                }`}
              >
                {p.score !== null ? p.score : '—'}
              </div>
            </div>
          ))}
        </div>

        <div className="text-xs text-[#595c60] pt-2.5 border-t border-[#e9eaec]">
          {game.headlineNote}
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#e9eaec] flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[#767a80] truncate max-w-[200px]">{game.venueName}</span>
        <div className="flex flex-wrap items-center gap-1.5 ml-auto">
          {game.status === 'final' && (
            <DownloadGraphicButton
              compact
              variant="light"
              ariaLabel={`Download Graphic for ${game.away.code} at ${game.home.code}`}
              onDownload={async (fmt) => {
                const summary = game.espnEventId
                  ? await fetchGameSummary(
                      game.league,
                      game.espnEventId,
                      game.away.code,
                      game.home.code
                    ).catch(() => null)
                  : null;
                return downloadGameGraphic(game, fmt, summary);
              }}
            />
          )}
          <ShareButton
            compact
            variant="light"
            payload={buildGameSharePayload(
              game,
              getCanonicalUrl(
                getRouteMeta({
                  activeTab: 'scores',
                  selectedTeam: null,
                  teamSubTab: 'home',
                  selectedVenue: null,
                  activeArticle: null,
                  activeGame: game,
                }).canonicalPath
              )
            )}
          />
          {game.watchUrl && isLive && (
            <a
              href={game.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Watch Live
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            onClick={() => onSelectGame(game)}
            className="px-3 py-1 rounded-md bg-[#f2f3f5] hover:bg-[#663333] hover:text-white text-[#151617] text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {game.status === 'upcoming'
              ? 'Game Preview'
              : game.status === 'final'
                ? 'Recap & Box Score'
                : 'Box Score'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ScoresView({
  games,
  teams,
  statusFilter,
  onStatusFilterChange,
  isHydrating = false,
  onSelectGame,
  onSelectTeam,
}: ScoresViewProps) {
  const [sectionFilter, setSectionFilter] = useState<ScoreSectionFilter>('ALL');
  const [ncaaDivision, setNcaaDivision] = useState<'ALL' | 'FBS' | 'FCS'>('ALL');
  const [teamId, setTeamId] = useState<TeamId | 'ALL'>('ALL');

  const baseGames = useMemo(() => {
    const byScope =
      teamId !== 'ALL'
        ? filterGames(games, { teamId })
        : games.filter((g) => {
            if (!matchesScoreSection(g, sectionFilter)) return false;
            if (sectionFilter === 'NCAA') {
              if (ncaaDivision === 'FBS') return g.league === 'NCAAF';
              if (ncaaDivision === 'FCS') return g.league === 'FCS';
            }
            return true;
          });
    if (statusFilter === 'all') return byScope;
    return byScope.filter((g) => g.status === statusFilter);
  }, [games, sectionFilter, ncaaDivision, teamId, statusFilter]);

  const overviewSections = useMemo<ScoreSectionBlock[]>(() => {
    const sanDiegoGames = sortSectionGames(games.filter((g) => isSanDiegoGame(g)));
    const prepGames = sortSectionGames(games.filter((g) => g.league === 'CIFSDS'));
    const nflGames = sortSectionGames(games.filter((g) => g.league === 'NFL'));
    const ncaaGames = sortSectionGames(
      games.filter((g) => g.league === 'NCAAF' || g.league === 'FCS')
    );
    const iflGames = sortSectionGames(games.filter((g) => g.league === 'IFL'));
    const wnfcGames = sortSectionGames(games.filter((g) => g.league === 'WNFC'));
    const jucoGames = sortSectionGames(games.filter((g) => g.league === 'JUCO'));

    const blocks: ScoreSectionBlock[] = [
      {
        id: 'SAN_DIEGO',
        title: 'Football in San Diego',
        subtitle: 'Upcoming San Diego bowls and latest county results across Prep, College, Pro & JuCo',
        games: sanDiegoGames,
        previewLimit: 6,
      },
      {
        id: 'PREP',
        title: 'Prep',
        subtitle: 'CIF San Diego Section, State Bowls & San Diego Prep All-Star Games',
        games: prepGames,
        previewLimit: 6,
      },
      {
        id: 'NFL',
        title: 'NFL',
        subtitle: 'Weeks 15–18 · Live scores & matchups through Jan 10',
        games: nflGames,
        previewLimit: 10,
      },
      {
        id: 'NCAA',
        title: 'NCAA',
        subtitle: 'Bowls, College Football Playoff, FCS Playoffs, SDSU & USD',
        games: ncaaGames,
        previewLimit: 8,
      },
      {
        id: 'IFL',
        title: 'IFL',
        subtitle: 'Indoor Football League · San Diego Strike Force',
        games: iflGames,
        previewLimit: 4,
      },
      {
        id: 'WNFC',
        title: 'WNFC',
        subtitle: 'Women’s National Football Conference · San Diego Rebellion',
        games: wnfcGames,
        previewLimit: 4,
      },
      {
        id: 'JUCO',
        title: 'JuCo',
        subtitle: '3C2A / SCFA · San Diego County community college football',
        games: jucoGames,
        previewLimit: 4,
      },
    ];
    return blocks.filter((block) => block.games.length > 0);
  }, [games]);

  const groupedFiltered = useMemo(() => groupGamesByStatus(baseGames), [baseGames]);

  const statusSections = [
    { key: 'live', title: 'Live Now', items: groupedFiltered.live },
    {
      key: 'final',
      title: `Completed & Final Results (${groupedFiltered.final.length})`,
      items: groupedFiltered.final,
    },
    {
      key: 'upcoming',
      title: `Upcoming Matchups (${groupedFiltered.upcoming.length})`,
      items: groupedFiltered.upcoming,
    },
  ].filter((section) => section.items.length > 0);

  const showSectionedOverview =
    sectionFilter === 'ALL' && teamId === 'ALL' && statusFilter === 'all';

  return (
    <div className="space-y-6">
      <div className="espn-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#151617]">
              Football Scores &amp; Results
            </h1>
            <p className="text-sm text-[#595c60] mt-1">
              Football in San Diego alongside Prep, NFL, NCAA (FBS &amp; FCS), IFL, WNFC, and JuCo scoreboards.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-2.5 shrink-0">
            <label className="block sm:w-[220px] shrink-0">
              <span className="text-[11px] font-semibold text-[#595c60]">Filter by Team</span>
              <select
                value={teamId}
                onChange={(e) => {
                  setTeamId(e.target.value as TeamId | 'ALL');
                  if (e.target.value !== 'ALL') {
                    setSectionFilter('ALL');
                    setNcaaDivision('ALL');
                  }
                }}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-xs font-medium text-[#151617] focus:outline-none focus:ring-2 focus:ring-[#663333]/30 cursor-pointer"
              >
                <option value="ALL">All San Diego Teams</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.record})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e9eaec]">
          <div className="flex flex-wrap items-center gap-1.5">
            {SCORE_SECTION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSectionFilter(opt.id);
                  setTeamId('ALL');
                  if (opt.id !== 'NCAA') setNcaaDivision('ALL');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sectionFilter === opt.id && teamId === 'ALL'
                    ? opt.id === 'SAN_DIEGO'
                      ? 'bg-[#663333] text-white'
                      : 'bg-[#2b2c2d] text-white'
                    : 'bg-[#f2f3f5] text-[#45484c] hover:bg-[#e5e7ea]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Filter scores by status"
            className="flex items-center gap-1 shrink-0"
          >
            {SCORE_STATUS_OPTIONS.map((opt) => {
              const isActive = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onStatusFilterChange(opt.id)}
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold tracking-tight transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? opt.id === 'all'
                        ? 'bg-[#2b2c2d] text-white'
                        : 'bg-[#663333] text-white'
                      : 'bg-[#f2f3f5] text-[#45484c] hover:bg-[#e5e7ea]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {sectionFilter === 'NCAA' && teamId === 'ALL' && (
          <div className="flex items-center gap-1.5 pt-2 border-t border-[#e9eaec]">
            <span className="text-[11px] font-semibold text-[#595c60] mr-1">Division:</span>
            {(
              [
                { id: 'ALL', label: 'All NCAA' },
                { id: 'FBS', label: 'FBS' },
                { id: 'FCS', label: 'FCS' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setNcaaDivision(opt.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  ncaaDivision === opt.id
                    ? 'bg-[#663333] text-white'
                    : 'bg-[#f2f3f5] text-[#45484c] hover:bg-[#e5e7ea]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {isHydrating ? (
        <div
          aria-label="Loading updated scores"
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
        >
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={`score-card-skeleton-${idx}`}
              aria-hidden="true"
              className="espn-card p-4 space-y-4 animate-pulse"
            >
              <div className="flex items-center justify-between border-b border-[#e9eaec] pb-2.5">
                <div className="h-3.5 w-36 rounded bg-[#e6e8eb]" />
                <div className="h-3.5 w-16 rounded bg-[#eff0f2]" />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-5 w-44 rounded bg-[#e6e8eb]" />
                  <div className="h-7 w-10 rounded bg-[#e6e8eb]" />
                </div>
                <div className="flex items-center justify-between">
                  <div className="h-5 w-44 rounded bg-[#e6e8eb]" />
                  <div className="h-7 w-10 rounded bg-[#e6e8eb]" />
                </div>
              </div>
              <div className="h-3 w-3/4 rounded bg-[#eff0f2] pt-2" />
            </div>
          ))}
        </div>
      ) : showSectionedOverview ? (
        overviewSections.map((block) => {
          const visible = block.games.slice(0, block.previewLimit);
          const hasMore = block.games.length > block.previewLimit;

          return (
            <section key={block.id} className="space-y-3" aria-label={block.title}>
              <div className="flex items-end justify-between gap-3 px-1">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#151617] flex items-center gap-2">
                    <span>{block.title}</span>
                    <span className="text-sm font-mono-num font-semibold text-[#767a80]">
                      ({block.games.length})
                    </span>
                  </h2>
                  <p className="text-xs text-[#595c60]">{block.subtitle}</p>
                </div>

                {hasMore && (
                  <button
                    type="button"
                    onClick={() => {
                      setSectionFilter(block.id);
                      setTeamId('ALL');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-xs font-semibold text-[#663333] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View all {block.games.length}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                {visible.map((game) => (
                  <GameScoreCard
                    key={`${block.id}-${game.id}`}
                    game={game}
                    onSelectGame={onSelectGame}
                    onSelectTeam={onSelectTeam}
                  />
                ))}
              </div>
            </section>
          );
        })
      ) : statusSections.length === 0 ? (
        <div className="espn-card p-10 text-center">
          <p className="text-sm text-[#595c60]">No games found for this filter.</p>
          <button
            type="button"
            onClick={() => {
              setSectionFilter('ALL');
              setNcaaDivision('ALL');
              setTeamId('ALL');
              onStatusFilterChange('all');
            }}
            className="mt-3 px-4 py-2 bg-[#663333] text-white text-xs font-semibold rounded-md cursor-pointer"
          >
            Show All Scores
          </button>
        </div>
      ) : (
        statusSections.map((section) => (
          <section key={section.key} className="space-y-3">
            <h2 className="text-xl font-bold tracking-tight text-[#151617] px-1">
              {section.title}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              {section.items.map((game) => (
                <GameScoreCard
                  key={game.id}
                  game={game}
                  onSelectGame={onSelectGame}
                  onSelectTeam={onSelectTeam}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
