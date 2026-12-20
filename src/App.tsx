import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_FOLLOWED_TEAM_IDS,
  SD_ARTICLES,
  SD_GAMES,
  SD_STANDINGS,
  SD_TEAMS,
  SD_VENUES,
} from './data/sdSportsData';
import type {
  Article,
  Game,
  LeagueId,
  NavTab,
  SportCategory,
  TeamId,
} from './types';
import {
  filterArticles,
  filterGames,
  getRelatedArticles,
  safeReadStorage,
  safeWriteStorage,
  toggleIdInList,
} from './utils/sportsLogic';
import { ArticleModal } from './components/ArticleModal';
import { GamecastModal } from './components/GamecastModal';
import { HomeFeed } from './components/HomeFeed';
import { LeftRail } from './components/LeftRail';
import { MyTeamsModal } from './components/MyTeamsModal';
import { RightRail } from './components/RightRail';
import { ScheduleView } from './components/ScheduleView';
import { ScoreboardStrip } from './components/ScoreboardStrip';
import { ScoresView } from './components/ScoresView';
import { SearchModal } from './components/SearchModal';
import { SDFN_ARCHIVES_URL, SDFN_SOCIALS, SocialIcon } from './components/SocialLinks';
import { StandingsView } from './components/StandingsView';
import { TeamHubView } from './components/TeamHubView';
import { TeamsView } from './components/TeamsView';
import { TopNav } from './components/TopNav';

const FOLLOWED_STORAGE_KEY = 'sdfn-followed-teams-v2';
const SAVED_STORAGE_KEY = 'sdfn-saved-articles-v1';

