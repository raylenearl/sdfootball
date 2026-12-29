import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  Flame,
  Globe,
  Pause,
  Play,
  Plus,
  Radar,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import type {
  Article,
  DraftApprovalStatus,
  EditorialDraftDoc,
  LeagueId,
  PublishedArticleDoc,
  ScoutFocus,
  ScoutStoryType,
  SportCategory,
} from '../types';
import {
  approveAndPublishDraft,
  createEditorialDraft,
  deleteEditorialDraft,
  setDraftApprovalStatus,
  triggerFootballNewsScout,
  unpublishDraft,
  updateEditorialDraft,
} from '../services/articleStore';
import {
  SCOUT_LIMITS,
  draftDocToArticle,
  estimateReadTime,
  formatEditorialDate,
  isSimilarHeadline,
  slugifyArticleId,
  type ScoutVisualKey,
} from '../utils/newsScout';
import { safeReadStorage, safeWriteStorage } from '../utils/sportsLogic';
import { EditorialVisual } from './EditorialVisual';

const AUTO_SCOUT_STORAGE_KEY = 'sdfn-auto-scout-enabled-v1';
const AUTO_SCOUT_INTERVAL_KEY = 'sdfn-auto-scout-interval-min-v1';
const AUTO_SCOUT_FOCUS_KEY = 'sdfn-auto-scout-focus-v1';

interface NewsScoutAdminPanelProps {
  uid: string;
  drafts: EditorialDraftDoc[];
  publishedArticles: PublishedArticleDoc[];
  allSiteTitles: string[];
  onPreviewArticle: (article: Article) => void;
}

const FOCUS_OPTIONS: { id: Exclude<ScoutFocus, 'manual'>; label: string; hint: string }[] = [
  { id: 'all', label: 'All American Football', hint: 'NFL, NCAA, rumors & San Diego' },
  { id: 'nfl', label: 'NFL Breaking & Rumors', hint: 'Playoffs, injuries, coaching & trades' },
  { id: 'ncaa', label: 'College Football & Portal', hint: 'CFP, bowls, transfers & recruiting' },
  { id: 'rumors', label: 'Social Media Buzz & Rumors', hint: 'X/Twitter insiders, IG & viral chatter' },
  { id: 'sandiego', label: 'San Diego Football', hint: 'SDSU, USD, CIF-SDS, IFL & WNFC' },
];

const INTERVAL_OPTIONS = [
  { value: 5, label: 'Every 5 min' },
  { value: 15, label: 'Every 15 min' },
  { value: 30, label: 'Every 30 min' },
  { value: 60, label: 'Every 60 min' },
];

const LEAGUE_OPTIONS: Exclude<LeagueId, 'ALL'>[] = [
  'NFL',
  'NCAAF',
  'FCS',
  'CIFSDS',
  'IFL',
  'WNFC',
  'JUCO',
];

const CATEGORY_OPTIONS: { id: Exclude<SportCategory, 'all'>; label: string }[] = [
  { id: 'pro', label: 'Pro & Indoor' },
  { id: 'college', label: 'College (NCAA)' },
  { id: 'prep', label: 'Prep (CIF-SDS)' },
  { id: 'juco', label: 'JuCo (3C2A)' },
];

const STORY_TYPE_OPTIONS: { id: ScoutStoryType; label: string }[] = [
  { id: 'breaking', label: 'Breaking News' },
  { id: 'rumor', label: 'Rumor / Buzz' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'recap', label: 'Recap' },
];

const VISUAL_KEY_OPTIONS: { id: ScoutVisualKey; label: string }[] = [
  { id: 'scout-breaking-news', label: 'Breaking Wire Graphic' },
  { id: 'scout-rumor-wire', label: 'Rumor & Buzz Graphic' },
  { id: 'scout-nfl-wire', label: 'NFL Wire Graphic' },
  { id: 'scout-college-wire', label: 'College Wire Graphic' },
];

