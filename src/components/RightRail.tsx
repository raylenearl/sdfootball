import { useState } from 'react';
import type { Article, Game, StandingsGroup, TeamId } from '../types';
import {
  filterUpcomingBowlGames,
  formatLeagueDisplayLabel,
  getStandingsHighlights,
  orderArticlesByDate,
} from '../utils/sportsLogic';
import { NewsletterSignupCard } from './NewsletterSignupCard';

interface RightRailProps {
  articles: Article[];
  standings: StandingsGroup[];
  upcomingGames: Game[];
  upcomingBowlGames: Game[];
  onSelectArticle: (article: Article) => void;
  onSelectGame: (game: Game) => void;
  onSelectTeam: (teamId: TeamId) => void;
  onOpenStandings: () => void;
  onOpenSchedule: () => void;
}

export function RightRail({
  articles,
  standings,
  upcomingGames,
  upcomingBowlGames,
  onSelectArticle,
  onSelectGame,
  onSelectTeam,
  onOpenStandings,
  onOpenSchedule,
}: RightRailProps) {
  const [miniTab, setMiniTab] = useState<'pro' | 'college' | 'juco'>('pro');
  const [showAllBowls, setShowAllBowls] = useState(false);

  const topHeadlines = orderArticlesByDate(articles).slice(0, 7);
  const visibleStandings = standings.filter((s) => s.miniGroup === miniTab);
  const bowlGames = filterUpcomingBowlGames(upcomingGames).filter((g) => g.isSanDiegoEvent);
  const visibleBowlWatch = showAllBowls ? upcomingBowlGames : upcomingBowlGames.slice(0, 6);

  return (
    <aside className="space-y-4 w-full xl:w-[308px] shrink-0">
      <div className="espn-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e9eaec] flex items-center justify-between">
          <h2 className="text-[14px] font-bold tracking-tight text-[#151617] font-body">
            Top Headlines
          </h2>
          <span className="text-[11px] text-[#767a80]">San Diego Football</span>
        </div>
        <ul className="divide-y divide-[#e9eaec]">
          {topHeadlines.map((article) => (
            <li key={article.id}>
              <button
                type="button"
                onClick={() => onSelectArticle(article)}
                className="w-full px-4 py-3 text-left hover:bg-[#f7f8f9] transition-colors cursor-pointer group"
              >
                <div className="text-[12.5px] font-medium leading-snug text-[#151617] group-hover:text-[#663333] transition-colors">
                  {article.title}
                </div>
                <div className="mt-1 text-[11px] text-[#767a80]">
                  {formatLeagueDisplayLabel(article.league)} · {article.publishedAgo}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <NewsletterSignupCard variant="rail" source="right_rail" />

      {bowlGames.length > 0 && (
        <div className="espn-card overflow-hidden">
          <div className="px-4 py-3 border-b border-[#e9eaec] flex items-center justify-between">
            <h2 className="text-[14px] font-bold tracking-tight text-[#151617] font-body">
              San Diego Bowl Week
            </h2>
            <span className="text-[11px] font-semibold text-[#663333]">Snapdragon Stadium</span>
          </div>
          <ul className="divide-y divide-[#e9eaec]">
            {bowlGames.map((game) => (
              <li key={game.id}>
                <button
                  type="button"
                  onClick={() => onSelectGame(game)}
                  className="w-full px-4 py-3 text-left hover:bg-[#f7f8f9] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#663333] truncate">
                      {game.eventName ?? game.statusText}
                    </span>
                    <span className="text-[#595c60] shrink-0">{game.network}</span>
                  </div>
                  <div className="mt-1 text-[13px] font-semibold text-[#151617] group-hover:text-[#663333] transition-colors">
                    {game.away.name} vs. {game.home.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#767a80] tabular-nums">
                    {game.dateLabel} · {game.timeLabel}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="espn-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e9eaec] flex items-center justify-between">
          <h2 className="text-[14px] font-bold tracking-tight text-[#151617] font-body">
            National Bowl Watch
          </h2>
          <button
            type="button"
            onClick={onOpenSchedule}
            className="text-[11px] font-semibold text-[#663333] hover:underline cursor-pointer whitespace-nowrap"
          >
            Schedule
          </button>
        </div>

        {visibleBowlWatch.length === 0 ? (
          <div className="px-4 py-4 text-xs text-[#767a80]">
            No upcoming bowl games scheduled.
          </div>
        ) : (
          <>
            <ul className="divide-y divide-[#e9eaec]">
              {visibleBowlWatch.map((game) => (
                <li key={game.id}>
                  <button
                    type="button"
                    onClick={() => onSelectGame(game)}
                    className="w-full px-4 py-3 text-left hover:bg-[#f7f8f9] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-[#663333] truncate">
                        {game.eventName ?? game.statusText}
                      </span>
                      <span className="text-[#595c60] shrink-0">{game.network}</span>
                    </div>
                    <div className="mt-1 text-[13px] font-semibold text-[#151617] group-hover:text-[#663333] transition-colors">
                      {game.away.name} vs. {game.home.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#767a80] tabular-nums truncate">
                      {game.dateLabel} · {game.timeLabel}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
            {upcomingBowlGames.length > 6 && (
              <div className="border-t border-[#e9eaec] bg-[#fafafa]">
                <button
                  type="button"
                  aria-expanded={showAllBowls}
                  onClick={() => setShowAllBowls((prev) => !prev)}
                  className="w-full px-4 py-2.5 text-center text-xs font-semibold text-[#663333] hover:bg-[#f2f3f5] transition-colors cursor-pointer"
                >
                  {showAllBowls
                    ? 'Show fewer bowl games'
                    : `Show all ${upcomingBowlGames.length} bowl games`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="espn-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e9eaec] flex items-center justify-between">
          <h2 className="text-[14px] font-bold tracking-tight text-[#151617] font-body">
            San Diego Standings
          </h2>
          <button
            type="button"
            onClick={onOpenStandings}
            className="text-[11px] font-semibold text-[#663333] hover:underline cursor-pointer whitespace-nowrap"
          >
            Full Tables
          </button>
        </div>

        <div className="flex border-b border-[#e9eaec] bg-[#fafafa]" role="tablist" aria-label="Standings snapshot category">
          {([
            { id: 'pro', label: 'Pro' },
            { id: 'college', label: 'College' },
            { id: 'juco', label: 'JuCo' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={miniTab === tab.id}
              onClick={() => setMiniTab(tab.id)}
              className={`flex-1 py-2 text-xs font-semibold transition-colors cursor-pointer border-b-2 ${
                miniTab === tab.id
                  ? 'border-[#663333] text-[#151617] bg-white'
                  : 'border-transparent text-[#595c60] hover:text-[#151617]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[#e9eaec]">
          {visibleStandings.map((group) => {
            const sdRows = getStandingsHighlights(group);
            if (sdRows.length === 0) return null;
            return (
              <div key={group.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-semibold text-[#595c60] truncate">
                    {group.title}
                  </span>
                  {sdRows.length === 1 && (
                    <span className="text-[11px] font-mono-num text-[#767a80] shrink-0">
                      #{sdRows[0].rank}
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  {sdRows.map((sdRow) => {
                    const summary = (() => {
                      const m = sdRow.metrics;
                      if (m.pts !== undefined && m.rec !== undefined) return `${m.rec} (${m.pts} pts)`;
                      if (m.d !== undefined && m.pts !== undefined) return `${m.w}-${m.l}-${m.d} (${m.pts} pts)`;
                      if (m.pct !== undefined) return `${m.w}-${m.l} (${m.pct})`;
                      if (m.conf !== undefined && m.ovr !== undefined) return `${m.ovr} (${m.conf})`;
                      return `${m.w}-${m.l}`;
                    })();
                    return (
                      <button
                        key={`${group.id}-${sdRow.code}`}
                        type="button"
                        onClick={() => sdRow.teamId && onSelectTeam(sdRow.teamId)}
                        className="w-full flex items-center justify-between gap-2 text-left hover:text-[#663333] transition-colors cursor-pointer group"
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          {sdRows.length > 1 && (
                            <span className="text-[11px] font-mono-num text-[#767a80] w-5 shrink-0">
                              #{sdRow.rank}
                            </span>
                          )}
                          <span className="text-[13px] font-bold text-[#151617] group-hover:text-[#663333] truncate">
                            {sdRow.teamName}
                          </span>
                        </span>
                        <span className="font-mono-num text-[11.5px] font-semibold text-[#151617] shrink-0">
                          {summary}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