const VALID_TEAM_IDS = new Set<TeamId>(SD_TEAMS.map((t) => t.id));
const VALID_ARTICLE_IDS = new Set<string>(SD_ARTICLES.map((a) => a.id));

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedTeamId, setSelectedTeamId] = useState<TeamId | null>(null);
  const [homeCategory, setHomeCategory] = useState<SportCategory>('all');
  const [scoreboardLeague, setScoreboardLeague] = useState<LeagueId>('ALL');
  const [scheduleVenue, setScheduleVenue] = useState<string>('ALL');

  const [followedIds, setFollowedIds] = useState<TeamId[]>(() => {
    const stored = safeReadStorage<TeamId[]>(
      FOLLOWED_STORAGE_KEY,
      DEFAULT_FOLLOWED_TEAM_IDS
    );
    return stored.filter((id) => VALID_TEAM_IDS.has(id));
  });
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    safeReadStorage<string[]>(SAVED_STORAGE_KEY, []).filter((id) =>
      VALID_ARTICLE_IDS.has(id)
    )
  );

  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [myTeamsOpen, setMyTeamsOpen] = useState(false);

  useEffect(() => {
    safeWriteStorage(FOLLOWED_STORAGE_KEY, followedIds);
  }, [followedIds]);

  useEffect(() => {
    safeWriteStorage(SAVED_STORAGE_KEY, savedIds);
  }, [savedIds]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scoreboardGames = useMemo(
    () => filterGames(SD_GAMES, { league: scoreboardLeague }),
    [scoreboardLeague]
  );

  const homeArticles = useMemo(
    () => filterArticles(SD_ARTICLES, { category: homeCategory }),
    [homeCategory]
  );

  const liveGames = useMemo(
    () => SD_GAMES.filter((g) => g.status === 'live'),
    []
  );

  const upcomingGames = useMemo(
    () =>
      SD_GAMES.filter((g) => g.status === 'upcoming').sort((a, b) =>
        a.isoDate.localeCompare(b.isoDate)
      ),
    []
  );

  const selectedTeam = selectedTeamId
    ? SD_TEAMS.find((t) => t.id === selectedTeamId) ?? null
    : null;

  const handleToggleFollow = (teamId: TeamId) => {
    setFollowedIds((prev) => toggleIdInList(prev, teamId) as TeamId[]);
  };

  const handleToggleSave = (articleId: string) => {
    setSavedIds((prev) => toggleIdInList(prev, articleId));
  };

  const handleSelectNavTab = (tab: NavTab) => {
    setSelectedTeamId(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTeam = (teamId: TeamId) => {
    setSelectedTeamId(teamId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectVenue = (venueName: string) => {
    setSelectedTeamId(null);
    setScheduleVenue(venueName);
    setActiveTab('schedule');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const relatedArticles = useMemo(
    () => (activeArticle ? getRelatedArticles(SD_ARTICLES, activeArticle, 3) : []),
    [activeArticle]
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#edeef0] text-[#151617]">
      <ScoreboardStrip
        games={scoreboardGames}
        leagueFilter={scoreboardLeague}
        onLeagueFilterChange={setScoreboardLeague}
        onSelectGame={setActiveGame}
        onOpenScores={() => handleSelectNavTab('scores')}
      />

      <TopNav
        activeTab={selectedTeam ? 'teams' : activeTab}
        onSelectTab={handleSelectNavTab}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 py-4 sm:py-5 overflow-x-clip">
        {selectedTeam ? (
          <div className="flex flex-col lg:flex-row gap-5 items-start">
            <div className="hidden lg:block">
              <LeftRail
                teams={SD_TEAMS}
                venues={SD_VENUES}
                followedIds={followedIds}
                savedCount={savedIds.length}
                selectedTeamId={selectedTeamId}
                onSelectTeam={handleSelectTeam}
                onToggleFollow={handleToggleFollow}
                onOpenMyTeams={() => setMyTeamsOpen(true)}
                onSelectVenue={handleSelectVenue}
              />
            </div>
            <div className="flex-1 min-w-0 w-full">
              <TeamHubView
                team={selectedTeam}
                allGames={SD_GAMES}
                allArticles={SD_ARTICLES}
                isFollowed={followedIds.includes(selectedTeam.id)}
                onToggleFollow={() => handleToggleFollow(selectedTeam.id)}
                onBack={() => setSelectedTeamId(null)}
                onSelectGame={setActiveGame}
                onSelectArticle={setActiveArticle}
              />
            </div>
          </div>
        ) : activeTab === 'home' ? (
          <div className="flex flex-col lg:flex-row gap-5 items-start">
            <div className="hidden lg:block">
              <LeftRail
                teams={SD_TEAMS}
                venues={SD_VENUES}
                followedIds={followedIds}
                savedCount={savedIds.length}
                selectedTeamId={selectedTeamId}
                onSelectTeam={handleSelectTeam}
                onToggleFollow={handleToggleFollow}
                onOpenMyTeams={() => setMyTeamsOpen(true)}
                onSelectVenue={handleSelectVenue}
              />
            </div>

            <HomeFeed
              articles={homeArticles}
              teams={SD_TEAMS}
              liveGames={liveGames}
              upcomingGames={upcomingGames}
              category={homeCategory}
              savedIds={savedIds}
              onCategoryChange={setHomeCategory}
              onSelectArticle={setActiveArticle}
              onToggleSave={handleToggleSave}
              onSelectTeam={handleSelectTeam}
              onSelectGame={setActiveGame}
            />

            <RightRail
              articles={SD_ARTICLES}
              standings={SD_STANDINGS}
              upcomingGames={upcomingGames}
              onSelectArticle={setActiveArticle}
              onSelectGame={setActiveGame}
              onSelectTeam={handleSelectTeam}
              onOpenStandings={() => handleSelectNavTab('standings')}
              onOpenSchedule={() => handleSelectNavTab('schedule')}
            />
          </div>
        ) : activeTab === 'scores' ? (
          <ScoresView
            games={SD_GAMES}
            teams={SD_TEAMS}
            onSelectGame={setActiveGame}
            onSelectTeam={handleSelectTeam}
          />
        ) : activeTab === 'teams' ? (
          <TeamsView
            teams={SD_TEAMS}
            followedIds={followedIds}
            onSelectTeam={handleSelectTeam}
            onToggleFollow={handleToggleFollow}
          />
        ) : activeTab === 'standings' ? (
          <StandingsView
            standings={SD_STANDINGS}
            onSelectTeam={handleSelectTeam}
          />
        ) : (
          <ScheduleView
            games={SD_GAMES}
            teams={SD_TEAMS}
            venues={SD_VENUES}
            initialVenueFilter={scheduleVenue}
            onSelectGame={setActiveGame}
            onSelectTeam={handleSelectTeam}
          />
        )}
      </main>

      <footer className="bg-[#2b2c2d] text-[#c9cccf] border-t border-black/20 mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="espn-wordmark text-2xl leading-none text-white flex items-center gap-1.5">
              <span className="bg-[#663333] text-white px-2 py-0.5 rounded-[3px]">SAN DIEGO</span>
              <span className="text-white">FOOTBALL NETWORK</span>
            </div>
            <p className="mt-2.5 text-xs text-[#a6abb1] max-w-md">
              Dedicated exclusively to San Diego County football — covering SDSU and USD college football, San Diego Bowl Week at Snapdragon Stadium, IFL indoor football, WNFC women’s tackle football, and 3C2A community college gridiron programs.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3.5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
              <button
                type="button"
                onClick={() => handleSelectNavTab('home')}
                className="hover:text-white cursor-pointer"
              >
                Front Page
              </button>
              <button
                type="button"
                onClick={() => handleSelectNavTab('scores')}
                className="hover:text-white cursor-pointer"
              >
                Scores
              </button>
              <button
                type="button"
                onClick={() => handleSelectNavTab('teams')}
                className="hover:text-white cursor-pointer"
              >
                Teams
              </button>
              <button
                type="button"
                onClick={() => handleSelectNavTab('standings')}
                className="hover:text-white cursor-pointer"
              >
                Standings
              </button>
              <button
                type="button"
                onClick={() => handleSelectNavTab('schedule')}
                className="hover:text-white cursor-pointer"
              >
                Schedule
              </button>
              <button
                type="button"
                onClick={() => setMyTeamsOpen(true)}
                className="hover:text-white cursor-pointer"
              >
                My Football Teams
              </button>
              <a
                href={SDFN_ARCHIVES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white inline-flex items-center gap-1"
              >
                <span>Archives</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SDFN_SOCIALS.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-[#663333] text-[#d6d9dc] hover:text-white text-[11.5px] font-medium transition-colors"
                >
                  <SocialIcon id={social.id} className="w-3.5 h-3.5 shrink-0" />
                  <span>{social.handle}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8e939a]">
            <span>© 2026 San Diego Football Network</span>
            <span>All {SD_TEAMS.length} San Diego Football Teams · Verified Dec 19, 2026</span>
          </div>
        </div>
      </footer>

      {activeGame && (
        <GamecastModal
          game={activeGame}
          onClose={() => setActiveGame(null)}
          onSelectTeam={handleSelectTeam}
        />
      )}

      {activeArticle && (
        <ArticleModal
          article={activeArticle}
          team={activeArticle.teamId ? SD_TEAMS.find((t) => t.id === activeArticle.teamId) : undefined}
          related={relatedArticles}
          teams={SD_TEAMS}
          isSaved={savedIds.includes(activeArticle.id)}
          onToggleSave={handleToggleSave}
          onSelectArticle={setActiveArticle}
          onSelectTeam={handleSelectTeam}
          onClose={() => setActiveArticle(null)}
        />
      )}

      {searchOpen && (
        <SearchModal
          teams={SD_TEAMS}
          articles={SD_ARTICLES}
          games={SD_GAMES}
          venues={SD_VENUES}
          onSelectTeam={handleSelectTeam}
          onSelectArticle={setActiveArticle}
          onSelectGame={setActiveGame}
          onSelectVenue={handleSelectVenue}
          onClose={() => setSearchOpen(false)}
        />
      )}

      {myTeamsOpen && (
        <MyTeamsModal
          teams={SD_TEAMS}
          articles={SD_ARTICLES}
          followedIds={followedIds}
          savedIds={savedIds}
          onToggleFollow={handleToggleFollow}
          onToggleSave={handleToggleSave}
          onSelectTeam={handleSelectTeam}
          onSelectArticle={setActiveArticle}
          onClose={() => setMyTeamsOpen(false)}
        />
      )}
    </div>
  );
}
