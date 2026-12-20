import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_FOLLOWED_TEAM_IDS,
  SD_ARTICLES,
  SD_GAMES,
  SD_STANDINGS,
  SD_TEAMS,
  SD_VENUES,
} from './data/sdSportsData';
import { NATIONAL_GAMES } from './data/nationalGamesData';
import type {
  Article,
  Game,
  NavTab,
  ScoreSectionFilter,
  SportCategory,
  TeamId,
  TeamSubTab,
} from './types';
import {
  getCanonicalUrl,
  getRouteMeta,
  parseAppRoute,
} from './utils/routes';
import {
  filterArticles,
  getRelatedArticles,
  matchesScoreSection,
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

const ALL_GAMES: Game[] = [...SD_GAMES, ...NATIONAL_GAMES];

const ROUTE_LOOKUP = {
  teams: SD_TEAMS,
  articles: SD_ARTICLES,
  games: ALL_GAMES,
  venues: SD_VENUES,
};

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  const el = document.querySelector(`meta[${attr}="${key}"]`);
  if (el) el.setAttribute('content', content);
}

function getInitialRoute() {
  if (typeof window === 'undefined') {
    return parseAppRoute('/', ROUTE_LOOKUP);
  }
  return parseAppRoute(window.location.pathname, ROUTE_LOOKUP);
}

