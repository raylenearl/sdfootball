import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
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
  EditorialDraftDoc,
  Game,
  NavTab,
  PublishedArticleDoc,
  ScoreSectionFilter,
  ScoreStatusFilter,
  SportCategory,
  TeamId,
  TeamSubTab,
} from './types';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  auth,
  googleProvider,
  testConnection,
} from './lib/firebase';
import {
  subscribeCustomGames,
  subscribeScoreOverrides,
} from './services/scoreStore';
import {
  subscribeEditorialDrafts,
  subscribePublishedArticles,
} from './services/articleStore';
import { mergeSiteArticles } from './utils/newsScout';
import {
  fetchLiveScores,
  mergeGamesWithUpdates,
  readCachedLiveScores,
  writeCachedLiveScores,
  type CustomGameDoc,
  type LiveScorePatch,
  type ScoreOverrideDoc,
} from './utils/liveScoreSync';
import {
  SITE_TITLE,
  getCanonicalUrl,
  getRouteMeta,
  parseAppRoute,
} from './utils/routes';
import {
  filterArticles,
  filterUpcomingBowlGames,
  getRelatedArticles,
  isSanDiegoGame,
  matchesScoreSection,
  safeReadStorage,
  safeWriteStorage,
  toggleIdInList,
} from './utils/sportsLogic';
import { ArticleModal } from './components/ArticleModal';
import { GamecastModal } from './components/GamecastModal';
import { HeaderAdBanner } from './components/HeaderAdBanner';
import { HomeFeed } from './components/HomeFeed';
import { MyTeamsModal } from './components/MyTeamsModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { RightRail } from './components/RightRail';
import { ScheduleView } from './components/ScheduleView';
import { ScoreManagerView } from './components/ScoreManagerView';
import { ScoreboardStrip } from './components/ScoreboardStrip';
import { ScoresView } from './components/ScoresView';
import { SearchModal } from './components/SearchModal';
import { SidebarUtilityCards } from './components/SidebarUtilityCards';
import { SDFN_ARCHIVES_URL, SDFN_SOCIALS, SocialIcon } from './components/SocialLinks';
import { StandingsView } from './components/StandingsView';
import { TeamHubView } from './components/TeamHubView';
import { TeamsView } from './components/TeamsView';
import { TopNav } from './components/TopNav';

const FOLLOWED_STORAGE_KEY = 'sdfn-followed-teams-v2';
const SAVED_STORAGE_KEY = 'sdfn-saved-articles-v1';
const AUTOSYNC_STORAGE_KEY = 'sdfn-live-autosync-v1';
const OVERRIDES_CACHE_KEY = 'sdfn-score-overrides-cache-v1';
const CUSTOM_GAMES_CACHE_KEY = 'sdfn-custom-games-cache-v1';
const PUBLISHED_ARTICLES_CACHE_KEY = 'sdfn-published-articles-cache-v1';

const VALID_TEAM_IDS = new Set<TeamId>(SD_TEAMS.map((t) => t.id));
const VALID_ARTICLE_IDS = new Set<string>(SD_ARTICLES.map((a) => a.id));

const BASE_GAMES: Game[] = [...SD_GAMES, ...NATIONAL_GAMES];

function getInitialArticles(): Article[] {
  const cachedPublished = safeReadStorage<PublishedArticleDoc[]>(
    PUBLISHED_ARTICLES_CACHE_KEY,
    []
  );
  return mergeSiteArticles(SD_ARTICLES, cachedPublished);
}

const INITIAL_ROUTE_LOOKUP = {
  teams: SD_TEAMS,
  articles: getInitialArticles(),
  games: BASE_GAMES,
  venues: SD_VENUES,
};

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  const el = document.querySelector(`meta[${attr}="${key}"]`);
  if (el) el.setAttribute('content', content);
}

function getInitialRoute() {
  if (typeof window === 'undefined') {
    return parseAppRoute('/', INITIAL_ROUTE_LOOKUP);
  }
  return parseAppRoute(window.location.pathname, INITIAL_ROUTE_LOOKUP);
}

