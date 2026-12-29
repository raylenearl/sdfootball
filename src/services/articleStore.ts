import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from '../lib/firebase';
import type {
  ArticleSourceLink,
  DraftApprovalStatus,
  EditorialDraftDoc,
  PublishedArticleDoc,
  ScoutFocus,
} from '../types';
import {
  SCOUT_LIMITS,
  estimateReadTime,
  formatEditorialDate,
  inferCategoriesForLeague,
  normalizeLeague,
  normalizeScoutFocus,
  normalizeStoryType,
  pickVisualKey,
  sanitizeHttpUrl,
  sanitizeImageUrl,
  type ScoutDraftCandidate,
} from '../utils/newsScout';

const DRAFTS_COL = 'editorialDrafts';
const PUBLISHED_COL = 'publishedArticles';

export function subscribePublishedArticles(
  onData: (articles: PublishedArticleDoc[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(collection(db, PUBLISHED_COL), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as PublishedArticleDoc);
      onData(list);
    },
    (error) => {
      onError?.(error);
      handleFirestoreError(error, OperationType.LIST, PUBLISHED_COL);
    }
  );
}

export function subscribeEditorialDrafts(
  onData: (drafts: EditorialDraftDoc[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(collection(db, DRAFTS_COL), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as EditorialDraftDoc);
      onData(list);
    },
    (error) => {
      onError?.(error);
      handleFirestoreError(error, OperationType.LIST, DRAFTS_COL);
    }
  );
}

function sanitizeSources(sources: ArticleSourceLink[]): ArticleSourceLink[] {
  const seen = new Set<string>();
  const clean: ArticleSourceLink[] = [];
  for (const s of sources ?? []) {
    const url = sanitizeHttpUrl(s.url);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    clean.push({
      title: (s.title || 'Source').trim().slice(0, 120) || 'Source',
      url,
    });
    if (clean.length >= SCOUT_LIMITS.sourcesMax) break;
  }
  return clean;
}

function sanitizeKeyNumbers(
  keyNumbers: { label: string; value: string }[]
): { label: string; value: string }[] {
  return (keyNumbers ?? [])
    .map((k) => ({
      label: (k.label ?? '').trim().slice(0, 60),
      value: (k.value ?? '').trim().slice(0, 40),
    }))
    .filter((k) => k.label && k.value)
    .slice(0, SCOUT_LIMITS.keyNumbersMax);
}

function sanitizeBody(body: string[]): string[] {
  const clean = (body ?? [])
    .map((p) => (p ?? '').trim().slice(0, SCOUT_LIMITS.paragraphMaxChars))
    .filter(Boolean)
    .slice(0, SCOUT_LIMITS.bodyMaxItems);
  return clean.length > 0 ? clean : ['Original football report pending editorial details.'];
}

function buildSanitizedDraftFields(
  input: Omit<EditorialDraftDoc, 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'>
) {
  const league = normalizeLeague(input.league);
  const storyType = normalizeStoryType(input.storyType);
  const categories = inferCategoriesForLeague(league, input.categories);
  const body = sanitizeBody(input.body);
  const title = input.title.trim().slice(0, SCOUT_LIMITS.titleMax) || 'Untitled Football Story';
  const deck = input.deck.trim().slice(0, SCOUT_LIMITS.deckMax) || title;

  return {
    status: input.status as DraftApprovalStatus,
    storyType,
    scoutFocus: normalizeScoutFocus(input.scoutFocus),
    league,
    categories,
    kicker:
      input.kicker.trim().slice(0, SCOUT_LIMITS.kickerMax) ||
      `${league} Wire · San Diego Football Network`,
    title,
    deck,
    publishedAgo:
      input.publishedAgo.trim().slice(0, SCOUT_LIMITS.publishedAgoMax) || formatEditorialDate(),
    readTime:
      input.readTime.trim().slice(0, SCOUT_LIMITS.readTimeMax) || estimateReadTime(body),
    visualKey: pickVisualKey(league, storyType, input.visualKey),
    imageUrl: sanitizeImageUrl(input.imageUrl),
    imageAlt:
      input.imageAlt.trim().slice(0, SCOUT_LIMITS.imageAltMax) ||
      `${league} editorial graphic for ${title}`.slice(0, SCOUT_LIMITS.imageAltMax),
    caption:
      input.caption.trim().slice(0, SCOUT_LIMITS.captionMax) ||
      `${league} report via San Diego Football Network.`,
    body,
    pullQuote: (input.pullQuote ?? '').trim().slice(0, SCOUT_LIMITS.pullQuoteMax),
    keyNumbers: sanitizeKeyNumbers(input.keyNumbers ?? []),
    sourceSummary: (input.sourceSummary ?? '').trim().slice(0, SCOUT_LIMITS.sourceSummaryMax),
    sources: sanitizeSources(input.sources ?? []),
    publishedAtIso: (input.publishedAtIso ?? '').trim().slice(0, SCOUT_LIMITS.publishedAtIsoMax),
  };
}

