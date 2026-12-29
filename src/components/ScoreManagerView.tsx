import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Radar,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type {
  Article,
  EditorialDraftDoc,
  Game,
  GameStatus,
  LeagueId,
  PublishedArticleDoc,
  ScoreSectionFilter,
} from '../types';
import {
  SCORE_SECTION_OPTIONS,
  getLeagueBadgeLabel,
  matchesScoreSection,
} from '../utils/sportsLogic';
import {
  buildMatchupKey,
  slugifyGameId,
  type CustomGameDoc,
  type LiveScorePatch,
  type ScoreOverrideDoc,
} from '../utils/liveScoreSync';
import {
  deleteCustomGame,
  deleteScoreOverride,
  saveCustomGame,
  saveScoreOverride,
} from '../services/scoreStore';
import { TeamLogo } from './TeamLogo';
import { NewsScoutAdminPanel } from './NewsScoutAdminPanel';

type AdminSectionTab = 'news-scout' | 'scores';

interface ScoreManagerViewProps {
  games: Game[];
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  authAccessError: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  overrides: Record<string, ScoreOverrideDoc>;
  customGames: CustomGameDoc[];
  livePatches: Record<string, LiveScorePatch>;
  autoSyncEnabled: boolean;
  onToggleAutoSync: (next: boolean) => void;
  isSyncingLive: boolean;
  lastSyncedAt: string | null;
  liveSyncError: string | null;
  liveSyncSummary: { count: number; liveCount: number } | null;
  onRefreshLive: () => Promise<void>;
  drafts: EditorialDraftDoc[];
  publishedArticles: PublishedArticleDoc[];
  allSiteTitles: string[];
  onPreviewArticle: (article: Article) => void;
}

interface GameDraft {
  status: GameStatus;
  statusText: string;
  timeLabel: string;
  awayScore: string;
  homeScore: string;
  awayRecord: string;
  homeRecord: string;
  network: string;
  headlineNote: string;
}

const LEAGUE_CHOICES: Exclude<LeagueId, 'ALL'>[] = [
  'CIFSDS',
  'NCAAF',
  'FCS',
  'NFL',
  'IFL',
  'WNFC',
  'JUCO',
];

function parseScoreInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(250, Math.round(n)));
}

function formatSyncTime(iso: string | null): string {
  if (!iso) return 'Not synced yet';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Not synced yet';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });
}

function buildDraftFromGame(game: Game): GameDraft {
  return {
    status: game.status,
    statusText: game.statusText,
    timeLabel: game.timeLabel,
    awayScore: game.away.score === null ? '' : String(game.away.score),
    homeScore: game.home.score === null ? '' : String(game.home.score),
    awayRecord: game.away.record,
    homeRecord: game.home.record,
    network: game.network,
    headlineNote: game.headlineNote,
  };
}