export default function App() {
  const [initialRoute] = useState(getInitialRoute);
  const [activeTab, setActiveTab] = useState<NavTab>(initialRoute.tab);
  const [selectedTeamId, setSelectedTeamId] = useState<TeamId | null>(initialRoute.teamId);
  const [teamSubTab, setTeamSubTab] = useState<TeamSubTab>(initialRoute.teamSubTab);
  const [homeCategory, setHomeCategory] = useState<SportCategory>('all');
  const [scoreboardLeague, setScoreboardLeague] = useState<ScoreSectionFilter>('ALL');
  const [scheduleVenue, setScheduleVenue] = useState<string>(() => {
    if (!initialRoute.venueId) return 'ALL';
    return SD_VENUES.find((v) => v.id === initialRoute.venueId)?.name ?? 'ALL';
  });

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

  const [activeGame, setActiveGame] = useState<Game | null>(() =>
    initialRoute.gameId
      ? ALL_GAMES.find((g) => g.id === initialRoute.gameId) ?? null
      : null
  );
  const [activeArticle, setActiveArticle] = useState<Article | null>(() =>
    initialRoute.articleId
      ? SD_ARTICLES.find((a) => a.id === initialRoute.articleId) ?? null
      : null
  );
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
    () => ALL_GAMES.filter((g) => matchesScoreSection(g, scoreboardLeague)),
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

  const selectedVenue =
    scheduleVenue === 'ALL'
      ? null
      : SD_VENUES.find((v) => v.name === scheduleVenue) ?? null;

  const routeMeta = useMemo(
    () =>
      getRouteMeta({
        activeTab,
        selectedTeam,
        teamSubTab,
        selectedVenue,
        activeArticle,
        activeGame,
      }),
    [activeTab, selectedTeam, teamSubTab, selectedVenue, activeArticle, activeGame]
  );

  // Sync browser URL, page title, meta description, and canonical link
  useEffect(() => {
    document.title = routeMeta.title;
    setMetaTag('name', 'description', routeMeta.description);
    setMetaTag('property', 'og:title', routeMeta.title);
    setMetaTag('property', 'og:description', routeMeta.description);
    setMetaTag('property', 'og:url', routeMeta.canonicalUrl);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', routeMeta.canonicalUrl);
    }

    if (window.location.pathname !== routeMeta.canonicalPath) {
      window.history.pushState(null, '', routeMeta.canonicalPath);
    }
  }, [routeMeta]);

  // Handle browser Back / Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = parseAppRoute(window.location.pathname, ROUTE_LOOKUP);
      setActiveTab(next.tab);
      setSelectedTeamId(next.teamId);
      setTeamSubTab(next.teamSubTab);
      setScheduleVenue(
        next.venueId
          ? SD_VENUES.find((v) => v.id === next.venueId)?.name ?? 'ALL'
          : 'ALL'
      );
      setActiveArticle(
        next.articleId ? SD_ARTICLES.find((a) => a.id === next.articleId) ?? null : null
      );
      setActiveGame(
        next.gameId ? ALL_GAMES.find((g) => g.id === next.gameId) ?? null : null
      );
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleToggleFollow = (teamId: TeamId) => {
    setFollowedIds((prev) => toggleIdInList(prev, teamId) as TeamId[]);
  };

  const handleToggleSave = (articleId: string) => {
    setSavedIds((prev) => toggleIdInList(prev, articleId));
  };

  const handleSelectNavTab = (tab: NavTab) => {
    setActiveArticle(null);
    setActiveGame(null);
    setSelectedTeamId(null);
    setTeamSubTab('home');
    if (tab !== 'schedule') {
      setScheduleVenue('ALL');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTeam = (teamId: TeamId) => {
    setActiveArticle(null);
    setActiveGame(null);
    setSelectedTeamId(teamId);
    setTeamSubTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectVenue = (venueName: string) => {
    setActiveArticle(null);
    setActiveGame(null);
    setSelectedTeamId(null);
    setTeamSubTab('home');
    setScheduleVenue(venueName);
    setActiveTab('schedule');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectArticle = (article: Article) => {
    setActiveGame(null);
    setActiveArticle(article);
  };

  const handleSelectGame = (game: Game) => {
    setActiveArticle(null);
    setActiveGame(game);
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
        onSelectGame={handleSelectGame}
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
                activeSubTab={teamSubTab}
                onSubTabChange={setTeamSubTab}
                shareUrl={getCanonicalUrl(
                  getRouteMeta({
                    activeTab: 'teams',
                    selectedTeam,
                    teamSubTab,
                    selectedVenue: null,
                    activeArticle: null,
                    activeGame: null,
                  }).canonicalPath
                )}
                isFollowed={followedIds.includes(selectedTeam.id)}
                onToggleFollow={() => handleToggleFollow(selectedTeam.id)}
                onBack={() => {
                  setSelectedTeamId(null);
                  setTeamSubTab('home');
                }}
                onSelectGame={handleSelectGame}
                onSelectArticle={handleSelectArticle}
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
              onSelectArticle={handleSelectArticle}
              onToggleSave={handleToggleSave}
              onSelectTeam={handleSelectTeam}
              onSelectGame={handleSelectGame}
            />

            <RightRail
              articles={SD_ARTICLES}
              standings={SD_STANDINGS}
              upcomingGames={upcomingGames}
              onSelectArticle={handleSelectArticle}
              onSelectGame={handleSelectGame}
              onSelectTeam={handleSelectTeam}
              onOpenStandings={() => handleSelectNavTab('standings')}
              onOpenSchedule={() => handleSelectNavTab('schedule')}
            />
          </div>
        ) : activeTab === 'scores' ? (
          <ScoresView
            games={ALL_GAMES}
            teams={SD_TEAMS}
            onSelectGame={handleSelectGame}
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
            games={ALL_GAMES}
            teams={SD_TEAMS}
            venues={SD_VENUES}
            initialVenueFilter={scheduleVenue}
            onVenueFilterChange={setScheduleVenue}
            onSelectGame={handleSelectGame}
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
                My Favorite Teams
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
          </div>
        </div>
      </footer>

      {activeGame && (
        <GamecastModal
          game={activeGame}
          shareUrl={routeMeta.canonicalUrl}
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
          shareUrl={routeMeta.canonicalUrl}
          isSaved={savedIds.includes(activeArticle.id)}
          onToggleSave={handleToggleSave}
          onSelectArticle={handleSelectArticle}
          onSelectTeam={handleSelectTeam}
          onClose={() => setActiveArticle(null)}
        />
      )}

      {searchOpen && (
        <SearchModal
          teams={SD_TEAMS}
          articles={SD_ARTICLES}
          games={ALL_GAMES}
          venues={SD_VENUES}
          onSelectTeam={handleSelectTeam}
          onSelectArticle={handleSelectArticle}
          onSelectGame={handleSelectGame}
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
          onSelectArticle={handleSelectArticle}
          onClose={() => setMyTeamsOpen(false)}
        />
      )}
    </div>
  );
}
