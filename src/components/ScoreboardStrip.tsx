import { useLayoutEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Game, ScoreSectionFilter, ScoreStatusFilter } from '../types';
import {
  SCORE_SECTION_OPTIONS,
  SCORE_STATUS_OPTIONS,
  formatTickerFooter,
  getLeagueBadgeLabel,
  getScoreTickerTimeline,
} from '../utils/sportsLogic';
import { TeamLogo } from './TeamLogo';

interface ScoreboardStripProps {
  games: Game[];
  leagueFilter: ScoreSectionFilter;
  statusFilter: ScoreStatusFilter;
  isHydrating?: boolean;
  onLeagueFilterChange: (league: ScoreSectionFilter) => void;
  onStatusFilterChange: (status: ScoreStatusFilter) => void;
  onSelectGame: (game: Game) => void;
  onOpenScores: () => void;
}

export function ScoreboardStrip({
  games,
  leagueFilter,
  statusFilter,
  isHydrating = false,
  onLeagueFilterChange,
  onStatusFilterChange,
  onSelectGame,
  onOpenScores,
}: ScoreboardStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { games: ordered, anchorIndex } = useMemo(
    () => getScoreTickerTimeline(games, statusFilter, 50),
    [games, statusFilter]
  );
  const anchorGameId = ordered[anchorIndex]?.id ?? null;

  useLayoutEffect(() => {
    if (isHydrating) return;
    const container = scrollRef.current;
    if (!container) return;
    if (anchorIndex <= 0) {
      container.scrollLeft = 0;
      return;
    }
    const targetCard = container.children[anchorIndex] as HTMLElement | undefined;
    if (!targetCard) return;
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    container.scrollLeft = Math.min(targetCard.offsetLeft, maxScroll);
  }, [leagueFilter, statusFilter, isHydrating, anchorIndex, anchorGameId]);

  const scrollBy = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="San Diego Football Scoreboard"
      className="bg-white border-b border-[#dcdee0] relative"
    >
      <div className="max-w-[1440px] mx-auto flex items-stretch min-h-[100px]">
        <div className="shrink-0 flex flex-col justify-center gap-1.5 px-2.5 sm:px-3.5 py-2 border-r border-[#e9eaec] bg-[#fafafa] w-[184px] sm:w-[214px]">
          <label htmlFor="sd-league-select" className="sr-only">
            Filter San Diego football scoreboard by league
          </label>
          <select
            id="sd-league-select"
            value={leagueFilter}
            onChange={(e) => onLeagueFilterChange(e.target.value as ScoreSectionFilter)}
            className="text-xs font-semibold text-[#151617] bg-white border border-[#dcdee0] rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#663333]/30 cursor-pointer"
          >
            {SCORE_SECTION_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Filter scoreboard by game status"
            className="grid grid-cols-[auto_1fr_1fr] gap-1"
          >
            {SCORE_STATUS_OPTIONS.map((opt) => {
              const isActive = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onStatusFilterChange(opt.id)}
                  className={`px-1.5 py-1 rounded text-[10px] font-bold tracking-tight transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#663333] ${
                    isActive
                      ? opt.id === 'all'
                        ? 'bg-[#2b2c2d] text-white'
                        : 'bg-[#663333] text-white'
                      : 'bg-white text-[#45484c] border border-[#dcdee0] hover:bg-[#f2f3f5] hover:text-[#151617]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenScores}
            className="text-[11px] font-semibold text-[#663333] hover:underline text-left px-0.5 cursor-pointer whitespace-nowrap leading-none"
          >
            Full Scoreboard
          </button>
        </div>

        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Scroll scoreboard left"
          title={statusFilter === 'all' ? 'Earlier games' : 'Scroll left'}
          className="hidden md:flex items-center justify-center w-8 shrink-0 border-r border-[#e9eaec] text-[#595c60] hover:text-[#151617] hover:bg-[#f4f5f6] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollRef}
          className="relative flex-1 min-w-0 flex items-stretch overflow-x-auto no-scrollbar divide-x divide-[#e9eaec]"
        >
          {isHydrating ? (
            Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={`ticker-skeleton-${idx}`}
                aria-hidden="true"
                className="shrink-0 w-[166px] sm:w-[180px] px-3 py-2.5 flex flex-col justify-between gap-2 animate-pulse"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="h-2.5 w-16 rounded bg-[#e6e8eb]" />
                  <div className="h-2.5 w-8 rounded bg-[#eff0f2]" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-3.5 w-20 rounded bg-[#e6e8eb]" />
                    <div className="h-3.5 w-6 rounded bg-[#e6e8eb]" />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-3.5 w-20 rounded bg-[#e6e8eb]" />
                    <div className="h-3.5 w-6 rounded bg-[#e6e8eb]" />
                  </div>
                </div>
                <div className="h-2.5 w-24 rounded bg-[#eff0f2]" />
              </div>
            ))
          ) : ordered.length === 0 ? (
            <div className="flex items-center justify-center gap-3 px-6 text-xs text-[#595c60] w-full">
              <span>
                {statusFilter === 'upcoming'
                  ? 'No upcoming games in this league filter right now.'
                  : statusFilter === 'final'
                    ? 'No final scores in this league filter right now.'
                    : 'No football games match this league filter right now.'}
              </span>
              {statusFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => onStatusFilterChange('all')}
                  className="font-semibold text-[#663333] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Show All
                </button>
              )}
            </div>
          ) : (
            ordered.map((game) => {
              const isLive = game.status === 'live';
              const leagueShort = getLeagueBadgeLabel(game, true);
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
                <button
                  key={game.id}
                  type="button"
                  onClick={() => onSelectGame(game)}
                  className="shrink-0 w-[166px] sm:w-[180px] px-3 py-2.5 flex flex-col justify-between gap-1.5 text-left hover:bg-[#f7f8f9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#663333]"
                  aria-label={`${game.eventName ? `${game.eventName}: ` : ''}${game.away.name} vs ${game.home.name}, ${game.statusText}`}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px] font-semibold tracking-tight leading-tight">
                    <span
                      className={
                        isLive
                          ? 'text-[#663333]'
                          : game.status === 'final'
                            ? 'text-[#151617] font-bold'
                            : 'text-[#595c60]'
                      }
                    >
                      {isLive
                        ? `LIVE · ${game.statusText.split('·')[0].trim()}`
                        : game.status === 'final'
                          ? game.timeLabel.includes('OT')
                            ? 'FINAL · OT'
                            : 'FINAL'
                          : game.dateLabel}
                    </span>
                    <span className="text-[#767a80] shrink-0">{leagueShort}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs leading-tight">
                      <span className="flex items-center gap-1.5 min-w-0">
                        <TeamLogo
                          teamId={game.away.teamId}
                          code={game.away.code}
                          color={game.away.color}
                          logoUrl={game.away.logoUrl}
                          size="xs"
                        />
                        <span
                          className={`truncate ${awayWon ? 'font-bold text-[#151617]' : game.status === 'final' ? 'text-[#595c60]' : 'font-semibold text-[#151617]'}`}
                        >
                          {game.away.code}
                        </span>
                      </span>
                      <span
                        className={`font-mono-num text-xs shrink-0 whitespace-nowrap ${awayWon ? 'font-bold text-[#151617]' : game.status === 'final' ? 'text-[#595c60]' : 'font-semibold text-[#151617]'}`}
                      >
                        {game.away.score !== null ? game.away.score : game.away.record.split('·')[0].trim()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs leading-tight">
                      <span className="flex items-center gap-1.5 min-w-0">
                        <TeamLogo
                          teamId={game.home.teamId}
                          code={game.home.code}
                          color={game.home.color}
                          logoUrl={game.home.logoUrl}
                          size="xs"
                        />
                        <span
                          className={`truncate ${homeWon ? 'font-bold text-[#151617]' : game.status === 'final' ? 'text-[#595c60]' : 'font-semibold text-[#151617]'}`}
                        >
                          {game.home.code}
                        </span>
                      </span>
                      <span
                        className={`font-mono-num text-xs shrink-0 whitespace-nowrap ${homeWon ? 'font-bold text-[#151617]' : game.status === 'final' ? 'text-[#595c60]' : 'font-semibold text-[#151617]'}`}
                      >
                        {game.home.score !== null ? game.home.score : game.home.record.split('·')[0].trim()}
                      </span>
                    </div>
                  </div>

                  <div className="text-[10.5px] text-[#767a80] truncate leading-tight">
                    {formatTickerFooter(game)}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label="Scroll scoreboard right"
          title={statusFilter === 'all' ? 'Future games' : 'Scroll right'}
          className="hidden md:flex items-center justify-center w-8 shrink-0 border-l border-[#e9eaec] text-[#595c60] hover:text-[#151617] hover:bg-[#f4f5f6] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