function ScoreEditorCard({
  game,
  isAdmin,
  uid,
  isOverridden,
  customDoc,
  hasLivePatch,
}: {
  game: Game;
  isAdmin: boolean;
  uid: string | null;
  isOverridden: boolean;
  customDoc?: CustomGameDoc;
  hasLivePatch: boolean;
}) {
  const [draft, setDraft] = useState<GameDraft>(() => buildDraftFromGame(game));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const displayed = dirty ? draft : buildDraftFromGame(game);

  const updateField = <K extends keyof GameDraft>(key: K, value: GameDraft[K]) => {
    const base = dirty ? draft : buildDraftFromGame(game);
    setDraft({ ...base, [key]: value });
    setDirty(true);
    setSavedNotice(false);
    setErrorMsg(null);
  };

  const handleSave = async () => {
    if (!isAdmin || !uid) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const current = dirty ? draft : buildDraftFromGame(game);
      if (customDoc) {
        await saveCustomGame(
          {
            gameId: customDoc.gameId,
            league: customDoc.league,
            isSanDiegoEvent: customDoc.isSanDiegoEvent,
            isNational: customDoc.isNational,
            eventName: customDoc.eventName,
            status: current.status,
            statusText: current.statusText,
            dateLabel: customDoc.dateLabel,
            timeLabel: current.timeLabel,
            isoDate: customDoc.isoDate,
            venueName: customDoc.venueName,
            network: current.network,
            headlineNote: current.headlineNote,
            awayCode: customDoc.awayCode,
            awayName: customDoc.awayName,
            awayRecord: current.awayRecord,
            awayScore: parseScoreInput(current.awayScore),
            awayColor: customDoc.awayColor,
            homeCode: customDoc.homeCode,
            homeName: customDoc.homeName,
            homeRecord: current.homeRecord,
            homeScore: parseScoreInput(current.homeScore),
            homeColor: customDoc.homeColor,
          },
          true,
          uid
        );
      } else {
        await saveScoreOverride(
          {
            gameId: game.id,
            status: current.status,
            statusText: current.statusText,
            timeLabel: current.timeLabel,
            awayScore: parseScoreInput(current.awayScore),
            homeScore: parseScoreInput(current.homeScore),
            awayRecord: current.awayRecord,
            homeRecord: current.homeRecord,
            network: current.network,
            headlineNote: current.headlineNote,
          },
          isOverridden,
          uid
        );
      }
      setDirty(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save score.');
    } finally {
      setSaving(false);
    }
  };

  const handleRevert = async () => {
    if (!isAdmin || !isOverridden) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await deleteScoreOverride(game.id);
      setDirty(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to revert score.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustom = async () => {
    if (!isAdmin || !customDoc) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await deleteCustomGame(customDoc.gameId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete game.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="espn-card p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#e9eaec]">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-[#151617]">
            {getLeagueBadgeLabel(game, true)}
          </span>
          <span className="text-[#595c60]">
            {game.eventName ? `${game.eventName} · ` : ''}
            {game.dateLabel} · {game.venueName}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-semibold">
          {customDoc ? (
            <span className="px-2 py-0.5 rounded bg-[#663333] text-white">Custom Game</span>
          ) : isOverridden ? (
            <span className="px-2 py-0.5 rounded bg-[#663333] text-white">Saved Override</span>
          ) : hasLivePatch ? (
            <span className="px-2 py-0.5 rounded bg-[#2b2c2d] text-white">Live Feed</span>
          ) : (
            <span className="px-2 py-0.5 rounded bg-[#f2f3f5] text-[#595c60]">Default</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          {
            label: 'Away',
            p: game.away,
            scoreKey: 'awayScore' as const,
            recKey: 'awayRecord' as const,
          },
          {
            label: 'Home',
            p: game.home,
            scoreKey: 'homeScore' as const,
            recKey: 'homeRecord' as const,
          },
        ].map(({ label, p, scoreKey, recKey }) => (
          <div
            key={`${game.id}-${label}`}
            className="flex items-center justify-between gap-3 bg-[#fafafa] border border-[#e9eaec] rounded-md px-3 py-2"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <TeamLogo
                teamId={p.teamId}
                code={p.code}
                color={p.color}
                logoUrl={p.logoUrl}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[#151617] truncate">{p.name}</div>
                <input
                  type="text"
                  value={displayed[recKey]}
                  disabled={!isAdmin}
                  maxLength={40}
                  aria-label={`${p.name} record`}
                  placeholder="Record (e.g. 9-4)"
                  onChange={(e) => updateField(recKey, e.target.value)}
                  className="mt-0.5 w-full max-w-[140px] rounded border border-[#dcdee0] bg-white px-2 py-0.5 text-[11px] text-[#45484c] disabled:bg-[#f2f3f5]"
                />
              </div>
            </div>

            <div className="shrink-0 flex flex-col items-end">
              <span className="text-[10px] font-semibold uppercase text-[#767a80]">{label}</span>
              <input
                type="number"
                min={0}
                max={250}
                value={displayed[scoreKey]}
                disabled={!isAdmin}
                aria-label={`${p.name} score`}
                placeholder="—"
                onChange={(e) => updateField(scoreKey, e.target.value)}
                className="w-16 text-center font-display text-2xl font-bold tabular-nums rounded border border-[#dcdee0] bg-white px-1 py-0.5 text-[#151617] disabled:bg-[#f2f3f5]"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
        <label className="block">
          <span className="text-[10.5px] font-semibold text-[#595c60]">Status</span>
          <select
            value={displayed.status}
            disabled={!isAdmin}
            onChange={(e) => {
              const nextStatus = e.target.value as GameStatus;
              const base = dirty ? draft : buildDraftFromGame(game);
              setDraft({
                ...base,
                status: nextStatus,
                statusText:
                  nextStatus === 'final' && !base.statusText.toLowerCase().includes('final')
                    ? 'Final'
                    : base.statusText,
                timeLabel:
                  nextStatus === 'final' && !base.timeLabel.toLowerCase().includes('final')
                    ? 'Final'
                    : base.timeLabel,
              });
              setDirty(true);
            }}
            className="mt-0.5 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#151617] disabled:bg-[#f2f3f5]"
          >
            <option value="upcoming">Upcoming</option>
            <option value="live">Live</option>
            <option value="final">Final</option>
          </select>
        </label>

        <label className="block">
          <span className="text-[10.5px] font-semibold text-[#595c60]">Clock / Time Label</span>
          <input
            type="text"
            value={displayed.timeLabel}
            disabled={!isAdmin}
            maxLength={40}
            placeholder="Final / Q3 4:12"
            onChange={(e) => updateField('timeLabel', e.target.value)}
            className="mt-0.5 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs text-[#151617] disabled:bg-[#f2f3f5]"
          />
        </label>

        <label className="block">
          <span className="text-[10.5px] font-semibold text-[#595c60]">Full Status Text</span>
          <input
            type="text"
            value={displayed.statusText}
            disabled={!isAdmin}
            maxLength={100}
            placeholder="Final · OT"
            onChange={(e) => updateField('statusText', e.target.value)}
            className="mt-0.5 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs text-[#151617] disabled:bg-[#f2f3f5]"
          />
        </label>

        <label className="block">
          <span className="text-[10.5px] font-semibold text-[#595c60]">Broadcast</span>
          <input
            type="text"
            value={displayed.network}
            disabled={!isAdmin}
            maxLength={60}
            placeholder="ESPN / FOX / NFHS"
            onChange={(e) => updateField('network', e.target.value)}
            className="mt-0.5 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs text-[#151617] disabled:bg-[#f2f3f5]"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-[10.5px] font-semibold text-[#595c60]">Recap / Preview Note</span>
        <input
          type="text"
          value={displayed.headlineNote}
          disabled={!isAdmin}
          maxLength={500}
          onChange={(e) => updateField('headlineNote', e.target.value)}
          className="mt-0.5 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs text-[#45484c] disabled:bg-[#f2f3f5]"
        />
      </label>

      {errorMsg && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-1.5">
          {errorMsg}
        </div>
      )}

      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e9eaec]">
          <div className="flex items-center gap-2">
            {isOverridden && !customDoc && (
              <button
                type="button"
                disabled={saving}
                onClick={handleRevert}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#f2f3f5] hover:bg-[#e5e7ea] text-[#45484c] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Revert to Default
              </button>
            )}
            {customDoc && (
              <button
                type="button"
                disabled={saving}
                onClick={handleDeleteCustom}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Game
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={saving || (!dirty && !savedNotice)}
            onClick={handleSave}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
              savedNotice
                ? 'bg-emerald-700 text-white'
                : 'bg-[#663333] hover:bg-[#4f2525] text-white'
            }`}
          >
            {savedNotice ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Saved
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Score'}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export function ScoreManagerView({
  games,
  user,
  isAdmin,
  authReady,
  authAccessError,
  onSignIn,
  onSignOut,
  overrides,
  customGames,
  livePatches,
  autoSyncEnabled,
  onToggleAutoSync,
  isSyncingLive,
  lastSyncedAt,
  liveSyncError,
  liveSyncSummary,
  onRefreshLive,
  drafts,
  publishedArticles,
  allSiteTitles,
  onPreviewArticle,
}: ScoreManagerViewProps) {
  const [adminTab, setAdminTab] = useState<AdminSectionTab>('news-scout');
  const [section, setSection] = useState<ScoreSectionFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<
    'all' | GameStatus | 'edited' | 'custom'
  >('all');
  const [query, setQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(20);
  const [showAddForm, setShowAddForm] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const pendingDraftCount = useMemo(
    () => drafts.filter((d) => d.status === 'pending').length,
    [drafts]
  );

  // Add Game form state
  const [newLeague, setNewLeague] = useState<Exclude<LeagueId, 'ALL'>>('CIFSDS');
  const [newEventName, setNewEventName] = useState('');
  const [newDateInput, setNewDateInput] = useState('2026-12-26');
  const [newTimeLabel, setNewTimeLabel] = useState('7:00 PM PT');
  const [newVenue, setNewVenue] = useState('');
  const [newNetwork, setNewNetwork] = useState('');
  const [newAwayCode, setNewAwayCode] = useState('');
  const [newAwayName, setNewAwayName] = useState('');
  const [newAwayScore, setNewAwayScore] = useState('');
  const [newAwayRecord, setNewAwayRecord] = useState('');
  const [newHomeCode, setNewHomeCode] = useState('');
  const [newHomeName, setNewHomeName] = useState('');
  const [newHomeScore, setNewHomeScore] = useState('');
  const [newHomeRecord, setNewHomeRecord] = useState('');
  const [newStatus, setNewStatus] = useState<GameStatus>('upcoming');
  const [newNote, setNewNote] = useState('');
  const [newIsSanDiego, setNewIsSanDiego] = useState(true);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const customById = useMemo(() => {
    const map: Record<string, CustomGameDoc> = {};
    for (const c of customGames) map[c.gameId] = c;
    return map;
  }, [customGames]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = games.filter((g) => {
      if (!matchesScoreSection(g, section)) return false;
      if (statusFilter === 'edited' && !overrides[g.id]) return false;
      if (statusFilter === 'custom' && !customById[g.id]) return false;
      if (
        (statusFilter === 'live' || statusFilter === 'upcoming' || statusFilter === 'final') &&
        g.status !== statusFilter
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${g.away.name} ${g.away.code} ${g.home.name} ${g.home.code} ${g.eventName ?? ''} ${g.venueName} ${g.league}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const rank: Record<GameStatus, number> = { live: 0, upcoming: 1, final: 2 };
    return list.sort((a, b) => {
      const diff = rank[a.status] - rank[b.status];
      if (diff !== 0) return diff;
      if (a.status === 'upcoming') return a.isoDate.localeCompare(b.isoDate);
      return b.isoDate.localeCompare(a.isoDate);
    });
  }, [games, section, statusFilter, query, overrides, customById]);

  const handleSignInClick = async () => {
    setAuthError(null);
    try {
      await onSignIn();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    }
  };

  const handleCreateGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !user) return;
    if (!newAwayName.trim() || !newHomeName.trim() || !newVenue.trim()) {
      setCreateError('Please enter both team names and the venue.');
      return;
    }

    setCreating(true);
    setCreateError(null);
    try {
      const parsedDate = new Date(`${newDateInput}T19:00:00-08:00`);
      const dateLabel = Number.isNaN(parsedDate.getTime())
        ? newDateInput
        : new Intl.DateTimeFormat('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            timeZone: 'America/Los_Angeles',
          }).format(parsedDate);

      const gameId = slugifyGameId(
        `custom-${newLeague}-${newAwayCode || newAwayName}-${newHomeCode || newHomeName}-${newDateInput}`
      );
      await saveCustomGame(
        {
          gameId,
          league: newLeague,
          isSanDiegoEvent: newIsSanDiego,
          isNational: !newIsSanDiego,
          eventName: newEventName,
          status: newStatus,
          statusText:
            newStatus === 'final' ? 'Final' : `${dateLabel} · ${newTimeLabel || 'TBD'}`,
          dateLabel,
          timeLabel: newStatus === 'final' ? 'Final' : newTimeLabel || 'TBD',
          isoDate: `${newDateInput}T19:00:00-08:00`,
          venueName: newVenue,
          network: newNetwork || 'TBD',
          headlineNote:
            newNote ||
            `${newAwayName.trim()} vs. ${newHomeName.trim()} at ${newVenue.trim()}.`,
          awayCode: (newAwayCode || newAwayName.slice(0, 3)).toUpperCase(),
          awayName: newAwayName.trim(),
          awayRecord: newAwayRecord,
          awayScore: parseScoreInput(newAwayScore),
          awayColor: '#2b2c2d',
          homeCode: (newHomeCode || newHomeName.slice(0, 3)).toUpperCase(),
          homeName: newHomeName.trim(),
          homeRecord: newHomeRecord,
          homeScore: parseScoreInput(newHomeScore),
          homeColor: '#663333',
        },
        false,
        user.uid
      );

      setNewEventName('');
      setNewAwayCode('');
      setNewAwayName('');
      setNewAwayScore('');
      setNewAwayRecord('');
      setNewHomeCode('');
      setNewHomeName('');
      setNewHomeScore('');
      setNewHomeRecord('');
      setNewVenue('');
      setNewNetwork('');
      setNewNote('');
      setShowAddForm(false);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create game.');
    } finally {
      setCreating(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-md mx-auto my-10">
        <div className="espn-card p-8 text-center text-sm text-[#595c60]">
          Checking admin access...
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const displayedAuthError = authError ?? authAccessError;
    return (
      <div className="max-w-md mx-auto my-10">
        <div className="espn-card p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#f2f3f5] text-[#663333] mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold tracking-tight text-[#151617]">
              Admin
            </h1>
            <p className="text-sm text-[#595c60]">
              Sign in with the authorized administrator account to scout football news drafts, approve articles, and manage live scores.
            </p>
          </div>

          {displayedAuthError && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2 text-left">
              {displayedAuthError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignInClick}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="espn-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#151617]">
              Admin Newsroom &amp; Scoreboard
            </h1>
            <p className="text-sm text-[#595c60] mt-1">
              Scout breaking American football news &amp; rumors into your approval queue, or manage live scores and custom games.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user && (
              <>
                <span className="px-3 py-1.5 rounded-md text-xs font-semibold bg-[#663333] text-white">
                  Admin · {user.email}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#dcdee0] bg-white hover:bg-[#f2f3f5] text-[#151617] text-xs font-semibold cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>

        {/* Admin section switcher */}
        <div className="pt-3 border-t border-[#e9eaec] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAdminTab('news-scout')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              adminTab === 'news-scout'
                ? 'bg-[#663333] text-white'
                : 'bg-[#f2f3f5] text-[#45484c] hover:bg-[#e5e7ea]'
            }`}
          >
            <Radar className="w-3.5 h-3.5" />
            <span>News &amp; Rumors Scout</span>
            {pendingDraftCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold tabular-nums ${
                  adminTab === 'news-scout'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#663333] text-white'
                }`}
              >
                {pendingDraftCount} pending
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setAdminTab('scores')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              adminTab === 'scores'
                ? 'bg-[#2b2c2d] text-white'
                : 'bg-[#f2f3f5] text-[#45484c] hover:bg-[#e5e7ea]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Score Manager</span>
          </button>
        </div>

        {adminTab === 'scores' && (
          <div className="pt-3 border-t border-[#e9eaec] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs text-[#45484c]">
              <div className="font-semibold text-[#151617]">
                Live NFL &amp; NCAA Feed Auto-Sync
              </div>
              <div>
                {lastSyncedAt ? (
                  <>
                    Last synced: <strong>{formatSyncTime(lastSyncedAt)}</strong>
                    {liveSyncSummary
                      ? ` · ${liveSyncSummary.count} matchups checked (${liveSyncSummary.liveCount} live)`
                      : ''}
                  </>
                ) : isSyncingLive ? (
                  <span>Connecting to live scoreboard feed...</span>
                ) : liveSyncError ? (
                  <span className="text-red-700 font-medium">Unable to reach live feed</span>
                ) : (
                  <span>Waiting for first sync</span>
                )}
                {Object.keys(overrides).length > 0
                  ? ` · ${Object.keys(overrides).length} manual override${Object.keys(overrides).length === 1 ? '' : 's'}`
                  : ''}
                {customGames.length > 0
                  ? ` · ${customGames.length} custom game${customGames.length === 1 ? '' : 's'}`
                  : ''}
              </div>
              {liveSyncError && lastSyncedAt && (
                <div className="text-red-700">{liveSyncError}</div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#151617] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSyncEnabled}
                  onChange={(e) => onToggleAutoSync(e.target.checked)}
                  className="rounded border-[#dcdee0] accent-[#663333] cursor-pointer"
                />
                Auto-refresh every 60s
              </label>

              <button
                type="button"
                disabled={isSyncingLive}
                onClick={onRefreshLive}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2b2c2d] hover:bg-[#151617] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingLive ? 'animate-spin' : ''}`} />
                {isSyncingLive ? 'Syncing...' : 'Refresh Live Scores'}
              </button>
            </div>
          </div>
        )}
      </div>

      {adminTab === 'news-scout' && user && (
        <NewsScoutAdminPanel
          uid={user.uid}
          drafts={drafts}
          publishedArticles={publishedArticles}
          allSiteTitles={allSiteTitles}
          onPreviewArticle={onPreviewArticle}
        />
      )}

      {adminTab === 'scores' && (
        <>
          {/* Filters & Add Game button */}
          <div className="espn-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SCORE_SECTION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSection(opt.id);
                  setVisibleLimit(20);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  section === opt.id
                    ? 'bg-[#2b2c2d] text-white'
                    : 'bg-[#f2f3f5] text-[#45484c] hover:bg-[#e5e7ea]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {showAddForm ? 'Close Form' : 'Add New Game'}
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-[#e9eaec]">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#767a80] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleLimit(20);
              }}
              placeholder="Search team, bowl, league, or venue..."
              className="w-full rounded-md border border-[#dcdee0] bg-white pl-8 pr-3 py-1.5 text-xs text-[#151617]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter);
              setVisibleLimit(20);
            }}
            aria-label="Filter games by status"
            className="sm:w-[190px] rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-xs font-medium text-[#151617]"
          >
            <option value="all">All Statuses ({games.length})</option>
            <option value="live">Live Now</option>
            <option value="upcoming">Upcoming</option>
            <option value="final">Final</option>
            <option value="edited">Saved Overrides ({Object.keys(overrides).length})</option>
            <option value="custom">Custom Games ({customGames.length})</option>
          </select>
        </div>
      </div>

      {/* Add New Game Form */}
      {isAdmin && showAddForm && (
        <form onSubmit={handleCreateGame} className="espn-card p-5 space-y-4">
          <h2 className="text-xl font-bold text-[#151617]">Add New Game</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">League</span>
              <select
                value={newLeague}
                onChange={(e) => {
                  const lg = e.target.value as Exclude<LeagueId, 'ALL'>;
                  setNewLeague(lg);
                  if (lg === 'NFL') setNewIsSanDiego(false);
                }}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
              >
                {LEAGUE_CHOICES.map((lg) => (
                  <option key={lg} value={lg}>
                    {lg === 'CIFSDS' ? 'Prep (CIF-SDS)' : lg}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">Date</span>
              <input
                type="date"
                value={newDateInput}
                onChange={(e) => setNewDateInput(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">Kickoff / Status</span>
              <div className="mt-1 flex gap-1.5">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as GameStatus)}
                  className="rounded-md border border-[#dcdee0] bg-white px-2 py-1.5 text-xs"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="live">Live</option>
                  <option value="final">Final</option>
                </select>
                <input
                  type="text"
                  value={newTimeLabel}
                  onChange={(e) => setNewTimeLabel(e.target.value)}
                  placeholder="7:00 PM PT"
                  className="flex-1 min-w-0 rounded-md border border-[#dcdee0] bg-white px-2 py-1.5 text-xs"
                />
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2 bg-[#fafafa] p-3 rounded border border-[#e9eaec]">
              <div className="text-[11px] font-bold text-[#151617]">Away Team</div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  maxLength={10}
                  placeholder="Code"
                  value={newAwayCode}
                  onChange={(e) => setNewAwayCode(e.target.value)}
                  className="rounded border border-[#dcdee0] bg-white px-2 py-1 text-xs"
                />
                <input
                  type="text"
                  maxLength={80}
                  placeholder="Away team name *"
                  value={newAwayName}
                  onChange={(e) => setNewAwayName(e.target.value)}
                  className="col-span-2 rounded border border-[#dcdee0] bg-white px-2 py-1 text-xs"
                />
                <input
                  type="text"
                  maxLength={40}
                  placeholder="Record"
                  value={newAwayRecord}
                  onChange={(e) => setNewAwayRecord(e.target.value)}
                  className="col-span-2 rounded border border-[#dcdee0] bg-white px-2 py-1 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  max={250}
                  placeholder="Score"
                  value={newAwayScore}
                  onChange={(e) => setNewAwayScore(e.target.value)}
                  className="rounded border border-[#dcdee0] bg-white px-2 py-1 text-xs"
                />
              </div>
            </div>

            <div className="space-y-2 bg-[#fafafa] p-3 rounded border border-[#e9eaec]">
              <div className="text-[11px] font-bold text-[#151617]">Home Team</div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  maxLength={10}
                  placeholder="Code"
                  value={newHomeCode}
                  onChange={(e) => setNewHomeCode(e.target.value)}
                  className="rounded border border-[#dcdee0] bg-white px-2 py-1 text-xs"
                />
                <input
                  type="text"
                  maxLength={80}
                  placeholder="Home team name *"
                  value={newHomeName}
                  onChange={(e) => setNewHomeName(e.target.value)}
                  className="col-span-2 rounded border border-[#dcdee0] bg-white px-2 py-1 text-xs"
                />
                <input
                  type="text"
                  maxLength={40}
                  placeholder="Record"
                  value={newHomeRecord}
                  onChange={(e) => setNewHomeRecord(e.target.value)}
                  className="col-span-2 rounded border border-[#dcdee0] bg-white px-2 py-1 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  max={250}
                  placeholder="Score"
                  value={newHomeScore}
                  onChange={(e) => setNewHomeScore(e.target.value)}
                  className="rounded border border-[#dcdee0] bg-white px-2 py-1 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              maxLength={120}
              placeholder="Venue / Stadium *"
              value={newVenue}
              onChange={(e) => setNewVenue(e.target.value)}
              className="rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              maxLength={60}
              placeholder="Broadcast network"
              value={newNetwork}
              onChange={(e) => setNewNetwork(e.target.value)}
              className="rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
            />
            <input
              type="text"
              maxLength={100}
              placeholder="Event name (optional)"
              value={newEventName}
              onChange={(e) => setNewEventName(e.target.value)}
              className="rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
            />
          </div>

          <input
            type="text"
            maxLength={500}
            placeholder="Short preview or recap note"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#151617] cursor-pointer">
              <input
                type="checkbox"
                checked={newIsSanDiego}
                onChange={(e) => setNewIsSanDiego(e.target.checked)}
                className="accent-[#663333]"
              />
              Show in Football in San Diego section
            </label>

            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              {creating ? 'Adding...' : 'Publish Game'}
            </button>
          </div>

          {createError && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-1.5">
              {createError}
            </div>
          )}
        </form>
      )}

      {/* Editable Game Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="espn-card p-8 text-center text-sm text-[#595c60]">
            No games match your current filters.
          </div>
        ) : (
          filtered.slice(0, visibleLimit).map((game) => (
            <ScoreEditorCard
              key={game.id}
              game={game}
              isAdmin={isAdmin}
              uid={user?.uid ?? null}
              isOverridden={Boolean(overrides[game.id])}
              customDoc={customById[game.id]}
              hasLivePatch={Boolean(
                livePatches[buildMatchupKey(game.league, game.away.code, game.home.code)]
              )}
            />
          ))
        )}
      </div>

      {filtered.length > visibleLimit && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setVisibleLimit((prev) => prev + 25)}
            className="px-5 py-2 rounded-md bg-white border border-[#dcdee0] hover:border-[#663333] text-xs font-semibold text-[#151617] cursor-pointer"
          >
            Show more games ({filtered.length - visibleLimit} remaining)
          </button>
        </div>
      )}
        </>
      )}
    </div>
  );
}
