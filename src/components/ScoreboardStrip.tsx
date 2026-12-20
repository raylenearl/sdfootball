import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Game, LeagueId } from '../types';
import { formatScoreboardOrder } from '../utils/sportsLogic';
import { TeamLogo } from './TeamLogo';

interface ScoreboardStripProps {
  games: Game[];
  leagueFilter: LeagueId;
  onLeagueFilterChange: (league: LeagueId) => void;
  onSelectGame: (game: Game) => void;
  onOpenScores: () => void;
}

const LEAGUE_OPTIONS: { value: LeagueId; label: string }[] = [
  { value: 'ALL', label: 'Football in San Diego' },
  { value: 'NCAAF', label: 'NCAA FB & Bowls' },
  { value: 'CIFSDS', label: 'CIF Prep Bowls' },
  { value: 'IFL', label: 'IFL · Strike Force' },
  { value: 'WNFC', label: 'WNFC · Rebellion' },
  { value: 'JUCO', label: '3C2A · San Diego JuCo FB' },
];

export function ScoreboardStrip({
  games,
  leagueFilter,
  onLeagueFilterChange,
  onSelectGame,
  onOpenScores,
}: ScoreboardStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const allOrdered = formatScoreboardOrder(games);
  const liveGames = allOrdered.filter((g) => g.status === 'live');
  const upcomingGames = allOrdered.filter((g) => g.status === 'upcoming');
  const recentFinals = allOrdered.filter((g) => g.status === 'final').slice(0, 20);
  const ordered = [...liveGames, ...upcomingGames, ...recentFinals];

  const scrollBy = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="San Diego Football Scoreboard"
      className="bg-white border-b border-[#dcdee0] relative"
    >
      <div className="max-w-[1440px] mx-auto flex items-stretch min-h-[96px]">
        <div className="shrink-0 flex flex-col justify-center gap-1.5 px-2.5 sm:px-4 py-2.5 border-r border-[#e9eaec] bg-[#fafafa] w-[178px] sm:w-[208px]">
          <label htmlFor="sd-league-select" className="sr-only">
            Filter San Diego football scoreboard by league
          </label>
          <select
            id="sd-league-select"
            value={leagueFilter}
            onChange={(e) => onLeagueFilterChange(e.target.value as LeagueId)}
            className="text-xs font-semibold text-[#151617] bg-white border border-[#dcdee0] rounded px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#663333]/30 cursor-pointer"
          >
            {LEAGUE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenScores}
            className="text-[11px] font-semibold text-[#663333] hover:underline text-left px-0.5 cursor-pointer whitespace-nowrap"
          >
            Full Scoreboard
          </button>
        </div>

        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Scroll scoreboard left"
          className="hidden md:flex items-center justify-center w-8 shrink-0 border-r border-[#e9eaec] text-[#595c60] hover:text-[#151617] hover:bg-[#f4f5f6] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollRef}
          className="flex-1 min-w-0 flex items-stretch overflow-x-auto no-scrollbar divide-x divide-[#e9eaec]"
        >
          {ordered.length === 0 ? (
            <div className="flex items-center justify-center px-6 text-xs text-[#595c60] w-full">
              No San Diego football games match this league filter right now.
            </div>
          ) : (
            ordered.map((game) => {
              const isLive = game.status === 'live';
              const leagueShort = game.league;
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
                        isLive ? 'text-[#663333]' : 'text-[#595c60]'
                      }
                    >
                      {isLive ? `LIVE · ${game.statusText.split('·')[0].trim()}` : game.status === 'final' ? 'FINAL' : game.dateLabel}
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
                          size="xs"
                        />
                        <span
                          className={`truncate ${awayWon ? 'font-bold text-[#151617]' : game.status === 'final' ? 'text-[#595c60]' : 'font-semibold text-[#151617]'}`}
                        >
                          {game.away.code}
                        </span>
                      </span>
                      <span
                        className={`font-mono-num text-xs ${awayWon ? 'font-bold text-[#151617]' : game.status === 'final' ? 'text-[#595c60]' : 'font-semibold text-[#151617]'}`}
                      >
                        {game.away.score !== null ? game.away.score : game.away.record}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs leading-tight">
                      <span className="flex items-center gap-1.5 min-w-0">
                        <TeamLogo
                          teamId={game.home.teamId}
                          code={game.home.code}
                          color={game.home.color}
                          size="xs"
                        />
                        <span
                          className={`truncate ${homeWon ? 'font-bold text-[#151617]' : game.status === 'final' ? 'text-[#595c60]' : 'font-semibold text-[#151617]'}`}
                        >
                          {game.home.code}
                        </span>
                      </span>
                      <span
                        className={`font-mono-num text-xs ${homeWon ? 'font-bold text-[#151617]' : game.status === 'final' ? 'text-[#595c60]' : 'font-semibold text-[#151617]'}`}
                      >
                        {game.home.score !== null ? game.home.score : game.home.record}
                      </span>
                    </div>
                  </div>

                  <div className="text-[10.5px] text-[#767a80] truncate leading-tight">
                    {game.eventName
                      ? `${game.eventName} · ${game.network}`
                      : game.status === 'upcoming'
                        ? `${game.timeLabel} · ${game.network}`
                        : game.venueName}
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
          className="hidden md:flex items-center justify-center w-8 shrink-0 border-l border-[#e9eaec] text-[#595c60] hover:text-[#151617] hover:bg-[#f4f5f6] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