export default function App() {
  const [initialRoute] = useState(getInitialRoute);
  const [activeTab, setActiveTab] = useState<NavTab>(initialRoute.tab);
  const [selectedTeamId, setSelectedTeamId] = useState<TeamId | null>(initialRoute.teamId);
  const [teamSubTab, setTeamSubTab] = useState<TeamSubTab>(initialRoute.teamSubTab);
  const [homeCategory, setHomeCategory] = useState<SportCategory>('all');
  const [scoreboardLeague, setScoreboardLeague] = useState<ScoreSectionFilter>('ALL');
  const [scoreboardStatus, setScoreboardStatus] = useState<ScoreStatusFilter>('all');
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
    safeReadStorage<string[]>(SAVED_STORAGE_KEY, []).filter(
      (id) => VALID_ARTICLE_IDS.has(id) || id.startsWith('scout-')
    )
  );

  // Firebase Auth & Firestore state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authAccessError, setAuthAccessError] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Record<string, ScoreOverrideDoc>>(() =>
    safeReadStorage<Record<string, ScoreOverrideDoc>>(OVERRIDES_CACHE_KEY, {})
  );
  const [customGames, setCustomGames] = useState<CustomGameDoc[]>(() =>
    safeReadStorage<CustomGameDoc[]>(CUSTOM_GAMES_CACHE_KEY, [])
  );
  const [publishedArticles, setPublishedArticles] = useState<PublishedArticleDoc[]>(() =>
    safeReadStorage<PublishedArticleDoc[]>(PUBLISHED_ARTICLES_CACHE_KEY, [])
  );
  const [editorialDrafts, setEditorialDrafts] = useState<EditorialDraftDoc[]>([]);

  // Live NFL & NCAA auto-sync state (hydrated immediately from cache when available)
  const [initialLiveCache] = useState(() => readCachedLiveScores());
  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(() =>
    safeReadStorage<boolean>(AUTOSYNC_STORAGE_KEY, true)
  );
  const [livePatches, setLivePatches] = useState<Record<string, LiveScorePatch>>(
    () => initialLiveCache?.patches ?? {}
  );
  const [initialLiveSyncSettled, setInitialLiveSyncSettled] = useState<boolean>(
    () => Boolean(initialLiveCache)
  );
  const [isSyncingLive, setIsSyncingLive] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(
    () => initialLiveCache?.syncedAt ?? null
  );
  const [liveSyncError, setLiveSyncError] = useState<string | null>(null);
  const [liveSyncSummary, setLiveSyncSummary] = useState<{
    count: number;
    liveCount: number;
  } | null>(() =>
    initialLiveCache
      ? { count: initialLiveCache.count, liveCount: initialLiveCache.liveCount }
      : null
  );
  const syncingRef = useRef(false);

  const [activeGameId, setActiveGameId] = useState<string | null>(initialRoute.gameId);
  const [activeArticle, setActiveArticle] = useState<Article | null>(() =>
    initialRoute.articleId
      ? INITIAL_ROUTE_LOOKUP.articles.find((a) => a.id === initialRoute.articleId) ?? null
      : null
  );
  const pendingArticleSlugRef = useRef<string | null>(
    typeof window !== 'undefined' &&
      window.location.pathname.startsWith('/articles/') &&
      !initialRoute.articleId
      ? window.location.pathname.replace(/^\/articles\//, '').replace(/\/+$/, '').toLowerCase()
      : null
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [myTeamsOpen, setMyTeamsOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState<boolean>(initialRoute.privacyOpen);

  // Merged articles: Static editorial stories + Admin-approved Firestore articles
  const allArticles = useMemo(
    () => mergeSiteArticles(SD_ARTICLES, publishedArticles),
    [publishedArticles]
  );

  // Resolve deep-linked /articles/<slug> once Firestore publishedArticles hydrate
  useEffect(() => {
    const pendingSlug = pendingArticleSlugRef.current;
    if (!pendingSlug) return;
    const match = allArticles.find(
      (a) => a.id.toLowerCase() === pendingSlug || a.id.replace(/^a-/, '').toLowerCase() === pendingSlug
    );
    if (match) {
      pendingArticleSlugRef.current = null;
      setActiveArticle(match);
    }
  }, [allArticles]);

  // Merged games: Base -> Live ESPN Feed -> Admin Firestore Overrides
  const allGames = useMemo(
    () => mergeGamesWithUpdates(BASE_GAMES, customGames, livePatches, overrides),
    [customGames, livePatches, overrides]
  );

  const sanDiegoGames = useMemo(
    () => allGames.filter((g) => isSanDiegoGame(g)),
    [allGames]
  );

  const activeGame = useMemo(
    () => (activeGameId ? allGames.find((g) => g.id === activeGameId) ?? null : null),
    [activeGameId, allGames]
  );

  const routeLookup = useMemo(
    () => ({
      teams: SD_TEAMS,
      articles: allArticles,
      games: allGames,
      venues: SD_VENUES,
    }),
    [allArticles, allGames]
  );

  // Startup connection check & auth listener
  useEffect(() => {
    void testConnection();
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      if (nextUser) {
        const isOwner =
          Boolean(nextUser.emailVerified) &&
          nextUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
        if (isOwner) {
          setUser(nextUser);
          setIsAdmin(true);
          setAuthAccessError(null);
        } else {
          setUser(null);
          setIsAdmin(false);
          setAuthAccessError('Access denied. Only the site administrator can log in.');
          await signOut(auth);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  // Real-time public scoreboard overrides, custom games & approved published articles
  useEffect(() => {
    const unsubOverrides = subscribeScoreOverrides(
      (data) => {
        setOverrides(data);
        safeWriteStorage(OVERRIDES_CACHE_KEY, data);
      },
      () => {
        // Error already logged by handleFirestoreError
      }
    );
    const unsubCustom = subscribeCustomGames(
      (data) => {
        setCustomGames(data);
        safeWriteStorage(CUSTOM_GAMES_CACHE_KEY, data);
      },
      () => {
        // Error already logged by handleFirestoreError
      }
    );
    const unsubPublished = subscribePublishedArticles(
      (data) => {
        setPublishedArticles(data);
        safeWriteStorage(PUBLISHED_ARTICLES_CACHE_KEY, data);
      },
      () => {
        // Error already logged by handleFirestoreError
      }
    );
    return () => {
      unsubOverrides();
      unsubCustom();
      unsubPublished();
    };
  }, []);

  // Admin-only real-time editorial approval queue (never subscribed for public visitors)
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setEditorialDrafts([]);
      return;
    }
    const unsubDrafts = subscribeEditorialDrafts(
      (data) => {
        setEditorialDrafts(data);
      },
      () => {
        // Error already logged by handleFirestoreError
      }
    );
    return () => {
      unsubDrafts();
    };
  }, [authReady, isAdmin]);

  const refreshLiveScores = useCallback(async (force = false) => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    setIsSyncingLive(true);
    setLiveSyncError(null);
    try {
      const res = await fetchLiveScores(force);
      if (res.count === 0) {
        setLiveSyncError('Live scoreboard feed returned no matchups right now.');
        return;
      }
      setLivePatches(res.patches);
      setLastSyncedAt(res.syncedAt);
      setLiveSyncSummary({ count: res.count, liveCount: res.liveCount });
      writeCachedLiveScores(res);
    } catch (err) {
      setLiveSyncError(
        err instanceof Error ? err.message : 'Unable to reach live scoreboard feed.'
      );
    } finally {
      syncingRef.current = false;
      setIsSyncingLive(false);
      setInitialLiveSyncSettled(true);
    }
  }, []);

  // Auto-sync live NFL & NCAA scoreboard every 60s when enabled & visible
  useEffect(() => {
    safeWriteStorage(AUTOSYNC_STORAGE_KEY, autoSyncEnabled);
    if (!autoSyncEnabled) {
      setInitialLiveSyncSettled(true);
      return;
    }
    const fallbackTimer = window.setTimeout(() => {
      setInitialLiveSyncSettled(true);
    }, 1200);
    void refreshLiveScores(false);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshLiveScores(false);
      }
    }, 60_000);
    return () => {
      window.clearTimeout(fallbackTimer);
      window.clearInterval(id);
    };
  }, [autoSyncEnabled, refreshLiveScores]);

  const isHydratingScores = autoSyncEnabled && !initialLiveSyncSettled;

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
    () => allGames.filter((g) => matchesScoreSection(g, scoreboardLeague)),
    [allGames, scoreboardLeague]
  );

  const homeArticles = useMemo(
    () => filterArticles(allArticles, { category: homeCategory }),
    [allArticles, homeCategory]
  );

  const liveGames = useMemo(
    () => sanDiegoGames.filter((g) => g.status === 'live'),
    [sanDiegoGames]
  );

  const upcomingGames = useMemo(
    () =>
      sanDiegoGames
        .filter((g) => g.status === 'upcoming')
        .sort((a, b) => a.isoDate.localeCompare(b.isoDate)),
    [sanDiegoGames]
  );

  const upcomingBowlWatchGames = useMemo(
    () => filterUpcomingBowlGames(allGames, Date.now()),
    [allGames]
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
        activeArticle: activeTab === 'admin' ? null : activeArticle,
        activeGame,
        privacyOpen,
      }),
    [activeTab, selectedTeam, teamSubTab, selectedVenue, activeArticle, activeGame, privacyOpen]
  );

  useEffect(() => {
    document.title = SITE_TITLE;
    setMetaTag('name', 'description', routeMeta.description);
    setMetaTag('property', 'og:title', routeMeta.title);
    setMetaTag('property', 'og:description', routeMeta.description);
    setMetaTag('property', 'og:url', routeMeta.canonicalUrl);
    setMetaTag('name', 'twitter:title', routeMeta.title);
    setMetaTag('name', 'twitter:description', routeMeta.description);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', routeMeta.canonicalUrl);
    }

    if (window.location.pathname !== routeMeta.canonicalPath) {
      window.history.pushState(null, '', routeMeta.canonicalPath);
    }
  }, [routeMeta]);

  useEffect(() => {
    const onPopState = () => {
      const next = parseAppRoute(window.location.pathname, routeLookup);
      setActiveTab(next.tab);
      setSelectedTeamId(next.teamId);
      setTeamSubTab(next.teamSubTab);
      setScheduleVenue(
        next.venueId
          ? SD_VENUES.find((v) => v.id === next.venueId)?.name ?? 'ALL'
          : 'ALL'
      );
      setActiveArticle(
        next.articleId ? allArticles.find((a) => a.id === next.articleId) ?? null : null
      );
      setActiveGameId(next.gameId);
      setPrivacyOpen(next.privacyOpen);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [allArticles, routeLookup]);

  const handleToggleFollow = (teamId: TeamId) => {
    setFollowedIds((prev) => toggleIdInList(prev, teamId) as TeamId[]);
  };

  const handleToggleSave = (articleId: string) => {
    setSavedIds((prev) => toggleIdInList(prev, articleId));
  };

  const handleSelectNavTab = (tab: NavTab) => {
    setActiveArticle(null);
    setActiveGameId(null);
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
    setActiveGameId(null);
    setSelectedTeamId(teamId);
    setTeamSubTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectVenue = (venueName: string) => {
    setActiveArticle(null);
    setActiveGameId(null);
    setSelectedTeamId(null);
    setTeamSubTab('home');
    setScheduleVenue(venueName);
    setActiveTab('schedule');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectArticle = (article: Article) => {
    setActiveGameId(null);
    setActiveArticle(article);
  };

  const handleSelectGame = (game: Game) => {
    setActiveArticle(null);
    setActiveGameId(game.id);
  };

  const handleSignIn = async () => {
    setAuthAccessError(null);
    const cred = await signInWithPopup(auth, googleProvider);
    const isOwner =
      Boolean(cred.user.emailVerified) &&
      cred.user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
    if (!isOwner) {
      await signOut(auth);
      setAuthAccessError('Access denied. Only the site administrator can log in.');
      throw new Error('Access denied. Only the site administrator can log in.');
    }
  };

  const handleSignOut = async () => {
    setAuthAccessError(null);
    await signOut(auth);
  };

  const relatedArticles = useMemo(
    () => (activeArticle ? getRelatedArticles(allArticles, activeArticle, 3) : []),
    [allArticles, activeArticle]
  );

  const allSiteTitles = useMemo(
    () => allArticles.map((a) => a.title),
    [allArticles]
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#edeef0] text-[#151617]">
      <ScoreboardStrip
        games={scoreboardGames}
        leagueFilter={scoreboardLeague}
        statusFilter={scoreboardStatus}
        isHydrating={isHydratingScores}
        onLeagueFilterChange={setScoreboardLeague}
        onStatusFilterChange={setScoreboardStatus}
        onSelectGame={handleSelectGame}
        onOpenScores={() => handleSelectNavTab('scores')}
      />

      <TopNav
        activeTab={selectedTeam ? 'teams' : activeTab}
        onSelectTab={handleSelectNavTab}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {activeTab !== 'admin' && <HeaderAdBanner />}

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 py-4 sm:py-5 overflow-x-clip">
        {selectedTeam ? (
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            <div className="flex-1 min-w-0 w-full">
              <TeamHubView
                team={selectedTeam}
                allGames={sanDiegoGames}
                allArticles={allArticles}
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

            <aside className="space-y-4 w-full lg:w-[340px] xl:w-[372px] shrink-0">
              <SidebarUtilityCards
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
            </aside>
          </div>
        ) : activeTab === 'home' ? (
          <div className="flex flex-col lg:flex-row gap-6 items-start">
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
              articles={allArticles}
              standings={SD_STANDINGS}
              upcomingGames={upcomingGames}
              upcomingBowlGames={upcomingBowlWatchGames}
              teams={SD_TEAMS}
              venues={SD_VENUES}
              followedIds={followedIds}
              savedCount={savedIds.length}
              selectedTeamId={selectedTeamId}
              onSelectArticle={handleSelectArticle}
              onSelectGame={handleSelectGame}
              onSelectTeam={handleSelectTeam}
              onToggleFollow={handleToggleFollow}
              onOpenMyTeams={() => setMyTeamsOpen(true)}
              onSelectVenue={handleSelectVenue}
              onOpenStandings={() => handleSelectNavTab('standings')}
              onOpenSchedule={() => handleSelectNavTab('schedule')}
            />
          </div>
        ) : activeTab === 'scores' ? (
          <ScoresView
            games={allGames}
            teams={SD_TEAMS}
            statusFilter={scoreboardStatus}
            onStatusFilterChange={setScoreboardStatus}
            isHydrating={isHydratingScores}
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
        ) : activeTab === 'admin' ? (
          <ScoreManagerView
            games={allGames}
            user={user}
            isAdmin={isAdmin}
            authReady={authReady}
            authAccessError={authAccessError}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            overrides={overrides}
            customGames={customGames}
            livePatches={livePatches}
            autoSyncEnabled={autoSyncEnabled}
            onToggleAutoSync={setAutoSyncEnabled}
            isSyncingLive={isSyncingLive}
            lastSyncedAt={lastSyncedAt}
            liveSyncError={liveSyncError}
            liveSyncSummary={liveSyncSummary}
            onRefreshLive={() => refreshLiveScores(true)}
            drafts={editorialDrafts}
            publishedArticles={publishedArticles}
            allSiteTitles={allSiteTitles}
            onPreviewArticle={handleSelectArticle}
          />
        ) : (
          <ScheduleView
            games={allGames}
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
            <div className="espn-wordmark text-2xl leading-none text-white flex items-center">
              <span className="bg-[#663333] text-white px-2 py-0.5 rounded-[3px]">
                SAN DIEGO FOOTBALL NETWORK
              </span>
            </div>
            <p className="mt-2.5 text-xs text-[#a6abb1] max-w-md">
              Dedicated exclusively to San Diego County football — covering CIF-SDS high school prep football, SDSU and USD college football, San Diego Bowl Week at Snapdragon Stadium, IFL indoor football, WNFC women’s tackle football, and 3C2A community college gridiron programs.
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
                onClick={() => handleSelectNavTab('admin')}
                className="hover:text-white cursor-pointer"
              >
                Admin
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
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="hover:text-white cursor-pointer"
              >
                Privacy Policy
              </button>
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
          onClose={() => setActiveGameId(null)}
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
          articles={allArticles}
          games={allGames}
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
          articles={allArticles}
          followedIds={followedIds}
          savedIds={savedIds}
          onToggleFollow={handleToggleFollow}
          onToggleSave={handleToggleSave}
          onSelectTeam={handleSelectTeam}
          onSelectArticle={handleSelectArticle}
          onClose={() => setMyTeamsOpen(false)}
        />
      )}

      {privacyOpen && (
        <PrivacyPolicyModal onClose={() => setPrivacyOpen(false)} />
      )}
    </div>
  );
}