export async function createEditorialDraft(
  candidate: ScoutDraftCandidate,
  uid: string
): Promise<void> {
  const path = `${DRAFTS_COL}/${candidate.articleId}`;
  const ref = doc(db, DRAFTS_COL, candidate.articleId);
  const fields = buildSanitizedDraftFields({
    ...candidate,
    status: 'pending',
    publishedAtIso: '',
  });

  try {
    await setDoc(ref, {
      articleId: candidate.articleId,
      ...fields,
      createdBy: uid,
      updatedBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEditorialDraft(
  draft: EditorialDraftDoc,
  uid: string,
  syncPublished: boolean
): Promise<void> {
  const draftPath = `${DRAFTS_COL}/${draft.articleId}`;
  const fields = buildSanitizedDraftFields(draft);

  try {
    if (syncPublished && fields.status === 'approved') {
      const batch = writeBatch(db);
      const publishedAtIso = fields.publishedAtIso || new Date().toISOString();
      batch.update(doc(db, DRAFTS_COL, draft.articleId), {
        ...fields,
        publishedAtIso,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, PUBLISHED_COL, draft.articleId), {
        storyType: fields.storyType,
        league: fields.league,
        categories: fields.categories,
        kicker: fields.kicker,
        title: fields.title,
        deck: fields.deck,
        publishedAgo: fields.publishedAgo,
        readTime: fields.readTime,
        visualKey: fields.visualKey,
        imageUrl: fields.imageUrl,
        imageAlt: fields.imageAlt,
        caption: fields.caption,
        body: fields.body,
        pullQuote: fields.pullQuote,
        keyNumbers: fields.keyNumbers,
        sources: fields.sources,
        publishedAtIso,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    } else {
      await updateDoc(doc(db, DRAFTS_COL, draft.articleId), {
        ...fields,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, draftPath);
  }
}

export async function approveAndPublishDraft(
  draft: EditorialDraftDoc,
  uid: string,
  alreadyPublished: boolean
): Promise<void> {
  const nowIso = new Date().toISOString();
  const fields = buildSanitizedDraftFields({
    ...draft,
    status: 'approved',
    publishedAgo: formatEditorialDate(),
    publishedAtIso: draft.publishedAtIso || nowIso,
  });

  const batch = writeBatch(db);
  batch.update(doc(db, DRAFTS_COL, draft.articleId), {
    ...fields,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  });

  const publishedPayload = {
    storyType: fields.storyType,
    league: fields.league,
    categories: fields.categories,
    kicker: fields.kicker,
    title: fields.title,
    deck: fields.deck,
    publishedAgo: fields.publishedAgo,
    readTime: fields.readTime,
    visualKey: fields.visualKey,
    imageUrl: fields.imageUrl,
    imageAlt: fields.imageAlt,
    caption: fields.caption,
    body: fields.body,
    pullQuote: fields.pullQuote,
    keyNumbers: fields.keyNumbers,
    sources: fields.sources,
    publishedAtIso: fields.publishedAtIso || nowIso,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  const pubRef = doc(db, PUBLISHED_COL, draft.articleId);
  if (alreadyPublished) {
    batch.update(pubRef, publishedPayload);
  } else {
    batch.set(pubRef, {
      articleId: draft.articleId,
      ...publishedPayload,
      createdBy: uid,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${PUBLISHED_COL}/${draft.articleId}`);
  }
}

export async function unpublishDraft(draft: EditorialDraftDoc, uid: string): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, PUBLISHED_COL, draft.articleId));
  batch.update(doc(db, DRAFTS_COL, draft.articleId), {
    status: 'pending',
    publishedAtIso: '',
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${DRAFTS_COL}/${draft.articleId}`);
  }
}

export async function setDraftApprovalStatus(
  articleId: string,
  status: 'pending' | 'rejected',
  uid: string
): Promise<void> {
  const path = `${DRAFTS_COL}/${articleId}`;
  try {
    await updateDoc(doc(db, DRAFTS_COL, articleId), {
      status,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEditorialDraft(
  articleId: string,
  isPublished: boolean
): Promise<void> {
  const path = `${DRAFTS_COL}/${articleId}`;
  try {
    if (isPublished) {
      const batch = writeBatch(db);
      batch.delete(doc(db, PUBLISHED_COL, articleId));
      batch.delete(doc(db, DRAFTS_COL, articleId));
      await batch.commit();
    } else {
      await deleteDoc(doc(db, DRAFTS_COL, articleId));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface NewsScoutApiResponse {
  drafts: ScoutDraftCandidate[];
  groundingSources: ArticleSourceLink[];
  scannedAt: string;
  focus: ScoutFocus;
}

export async function triggerFootballNewsScout(params: {
  focus: ScoutFocus;
  customTopic?: string;
  count: number;
  existingTitles: string[];
}): Promise<NewsScoutApiResponse> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('You must be signed in as the administrator to run the News Scout.');
  }
  const idToken = await currentUser.getIdToken();

  const res = await fetch('/api/admin/news-scout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(params),
  });

  const payload = (await res.json().catch(() => ({}))) as NewsScoutApiResponse & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(payload.error || `News Scout failed (HTTP ${res.status}).`);
  }
  return payload;
}
