import { useEffect, useState } from 'react';
import { ArrowLeft, Search, Star } from 'lucide-react';
import type { Article, Game, Team, TeamSubTab } from '../types';
import { getSanDiegoOutcome } from '../utils/sportsLogic';
import { EditorialVisual } from './EditorialVisual';
import { CopyLinkButton } from './CopyLinkButton';
import { TeamLogo } from './TeamLogo';

interface TeamHubViewProps {
  team: Team;
  allGames: Game[];
  allArticles: Article[];
  activeSubTab?: TeamSubTab;
  onSubTabChange?: (subTab: TeamSubTab) => void;
  shareUrl?: string;
  isFollowed: boolean;
  onToggleFollow: () => void;
  onBack: () => void;
  onSelectGame: (game: Game) => void;
  onSelectArticle: (article: Article) => void;
}

const SUB_TABS: { id: TeamSubTab; label: string }[] = [
  { id: 'home', label: 'Overview' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'roster', label: 'Roster' },
  { id: 'stats', label: 'Stats' },
  { id: 'news', label: 'News' },
];

const ROSTER_POS_FILTERS = ['ALL', 'QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'ST'] as const;
type RosterPosFilter = (typeof ROSTER_POS_FILTERS)[number];

function matchesRosterPosition(pos: string, filter: RosterPosFilter): boolean {
  if (filter === 'ALL') return true;
  const p = pos.toUpperCase();
  if (filter === 'DL') return p.includes('DL') || p.includes('DE') || p.includes('DT') || p.includes('EDGE') || p === 'NT' || p === 'NG';
  if (filter === 'DB') return p.includes('DB') || p === 'CB' || p === 'S' || p === 'FS' || p === 'SS';
  if (filter === 'ST') return p === 'K' || p === 'P' || p.includes('K/P') || p.includes('P/K') || p.includes('LS');
  if (filter === 'LB') return p.includes('LB');
  if (filter === 'OL') return p.includes('OL') || p.includes('OT') || p.includes('OG') || p === 'C';
  return p.split(/[\/\s·]+/).includes(filter);
}

export function TeamHubView({
  team,
  allGames,
  allArticles,
  activeSubTab,
  onSubTabChange,
  shareUrl,
  isFollowed,
  onToggleFollow,
  onBack,
  onSelectGame,
  onSelectArticle,
}: TeamHubViewProps) {
  const [internalSubTab, setInternalSubTab] = useState<TeamSubTab>('home');
  const [rosterPos, setRosterPos] = useState<RosterPosFilter>('ALL');
  const [rosterQuery, setRosterQuery] = useState('');
  const subTab = activeSubTab ?? internalSubTab;
  const setSubTab = (next: TeamSubTab) => {
    setInternalSubTab(next);
    onSubTabChange?.(next);
  };

  useEffect(() => {
    setRosterPos('ALL');
    setRosterQuery('');
  }, [team.id]);

  const hasFullRoster = team.roster.some(
    (p) => Boolean(p.height || p.weight || p.classYear || p.highSchool)
  );
  const hasClassYear = team.roster.some((p) => Boolean(p.classYear));
  const yearColumnLabel = team.league === 'IFL' ? 'Exp' : 'Yr';
  const schoolColumnLabel =
    team.league === 'IFL'
      ? 'Hometown'
      : team.league === 'JUCO'
        ? 'Hometown / High School'
        : 'Hometown / School';
  const rosterHeading = hasFullRoster
    ? `${team.name} ${team.league === 'JUCO' ? '2026–27' : '2026'} Official Roster`
    : `${team.name} Key Roster`;
  const normalizedQuery = rosterQuery.trim().toLowerCase();
  const filteredRoster = team.roster.filter((p) => {
    if (!matchesRosterPosition(p.position, rosterPos)) return false;
    if (!normalizedQuery) return true;
    return (
      p.name.toLowerCase().includes(normalizedQuery) ||
      p.number.toLowerCase().includes(normalizedQuery) ||
      p.position.toLowerCase().includes(normalizedQuery) ||
      p.hometown.toLowerCase().includes(normalizedQuery) ||
      (p.highSchool ?? '').toLowerCase().includes(normalizedQuery)
    );
  });

  const teamGamesDesc = allGames
    .filter(
      (g) =>
        g.sanDiegoTeamId === team.id ||
        g.home.teamId === team.id ||
        g.away.teamId === team.id
    )
    .sort((a, b) => b.isoDate.localeCompare(a.isoDate));

  const teamGamesChronological = [...teamGamesDesc].sort((a, b) =>
    a.isoDate.localeCompare(b.isoDate)
  );
  const completedCount = teamGamesDesc.filter((g) => g.status === 'final').length;
  const upcomingCount = teamGamesDesc.filter((g) => g.status === 'upcoming').length;
  const overviewGames = teamGamesDesc.slice(0, 6);
  const teamArticles = allArticles.filter((a) => a.teamId === team.id);

  return (
    <div className="space-y-4">
      <div className="espn-card overflow-hidden">
        <div
          className="px-5 sm:px-7 py-6 text-white"
          style={{
            background: `linear-gradient(125deg, ${team.primaryColor} 0%, #16171a 100%)`,
          }}
        >
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to San Diego Football Network
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <TeamLogo
                teamId={team.id}
                code={team.monogram}
                color={team.primaryColor}
                size="xl"
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white/80">
                  {team.leagueLabel} · {team.venueName}
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold leading-none tracking-tight text-white mt-1">
                  {team.name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/90 tabular-nums">
                  <span className="font-mono-num font-semibold">{team.record}</span>
                  <span aria-hidden="true">·</span>
                  <span>{team.standing}</span>
                  <span aria-hidden="true">·</span>
                  <span>{team.coachTitle}: {team.headCoach}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {shareUrl && <CopyLinkButton url={shareUrl} label="Copy Link" variant="dark" />}
              <button
                type="button"
                onClick={onToggleFollow}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isFollowed
                    ? 'bg-white text-[#663333] hover:bg-white/90'
                    : 'bg-[#663333] text-white hover:bg-[#4f2525]'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${isFollowed ? 'fill-current' : ''}`} />
                {isFollowed ? 'Following' : 'Follow Team'}
              </button>
            </div>
          </div>
        </div>

        <div
          className="px-4 sm:px-6 bg-white border-t border-[#e9eaec] flex items-center gap-1 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label={`${team.name} sections`}
        >
          {SUB_TABS.map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`relative px-4 py-3 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-[#151617]' : 'text-[#595c60] hover:text-[#151617]'
                }`}
              >
                {tab.id === 'schedule'
                  ? `2026 Results (${teamGamesChronological.length})`
                  : tab.label}
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[3px]"
                    style={{ backgroundColor: '#663333' }}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'home' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {team.teamStats.slice(0, 4).map((stat) => (
              <div key={stat.label} className="espn-card p-4">
                <div className="text-[11px] text-[#767a80]">{stat.label}</div>
                <div className="mt-1 font-display text-3xl font-bold text-[#151617] tabular-nums leading-none">
                  {stat.value}
                </div>
                <div className="mt-1 text-[11px] font-medium text-[#595c60]">{stat.rank}</div>
              </div>
            ))}
          </div>

          <div className="espn-card p-5">
            <h2 className="text-lg font-bold text-[#151617] font-body">Season Outlook</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#45484c] max-w-3xl">{team.summary}</p>
          </div>

          {teamArticles.length > 0 && (
            <div className="espn-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#e9eaec] flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#151617] font-body">Latest Coverage</h2>
                <button
                  type="button"
                  onClick={() => setSubTab('news')}
                  className="text-xs font-semibold text-[#663333] hover:underline cursor-pointer"
                >
                  All News
                </button>
              </div>
              <div className="divide-y divide-[#e9eaec]">
                {teamArticles.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="w-full p-4 flex flex-col sm:flex-row gap-4 text-left hover:bg-[#fafafa] transition-colors cursor-pointer group"
                  >
                    <div className="w-full sm:w-[180px] shrink-0 rounded-md overflow-hidden">
                      <EditorialVisual article={article} team={team} aspectClass="aspect-[16/10]" compact />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] font-semibold text-[#663333]">{article.kicker}</div>
                      <h3 className="text-xl font-bold text-[#151617] group-hover:text-[#663333] leading-tight mt-1">
                        {article.title}
                      </h3>
                      <p className="text-xs text-[#595c60] mt-1.5 leading-relaxed">{article.deck}</p>
                      <div className="text-[11px] text-[#767a80] mt-2">
                        {article.publishedAgo} · {article.readTime}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {overviewGames.length > 0 && (
            <div className="espn-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#e9eaec] flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#151617] font-body">
                  Recent &amp; Upcoming 2026 Games
                </h2>
                <button
                  type="button"
                  onClick={() => setSubTab('schedule')}
                  className="text-xs font-semibold text-[#663333] hover:underline cursor-pointer"
                >
                  All {teamGamesChronological.length} 2026 Results
                </button>
              </div>
              <div className="divide-y divide-[#e9eaec]">
                {overviewGames.map((game) => {
                  const outcome = getSanDiegoOutcome(game, team.id);
                  const opponent =
                    game.home.teamId === team.id ? game.away : game.home;
                  const isHomeGame = game.home.teamId === team.id;
                  return (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => onSelectGame(game)}
                      className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[#fafafa] cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <TeamLogo
                          teamId={opponent.teamId}
                          code={opponent.code}
                          color={opponent.color}
                          logoUrl={opponent.logoUrl}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#595c60]">
                            {game.dateLabel} · {game.eventName ?? (game.status === 'upcoming' ? game.timeLabel : game.statusText)}
                          </div>
                          <div className="text-sm font-semibold text-[#151617] mt-0.5 truncate">
                            {isHomeGame ? 'vs.' : '@'} {opponent.name}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono-num shrink-0">
                        {game.away.score !== null && game.home.score !== null ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#151617]">
                            {outcome && (
                              <span
                                className={
                                  outcome === 'W'
                                    ? 'text-[#15803d] font-bold'
                                    : 'text-[#663333] font-bold'
                                }
                              >
                                {outcome}
                              </span>
                            )}
                            <span>
                              {isHomeGame
                                ? `${game.home.score}-${game.away.score}`
                                : `${game.away.score}-${game.home.score}`}
                            </span>
                          </span>
                        ) : (
                          <span className="text-[#595c60]">{game.network}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'schedule' && (
        <div className="espn-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#e9eaec] flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#151617] font-body">
              {team.name} 2026 Schedule &amp; Results
            </h2>
            <div className="text-xs font-semibold text-[#595c60] tabular-nums">
              {team.record} · {completedCount} Final{completedCount === 1 ? '' : 's'}
              {upcomingCount > 0 ? ` · ${upcomingCount} Upcoming` : ''}
            </div>
          </div>
          {teamGamesChronological.length === 0 ? (
            <div className="p-8 text-sm text-[#595c60]">No scheduled fixtures posted yet for this window.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#fafafa] border-b border-[#e9eaec] text-[11px] text-[#595c60]">
                  <tr>
                    <th className="text-left px-5 py-2.5 font-semibold">Date</th>
                    <th className="text-left px-4 py-2.5 font-semibold">Opponent</th>
                    <th className="text-left px-4 py-2.5 font-semibold">Venue</th>
                    <th className="text-right px-4 py-2.5 font-semibold">Result / Time</th>
                    <th className="text-right px-5 py-2.5 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9eaec]">
                  {teamGamesChronological.map((game) => {
                    const outcome = getSanDiegoOutcome(game, team.id);
                    const isHomeGame = game.home.teamId === team.id;
                    const opponent = isHomeGame ? game.away : game.home;
                    const sdScore = isHomeGame ? game.home.score : game.away.score;
                    const oppScore = isHomeGame ? game.away.score : game.home.score;
                    return (
                      <tr key={game.id} className="hover:bg-[#fafafa]">
                        <td className="px-5 py-3 text-xs font-medium text-[#151617] whitespace-nowrap">
                          {game.dateLabel}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <TeamLogo
                              teamId={opponent.teamId}
                              code={opponent.code}
                              color={opponent.color}
                              logoUrl={opponent.logoUrl}
                              size="xs"
                            />
                            <div className="min-w-0">
                              {game.eventName && (
                                <div className="text-[10.5px] font-bold text-[#663333] leading-tight">
                                  {game.eventName}
                                </div>
                              )}
                              <div className="font-semibold text-[#151617] text-[13px]">
                                <span className="text-[#767a80] font-medium mr-1">
                                  {isHomeGame ? 'vs' : '@'}
                                </span>
                                {opponent.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#595c60] whitespace-nowrap">
                          {game.venueName}
                        </td>
                        <td className="px-4 py-3 text-right font-mono-num text-xs font-semibold text-[#151617] whitespace-nowrap">
                          {sdScore !== null && oppScore !== null ? (
                            <span className="inline-flex items-center gap-1.5">
                              {outcome && (
                                <span
                                  className={
                                    outcome === 'W'
                                      ? 'text-[#15803d] font-bold'
                                      : 'text-[#663333] font-bold'
                                  }
                                >
                                  {outcome}
                                </span>
                              )}
                              <span>
                                {sdScore}-{oppScore}
                              </span>
                              {game.timeLabel.includes('OT') && (
                                <span className="text-[10px] text-[#767a80] font-sans">
                                  {game.timeLabel.replace('Final · ', '')}
                                </span>
                              )}
                              {game.timeLabel.includes('Forf.') && (
                                <span className="text-[10px] text-[#767a80] font-sans">
                                  Forf.
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="text-[#595c60]">
                              {game.timeLabel} · {game.network}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onSelectGame(game)}
                            className="text-xs font-semibold text-[#663333] hover:underline cursor-pointer"
                          >
                            {game.status === 'upcoming' ? 'Preview' : 'Box Score'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {subTab === 'roster' && (
        <div className="espn-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#e9eaec] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#151617] font-body">
                  {rosterHeading}
                </h2>
                {hasFullRoster && (
                  <p className="text-xs text-[#595c60] mt-0.5 tabular-nums">
                    Showing {filteredRoster.length} of {team.roster.length} players
                  </p>
                )}
              </div>
              {hasFullRoster && (
                <div className="relative w-full sm:w-64">
                  <Search
                    className="w-3.5 h-3.5 text-[#767a80] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={rosterQuery}
                    onChange={(e) => setRosterQuery(e.target.value)}
                    placeholder="Filter name, #, or school..."
                    aria-label={`Filter ${team.name} roster`}
                    className="w-full pl-8 pr-3 py-1.5 rounded-md border border-[#dcdee0] bg-[#f8f9fa] text-xs text-[#151617] placeholder:text-[#767a80] focus:outline-none focus:ring-2 focus:ring-[#663333]/25 focus:border-[#663333]"
                  />
                </div>
              )}
            </div>
            {hasFullRoster && (
              <div
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
                role="group"
                aria-label="Filter roster by position"
              >
                {ROSTER_POS_FILTERS.map((pos) => {
                  const active = rosterPos === pos;
                  return (
                    <button
                      key={pos}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRosterPos(pos)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#663333] text-white'
                          : 'bg-[#f1f2f4] text-[#45484c] hover:bg-[#e4e6e8]'
                      }`}
                    >
                      {pos === 'ALL' ? 'All' : pos}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div className="overflow-x-auto">
            {hasFullRoster ? (
              <table className="w-full text-sm">
                <thead className="bg-[#fafafa] border-b border-[#e9eaec] text-[11px] text-[#595c60]">
                  <tr>
                    <th className="text-left px-5 py-2.5 font-semibold w-16">#</th>
                    <th className="text-left px-4 py-2.5 font-semibold">Player</th>
                    <th className="text-left px-3 py-2.5 font-semibold w-16">Pos</th>
                    {hasClassYear && (
                      <th className="text-left px-3 py-2.5 font-semibold w-16">{yearColumnLabel}</th>
                    )}
                    <th className="text-right px-3 py-2.5 font-semibold w-20">Ht</th>
                    <th className="text-right px-3 py-2.5 font-semibold w-20">Wt</th>
                    <th className="text-left px-5 py-2.5 font-semibold">{schoolColumnLabel}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9eaec]">
                  {filteredRoster.length === 0 ? (
                    <tr>
                      <td colSpan={hasClassYear ? 7 : 6} className="px-5 py-8 text-center text-xs text-[#595c60]">
                        No players match this position or search filter.
                      </td>
                    </tr>
                  ) : (
                    filteredRoster.map((player, idx) => {
                      const hometownDiffers =
                        player.hometown && player.hometown !== player.highSchool;
                      return (
                        <tr
                          key={`${player.number}-${player.name}-${idx}`}
                          className="hover:bg-[#fafafa]"
                        >
                          <td className="px-5 py-2.5 font-mono-num text-xs font-semibold text-[#663333] tabular-nums whitespace-nowrap">
                            {player.number}
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-[#151617] whitespace-nowrap">
                            {player.name}
                          </td>
                          <td className="px-3 py-2.5 text-xs font-semibold text-[#45484c] whitespace-nowrap">
                            {player.position}
                          </td>
                          {hasClassYear && (
                            <td className="px-3 py-2.5 text-xs text-[#595c60] whitespace-nowrap">
                              {player.classYear ?? '—'}
                            </td>
                          )}
                          <td className="px-3 py-2.5 text-right font-mono-num text-xs text-[#151617] tabular-nums whitespace-nowrap">
                            {player.height ?? '—'}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono-num text-xs text-[#151617] tabular-nums whitespace-nowrap">
                            {player.weight ? `${player.weight}` : '—'}
                          </td>
                          <td className="px-5 py-2.5 text-xs text-[#595c60]">
                            {hometownDiffers && player.highSchool ? (
                              <>
                                <span className="text-[#151617] font-medium">{player.hometown}</span>
                                <span className="text-[#767a80]"> · {player.highSchool}</span>
                              </>
                            ) : (
                              <span>{player.highSchool || player.hometown || '—'}</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-[#fafafa] border-b border-[#e9eaec] text-[11px] text-[#595c60]">
                  <tr>
                    <th className="text-left px-5 py-2.5 font-semibold">#</th>
                    <th className="text-left px-4 py-2.5 font-semibold">Player</th>
                    <th className="text-left px-4 py-2.5 font-semibold">Pos</th>
                    <th className="text-right px-4 py-2.5 font-semibold">Primary Stat</th>
                    <th className="text-right px-4 py-2.5 font-semibold">Secondary</th>
                    <th className="text-left px-5 py-2.5 font-semibold">Hometown</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9eaec]">
                  {team.roster.map((player, idx) => (
                    <tr key={`${player.number}-${player.name}-${idx}`} className="hover:bg-[#fafafa]">
                      <td className="px-5 py-3 font-mono-num text-xs text-[#767a80]">{player.number}</td>
                      <td className="px-4 py-3 font-semibold text-[#151617]">{player.name}</td>
                      <td className="px-4 py-3 text-xs text-[#595c60]">{player.position}</td>
                      <td className="px-4 py-3 text-right font-mono-num text-xs font-semibold text-[#151617] whitespace-nowrap">
                        {player.keyStatValue} {player.keyStatLabel}
                      </td>
                      <td className="px-4 py-3 text-right font-mono-num text-xs text-[#595c60] whitespace-nowrap">
                        {player.secondaryStatValue} {player.secondaryStatLabel}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#595c60]">{player.hometown}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {subTab === 'stats' && (
        <div className="espn-card p-5">
          <h2 className="text-base font-bold text-[#151617] font-body mb-4">
            {team.seasonLabel} Team Metrics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {team.teamStats.map((stat) => (
              <div
                key={stat.label}
                className="p-4 border border-[#e9eaec] rounded-lg bg-[#fafafa]"
              >
                <div className="text-xs text-[#595c60]">{stat.label}</div>
                <div className="mt-1 font-display text-3xl font-bold text-[#151617] tabular-nums">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs font-medium text-[#767a80]">{stat.rank}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'news' && (
        <div className="espn-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#e9eaec]">
            <h2 className="text-base font-bold text-[#151617] font-body">{team.name} News Archive</h2>
          </div>
          {teamArticles.length === 0 ? (
            <div className="p-8 text-sm text-[#595c60]">No stories filed yet for this team.</div>
          ) : (
            <div className="divide-y divide-[#e9eaec]">
              {teamArticles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  className="w-full p-5 text-left hover:bg-[#fafafa] cursor-pointer block group"
                >
                  <div className="text-xs font-semibold text-[#663333]">{article.kicker}</div>
                  <h3 className="text-2xl font-bold text-[#151617] group-hover:text-[#663333] mt-1 leading-tight">
                    {article.title}
                  </h3>
                  <p className="text-sm text-[#595c60] mt-1.5 leading-relaxed">{article.deck}</p>
                  <div className="text-xs text-[#767a80] mt-2">
                    {article.publishedAgo} · {article.readTime}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