const COVER_PRESETS = [
  { label: 'Editorial Broadcast Graphic (No Photo)', value: '' },
  { label: 'NFL 50-Yard Shield Photo', value: '/assets/aistudio/IMG_0282_ab435472.JPG' },
  { label: 'San Diego Bowl Week Photo', value: '/assets/aistudio/IMG_0819_af20b5d2.jpeg' },
];

function formatClockTime(iso: string | null): string {
  if (!iso) return 'Not scanned yet';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Not scanned yet';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });
}

function formatCountdown(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getStoryTypeBadgeStyle(type: ScoutStoryType): string {
  if (type === 'rumor') return 'bg-purple-100 text-purple-900 border-purple-200';
  if (type === 'breaking') return 'bg-[#663333]/10 text-[#663333] border-[#663333]/25';
  if (type === 'recap') return 'bg-blue-50 text-blue-900 border-blue-200';
  return 'bg-[#f2f3f5] text-[#2b2c2d] border-[#dcdee0]';
}

function DraftReviewCard({
  draft,
  uid,
  isLivePublished,
  onPreviewArticle,
}: {
  draft: EditorialDraftDoc;
  uid: string;
  isLivePublished: boolean;
  onPreviewArticle: (article: Article) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  // Editable form fields
  const [title, setTitle] = useState(draft.title);
  const [deck, setDeck] = useState(draft.deck);
  const [kicker, setKicker] = useState(draft.kicker);
  const [league, setLeague] = useState<Exclude<LeagueId, 'ALL'>>(draft.league);
  const [storyType, setStoryType] = useState<ScoutStoryType>(draft.storyType);
  const [categories, setCategories] = useState<Exclude<SportCategory, 'all'>[]>(draft.categories);
  const [visualKey, setVisualKey] = useState<ScoutVisualKey>(draft.visualKey);
  const [imageUrl, setImageUrl] = useState(draft.imageUrl);
  const [pullQuote, setPullQuote] = useState(draft.pullQuote);
  const [bodyText, setBodyText] = useState(draft.body.join('\n\n'));

  useEffect(() => {
    if (!editing) {
      setTitle(draft.title);
      setDeck(draft.deck);
      setKicker(draft.kicker);
      setLeague(draft.league);
      setStoryType(draft.storyType);
      setCategories(draft.categories);
      setVisualKey(draft.visualKey);
      setImageUrl(draft.imageUrl);
      setPullQuote(draft.pullQuote);
      setBodyText(draft.body.join('\n\n'));
    }
  }, [draft, editing]);

  const buildEditedDraft = (): EditorialDraftDoc => {
    const paragraphs = bodyText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, SCOUT_LIMITS.bodyMaxItems);
    const finalBody = paragraphs.length > 0 ? paragraphs : draft.body;
    return {
      ...draft,
      title: title.trim() || draft.title,
      deck: deck.trim() || draft.deck,
      kicker: kicker.trim() || draft.kicker,
      league,
      storyType,
      categories: categories.length > 0 ? categories : ['pro'],
      visualKey,
      imageUrl: imageUrl.trim(),
      pullQuote: pullQuote.trim(),
      body: finalBody,
      readTime: estimateReadTime(finalBody),
    };
  };

  const previewArticle = useMemo(
    () => draftDocToArticle(editing ? buildEditedDraft() : draft),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editing, draft, title, deck, kicker, league, storyType, categories, visualKey, imageUrl, pullQuote, bodyText]
  );

  const toggleCategory = (cat: Exclude<SportCategory, 'all'>) => {
    setCategories((prev) => {
      if (prev.includes(cat)) {
        return prev.length > 1 ? prev.filter((c) => c !== cat) : prev;
      }
      return [...prev, cat];
    });
  };

  const handleSaveEdits = async () => {
    setBusyAction('save');
    setActionError(null);
    try {
      const updated = buildEditedDraft();
      await updateEditorialDraft(updated, uid, isLivePublished);
      setEditing(false);
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2200);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save draft changes.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleApproveAndPublish = async () => {
    setBusyAction('approve');
    setActionError(null);
    try {
      const target = editing ? buildEditedDraft() : draft;
      await approveAndPublishDraft(target, uid, isLivePublished);
      setEditing(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to publish article.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleUnpublish = async () => {
    setBusyAction('unpublish');
    setActionError(null);
    try {
      await unpublishDraft(draft, uid);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to unpublish article.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRejectOrRestore = async (nextStatus: 'pending' | 'rejected') => {
    setBusyAction(nextStatus);
    setActionError(null);
    try {
      await setDraftApprovalStatus(draft.articleId, nextStatus, uid);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDelete = async () => {
    setBusyAction('delete');
    setActionError(null);
    try {
      await deleteEditorialDraft(draft.articleId, isLivePublished);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete draft.');
    } finally {
      setBusyAction(null);
    }
  };

  const validSources = (draft.sources ?? []).filter((s) => /^https?:\/\//i.test(s.url));

  return (
    <article className="espn-card overflow-hidden">
      <div className="p-4 sm:p-5 space-y-4">
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e9eaec]">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span className="px-2 py-0.5 rounded bg-[#2b2c2d] text-white">
              {draft.league}
            </span>
            <span
              className={`px-2 py-0.5 rounded border uppercase tracking-wide ${getStoryTypeBadgeStyle(draft.storyType)}`}
            >
              {draft.storyType}
            </span>
            <span className="text-[#595c60] font-normal">
              {draft.publishedAgo} · {draft.readTime}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
            {draft.status === 'approved' && isLivePublished ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-700 text-white">
                <CheckCircle2 className="w-3 h-3" />
                Published Live
              </span>
            ) : draft.status === 'rejected' ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#f2f3f5] text-[#595c60]">
                <XCircle className="w-3 h-3" />
                Rejected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300">
                <Clock className="w-3 h-3" />
                Pending Approval
              </span>
            )}
          </div>
        </div>

        {/* Summary View or Inline Editor */}
        {!editing ? (
          <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full md:w-[230px] shrink-0 rounded-lg overflow-hidden border border-[#e9eaec]">
              <EditorialVisual
                article={previewArticle}
                aspectClass="aspect-[16/10]"
                compact
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="text-[11px] font-bold text-[#663333]">{draft.kicker}</div>
              <h3 className="text-xl font-bold leading-snug text-[#151617]">
                {draft.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#45484c]">{draft.deck}</p>

              {draft.body[0] && (
                <p className="text-xs leading-relaxed text-[#595c60] line-clamp-3 pt-1">
                  {draft.body[0]}
                </p>
              )}

              {draft.keyNumbers && draft.keyNumbers.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {draft.keyNumbers.map((kn) => (
                    <div
                      key={`${kn.label}-${kn.value}`}
                      className="px-2.5 py-1 rounded bg-[#fafafa] border border-[#e9eaec] text-[11px]"
                    >
                      <span className="text-[#767a80]">{kn.label}: </span>
                      <span className="font-bold text-[#151617]">{kn.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3 bg-[#fafafa] border border-[#e9eaec] rounded-lg p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-[11px] font-semibold text-[#595c60]">League</span>
                <select
                  value={league}
                  onChange={(e) => setLeague(e.target.value as Exclude<LeagueId, 'ALL'>)}
                  className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
                >
                  {LEAGUE_OPTIONS.map((lg) => (
                    <option key={lg} value={lg}>
                      {lg === 'CIFSDS' ? 'Prep (CIF-SDS)' : lg}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-[#595c60]">Story Type</span>
                <select
                  value={storyType}
                  onChange={(e) => setStoryType(e.target.value as ScoutStoryType)}
                  className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
                >
                  {STORY_TYPE_OPTIONS.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-[#595c60]">Editorial Visual Theme</span>
                <select
                  value={visualKey}
                  onChange={(e) => setVisualKey(e.target.value as ScoutVisualKey)}
                  className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
                >
                  {VISUAL_KEY_OPTIONS.map((vk) => (
                    <option key={vk.id} value={vk.id}>
                      {vk.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-[#595c60] block mb-1">
                Feed Categories
              </span>
              <div className="flex flex-wrap gap-2">
                {CATEGORY_OPTIONS.map((cat) => {
                  const checked = categories.includes(cat.id);
                  return (
                    <label
                      key={cat.id}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs cursor-pointer ${
                        checked
                          ? 'bg-[#663333] text-white border-[#663333]'
                          : 'bg-white text-[#45484c] border-[#dcdee0]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(cat.id)}
                        className="sr-only"
                      />
                      {cat.label}
                    </label>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">Kicker</span>
              <input
                type="text"
                maxLength={SCOUT_LIMITS.kickerMax}
                value={kicker}
                onChange={(e) => setKicker(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-xs"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">Headline</span>
              <input
                type="text"
                maxLength={SCOUT_LIMITS.titleMax}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-sm font-semibold"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">Deck / Summary</span>
              <textarea
                rows={2}
                maxLength={SCOUT_LIMITS.deckMax}
                value={deck}
                onChange={(e) => setDeck(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-xs"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] font-semibold text-[#595c60]">
                  Cover Image URL (optional)
                </span>
                <input
                  type="text"
                  maxLength={SCOUT_LIMITS.imageUrlMax}
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Leave blank for broadcast graphic or paste https://..."
                  className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-xs"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold text-[#595c60]">Quick Visual Preset</span>
                <select
                  value={COVER_PRESETS.some((p) => p.value === imageUrl) ? imageUrl : '__custom'}
                  onChange={(e) => {
                    if (e.target.value !== '__custom') setImageUrl(e.target.value);
                  }}
                  className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
                >
                  {COVER_PRESETS.map((p) => (
                    <option key={p.label} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                  {!COVER_PRESETS.some((p) => p.value === imageUrl) && (
                    <option value="__custom">Custom URL</option>
                  )}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">
                Article Body (separate paragraphs with a blank line)
              </span>
              <textarea
                rows={8}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-3 py-2 text-xs leading-relaxed"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">Pull Quote (optional)</span>
              <input
                type="text"
                maxLength={SCOUT_LIMITS.pullQuoteMax}
                value={pullQuote}
                onChange={(e) => setPullQuote(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-xs"
              />
            </label>
          </div>
        )}

        {/* Scout Source Attribution & Citations */}
        {(draft.sourceSummary || validSources.length > 0) && (
          <div className="rounded-lg bg-[#f8f9fa] border border-[#e9eaec] px-3.5 py-2.5 space-y-1.5 text-xs">
            {draft.sourceSummary && (
              <div className="text-[#45484c]">
                <span className="font-semibold text-[#151617]">Scout Source Notes: </span>
                {draft.sourceSummary}
              </div>
            )}
            {validSources.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#595c60]">
                  <Globe className="w-3 h-3" />
                  Grounded Links:
                </span>
                {validSources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#663333] hover:underline"
                  >
                    <span className="truncate max-w-[220px]">{src.title}</span>
                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {actionError && (
          <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
            {actionError}
          </div>
        )}

        {/* Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#e9eaec]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onPreviewArticle(previewArticle)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#f2f3f5] hover:bg-[#e5e7ea] text-[#151617] text-xs font-semibold cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview Article
            </button>

            {!editing ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#dcdee0] bg-white hover:bg-[#f2f3f5] text-[#151617] text-xs font-semibold cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Draft
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleSaveEdits}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2b2c2d] hover:bg-[#151617] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {busyAction === 'save' ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => setEditing(false)}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold text-[#595c60] hover:bg-[#f2f3f5] cursor-pointer"
                >
                  Cancel
                </button>
              </>
            )}

            {savedFlag && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <Check className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {draft.status === 'approved' && isLivePublished ? (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleUnpublish}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {busyAction === 'unpublish' ? 'Unpublishing...' : 'Unpublish to Pending'}
              </button>
            ) : (
              <>
                {draft.status === 'pending' && (
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => handleRejectOrRestore('rejected')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#dcdee0] bg-white hover:bg-[#f2f3f5] text-[#45484c] text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                )}

                {draft.status === 'rejected' && (
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => handleRejectOrRestore('pending')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#dcdee0] bg-white hover:bg-[#f2f3f5] text-[#151617] text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore to Pending
                  </button>
                )}

                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleApproveAndPublish}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {busyAction === 'approve' ? 'Publishing...' : 'Approve & Publish'}
                </button>
              </>
            )}

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleDelete}
              aria-label={`Delete draft ${draft.title}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function NewsScoutAdminPanel({
  uid,
  drafts,
  publishedArticles,
  allSiteTitles,
  onPreviewArticle,
}: NewsScoutAdminPanelProps) {
  const [autoScoutEnabled, setAutoScoutEnabled] = useState<boolean>(() =>
    safeReadStorage<boolean>(AUTO_SCOUT_STORAGE_KEY, true)
  );
  const [intervalMin, setIntervalMin] = useState<number>(() => {
    const stored = safeReadStorage<number>(AUTO_SCOUT_INTERVAL_KEY, 15);
    return INTERVAL_OPTIONS.some((o) => o.value === stored) ? stored : 15;
  });
  const [focus, setFocus] = useState<Exclude<ScoutFocus, 'manual'>>(() => {
    const stored = safeReadStorage<string>(AUTO_SCOUT_FOCUS_KEY, 'all');
    return FOCUS_OPTIONS.some((o) => o.id === stored)
      ? (stored as Exclude<ScoutFocus, 'manual'>)
      : 'all';
  });
  const [storiesPerScan, setStoriesPerScan] = useState<number>(2);
  const [customTopic, setCustomTopic] = useState('');

  const [scanning, setScanning] = useState(false);
  const [lastScannedAt, setLastScannedAt] = useState<string | null>(null);
  const [lastScanMessage, setLastScanMessage] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [secondsToNextScan, setSecondsToNextScan] = useState<number>(() => intervalMin * 60);

  const [statusTab, setStatusTab] = useState<DraftApprovalStatus>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [showManualForm, setShowManualForm] = useState(false);

  // Manual draft form
  const [manualLeague, setManualLeague] = useState<Exclude<LeagueId, 'ALL'>>('NFL');
  const [manualStoryType, setManualStoryType] = useState<ScoutStoryType>('breaking');
  const [manualKicker, setManualKicker] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [manualDeck, setManualDeck] = useState('');
  const [manualBody, setManualBody] = useState('');
  const [creatingManual, setCreatingManual] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);

  const scanningRef = useRef(false);
  const draftsRef = useRef(drafts);
  draftsRef.current = drafts;
  const allSiteTitlesRef = useRef(allSiteTitles);
  allSiteTitlesRef.current = allSiteTitles;

  const publishedIdSet = useMemo(
    () => new Set(publishedArticles.map((p) => p.articleId)),
    [publishedArticles]
  );

  useEffect(() => {
    safeWriteStorage(AUTO_SCOUT_STORAGE_KEY, autoScoutEnabled);
  }, [autoScoutEnabled]);

  useEffect(() => {
    safeWriteStorage(AUTO_SCOUT_INTERVAL_KEY, intervalMin);
    setSecondsToNextScan(intervalMin * 60);
  }, [intervalMin]);

  useEffect(() => {
    safeWriteStorage(AUTO_SCOUT_FOCUS_KEY, focus);
  }, [focus]);

  const runScoutScan = useCallback(
    async (origin: 'manual' | 'auto') => {
      if (scanningRef.current) return;
      scanningRef.current = true;
      setScanning(true);
      setScanError(null);
      if (origin === 'manual') {
        setLastScanMessage('Searching Google News and football social media...');
      }

      try {
        const existingTitles = [
          ...allSiteTitlesRef.current,
          ...draftsRef.current.map((d) => d.title),
        ];

        const res = await triggerFootballNewsScout({
          focus,
          customTopic: customTopic.trim() || undefined,
          count: storiesPerScan,
          existingTitles,
        });

        let savedCount = 0;
        const currentTitles = [...existingTitles];
        for (const candidate of res.drafts) {
          if (isSimilarHeadline(candidate.title, currentTitles)) continue;
          await createEditorialDraft(candidate, uid);
          currentTitles.push(candidate.title);
          savedCount += 1;
        }

        setLastScannedAt(res.scannedAt);
        setLastScanMessage(
          savedCount > 0
            ? `Added ${savedCount} new original draft${savedCount === 1 ? '' : 's'} to Pending Approval from ${res.groundingSources.length} verified web sources.`
            : 'Scan complete — no new unique stories beyond your current queue and published feed.'
        );
        if (savedCount > 0) {
          setStatusTab('pending');
        }
      } catch (err) {
        setScanError(err instanceof Error ? err.message : 'Unable to run football news scout.');
      } finally {
        scanningRef.current = false;
        setScanning(false);
        setSecondsToNextScan(intervalMin * 60);
      }
    },
    [focus, customTopic, storiesPerScan, uid, intervalMin]
  );

  // Continuous auto-scout timer while Admin News Scout is active & tab is visible
  useEffect(() => {
    if (!autoScoutEnabled) return;
    const tick = window.setInterval(() => {
      if (document.visibilityState !== 'visible' || scanningRef.current) return;
      setSecondsToNextScan((prev) => {
        if (prev <= 1) {
          void runScoutScan('auto');
          return intervalMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [autoScoutEnabled, intervalMin, runScoutScan]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const d of drafts) {
      if (d.status === 'approved') approved += 1;
      else if (d.status === 'rejected') rejected += 1;
      else pending += 1;
    }
    return { pending, approved, rejected };
  }, [drafts]);

  const filteredDrafts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...drafts]
      .filter((d) => {
        if (d.status !== statusTab) return false;
        if (!q) return true;
        return `${d.title} ${d.deck} ${d.kicker} ${d.league} ${d.storyType} ${d.sourceSummary}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        const aTime =
          (a.updatedAt as { seconds?: number } | undefined)?.seconds ??
          (a.createdAt as { seconds?: number } | undefined)?.seconds ??
          0;
        const bTime =
          (b.updatedAt as { seconds?: number } | undefined)?.seconds ??
          (b.createdAt as { seconds?: number } | undefined)?.seconds ??
          0;
        return bTime - aTime;
      });
  }, [drafts, statusTab, searchQuery]);

  const handleCreateManualDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualDeck.trim() || !manualBody.trim()) {
      setManualError('Please fill in the headline, deck, and at least one body paragraph.');
      return;
    }
    setCreatingManual(true);
    setManualError(null);
    try {
      const paragraphs = manualBody
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .slice(0, SCOUT_LIMITS.bodyMaxItems);
      const now = new Date();
      await createEditorialDraft(
        {
          articleId: slugifyArticleId(manualTitle.trim(), now),
          storyType: manualStoryType,
          scoutFocus: 'manual',
          league: manualLeague,
          categories:
            manualLeague === 'NCAAF' || manualLeague === 'FCS'
              ? ['college']
              : manualLeague === 'JUCO'
                ? ['juco']
                : manualLeague === 'CIFSDS'
                  ? ['prep']
                  : ['pro'],
          kicker: manualKicker.trim() || `${manualLeague} Editorial · San Diego Football Network`,
          title: manualTitle.trim(),
          deck: manualDeck.trim(),
          publishedAgo: formatEditorialDate(now),
          readTime: estimateReadTime(paragraphs),
          visualKey:
            manualStoryType === 'rumor'
              ? 'scout-rumor-wire'
              : manualLeague === 'NFL'
                ? 'scout-nfl-wire'
                : manualLeague === 'NCAAF' || manualLeague === 'FCS'
                  ? 'scout-college-wire'
                  : 'scout-breaking-news',
          imageUrl: '',
          imageAlt: `${manualLeague} editorial graphic for ${manualTitle.trim()}`,
          caption: `${manualLeague} original report — San Diego Football Network.`,
          body: paragraphs,
          pullQuote: '',
          keyNumbers: [],
          sourceSummary: 'Created manually in the Admin editorial desk.',
          sources: [],
        },
        uid
      );
      setManualKicker('');
      setManualTitle('');
      setManualDeck('');
      setManualBody('');
      setShowManualForm(false);
      setStatusTab('pending');
    } catch (err) {
      setManualError(err instanceof Error ? err.message : 'Failed to create draft.');
    } finally {
      setCreatingManual(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Continuous Google & Social Media News Scout Controls */}
      <section className="espn-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#663333]">
              <Radar className={`w-4 h-4 ${scanning ? 'animate-spin' : ''}`} />
              <span>Continuous Football News &amp; Rumor Scout</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[#151617]">
              Google &amp; Social Media Editorial Desk
            </h2>
            <p className="text-xs sm:text-sm text-[#595c60] max-w-2xl">
              Actively searches Google News and public social media chatter (X/Twitter insiders, Instagram, and football forums) for breaking American Football news and rumors, then drafts original articles into your private approval queue. Nothing publishes until you approve it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAutoScoutEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                autoScoutEnabled
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                  : 'bg-[#f2f3f5] border-[#dcdee0] text-[#45484c] hover:bg-[#e5e7ea]'
              }`}
            >
              {autoScoutEnabled ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Auto-Scout On · {formatCountdown(secondsToNextScan)}
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Auto-Scout Paused
                </>
              )}
            </button>

            <button
              type="button"
              disabled={scanning}
              onClick={() => void runScoutScan('manual')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {scanning ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Scanning Google &amp; Social...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Scan Now &amp; Draft Articles
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scout Beat & Cadence Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-[#e9eaec]">
          <label className="block md:col-span-4">
            <span className="text-[11px] font-semibold text-[#595c60]">Coverage Beat</span>
            <select
              value={focus}
              onChange={(e) => setFocus(e.target.value as Exclude<ScoutFocus, 'manual'>)}
              className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#151617]"
            >
              {FOCUS_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} — {opt.hint}
                </option>
              ))}
            </select>
          </label>

          <label className="block md:col-span-4">
            <span className="text-[11px] font-semibold text-[#595c60]">
              Custom Topic / Rumor Watch (optional)
            </span>
            <input
              type="text"
              maxLength={160}
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g. NFL coaching carousel, CFP bowl news, SDSU portal"
              className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-xs text-[#151617]"
            />
          </label>

          <label className="block md:col-span-2">
            <span className="text-[11px] font-semibold text-[#595c60]">Drafts / Scan</span>
            <select
              value={storiesPerScan}
              onChange={(e) => setStoriesPerScan(Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#151617]"
            >
              <option value={1}>1 article</option>
              <option value={2}>2 articles</option>
              <option value={3}>3 articles</option>
            </select>
          </label>

          <label className="block md:col-span-2">
            <span className="text-[11px] font-semibold text-[#595c60]">Auto-Scan Cadence</span>
            <select
              value={intervalMin}
              onChange={(e) => setIntervalMin(Number(e.target.value))}
              className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#151617]"
            >
              {INTERVAL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Last Scan Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#595c60] pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#151617]">
              Last scan: {formatClockTime(lastScannedAt)}
            </span>
            {lastScanMessage && (
              <>
                <span aria-hidden="true">·</span>
                <span>{lastScanMessage}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowManualForm((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#663333] hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {showManualForm ? 'Close Manual Draft' : 'Write Manual Draft'}
          </button>
        </div>

        {scanError && (
          <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3.5 py-2.5">
            {scanError}
          </div>
        )}
      </section>

      {/* Optional Manual Draft Composer */}
      {showManualForm && (
        <form onSubmit={handleCreateManualDraft} className="espn-card p-5 space-y-3">
          <h3 className="text-lg font-bold text-[#151617]">Create Manual Draft (Pending Review)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">League</span>
              <select
                value={manualLeague}
                onChange={(e) => setManualLeague(e.target.value as Exclude<LeagueId, 'ALL'>)}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
              >
                {LEAGUE_OPTIONS.map((lg) => (
                  <option key={lg} value={lg}>
                    {lg === 'CIFSDS' ? 'Prep (CIF-SDS)' : lg}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">Story Type</span>
              <select
                value={manualStoryType}
                onChange={(e) => setManualStoryType(e.target.value as ScoutStoryType)}
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
              >
                {STORY_TYPE_OPTIONS.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#595c60]">Kicker</span>
              <input
                type="text"
                maxLength={SCOUT_LIMITS.kickerMax}
                value={manualKicker}
                onChange={(e) => setManualKicker(e.target.value)}
                placeholder="NFL Rumor Wire · Analysis"
                className="mt-1 w-full rounded-md border border-[#dcdee0] bg-white px-2.5 py-1.5 text-xs"
              />
            </label>
          </div>
          <input
            type="text"
            maxLength={SCOUT_LIMITS.titleMax}
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="Article headline *"
            className="w-full rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-sm font-semibold"
          />
          <input
            type="text"
            maxLength={SCOUT_LIMITS.deckMax}
            value={manualDeck}
            onChange={(e) => setManualDeck(e.target.value)}
            placeholder="Subheadline / summary deck *"
            className="w-full rounded-md border border-[#dcdee0] bg-white px-3 py-1.5 text-xs"
          />
          <textarea
            rows={5}
            value={manualBody}
            onChange={(e) => setManualBody(e.target.value)}
            placeholder="Write body paragraphs separated by a blank line *"
            className="w-full rounded-md border border-[#dcdee0] bg-white px-3 py-2 text-xs leading-relaxed"
          />
          {manualError && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-1.5">
              {manualError}
            </div>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creatingManual}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              {creatingManual ? 'Saving Draft...' : 'Save to Pending Queue'}
            </button>
          </div>
        </form>
      )}

      {/* Approval Queue Filter Bar */}
      <div className="espn-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Editorial draft status">
          {(
            [
              { id: 'pending', label: 'Pending Approval', count: counts.pending },
              { id: 'approved', label: 'Published Live', count: counts.approved },
              { id: 'rejected', label: 'Rejected', count: counts.rejected },
            ] as const
          ).map((tab) => {
            const active = statusTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2b2c2d] text-white'
                    : 'bg-[#f2f3f5] text-[#45484c] hover:bg-[#e5e7ea]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10.5px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-[#151617]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-[260px]">
          <Search className="w-3.5 h-3.5 text-[#767a80] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter queued articles..."
            className="w-full rounded-md border border-[#dcdee0] bg-white pl-8 pr-3 py-1.5 text-xs text-[#151617]"
          />
        </div>
      </div>

      {/* Queued Draft Cards */}
      <div className="space-y-4">
        {filteredDrafts.length === 0 ? (
          <div className="espn-card p-10 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-[#f2f3f5] text-[#663333] mx-auto flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#151617]">
                {statusTab === 'pending'
                  ? 'No drafts waiting for approval'
                  : statusTab === 'approved'
                    ? 'No approved scout articles published yet'
                    : 'No rejected drafts'}
              </h3>
              <p className="text-xs text-[#595c60] max-w-md mx-auto">
                {statusTab === 'pending'
                  ? 'Click "Scan Now & Draft Articles" above to pull the latest breaking American Football stories and social media rumors from Google into your approval queue.'
                  : statusTab === 'approved'
                    ? 'Once you review and click "Approve & Publish" on a pending draft, it will appear live on the site and show up here.'
                    : 'Rejected drafts stay archived here until you restore or permanently delete them.'}
              </p>
            </div>
            {statusTab === 'pending' && (
              <button
                type="button"
                disabled={scanning}
                onClick={() => void runScoutScan('manual')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {scanning ? 'Scanning...' : 'Scan Google & Social Now'}
              </button>
            )}
          </div>
        ) : (
          filteredDrafts.map((draft) => (
            <DraftReviewCard
              key={draft.articleId}
              draft={draft}
              uid={uid}
              isLivePublished={publishedIdSet.has(draft.articleId)}
              onPreviewArticle={onPreviewArticle}
            />
          ))
        )}
      </div>
    </div>
  );
}
