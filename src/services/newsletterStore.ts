import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  createSubscriberDocId,
  isValidSubscriberDocId,
  validateNewsletterEmail,
  type NewsletterCadence,
  type NewsletterSource,
} from '../utils/newsletterValidation';
import { safeReadStorage, safeWriteStorage } from '../utils/sportsLogic';

const NEWSLETTER_COL = 'newsletterSubscribers';
const SUBSCRIBED_STORAGE_KEY = 'sdfn-newsletter-subscribed-v1';

export interface NewsletterSubscribeInput {
  email: string;
  cadence: NewsletterCadence;
  source: NewsletterSource;
}

export interface NewsletterSubscribeResult {
  alreadySubscribed: boolean;
  email: string;
  cadence: NewsletterCadence;
}

export interface NewsletterSubscriberDoc {
  subscriberId: string;
  email: string;
  cadence: NewsletterCadence;
  source: NewsletterSource;
  createdAtIso: string | null;
}

export function readSubscribedEmails(): string[] {
  return safeReadStorage<string[]>(SUBSCRIBED_STORAGE_KEY, []);
}

export async function subscribeToNewsletter(
  input: NewsletterSubscribeInput
): Promise<NewsletterSubscribeResult> {
  const check = validateNewsletterEmail(input.email);
  if (!check.valid) {
    throw new Error(check.error ?? 'Enter a valid email address.');
  }

  const existing = readSubscribedEmails();
  if (existing.includes(check.email)) {
    return {
      alreadySubscribed: true,
      email: check.email,
      cadence: input.cadence,
    };
  }

  const subscriberId = createSubscriberDocId();
  const path = `${NEWSLETTER_COL}/${subscriberId}`;

  try {
    await setDoc(doc(db, NEWSLETTER_COL, subscriberId), {
      subscriberId,
      email: check.email,
      cadence: input.cadence,
      source: input.source,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  safeWriteStorage(SUBSCRIBED_STORAGE_KEY, [check.email, ...existing].slice(0, 20));

  return {
    alreadySubscribed: false,
    email: check.email,
    cadence: input.cadence,
  };
}

export async function fetchNewsletterSubscribers(
  maxDocs = 250
): Promise<NewsletterSubscriberDoc[]> {
  const boundedLimit = Math.max(1, Math.min(250, Math.floor(maxDocs)));
  try {
    const q = query(
      collection(db, NEWSLETTER_COL),
      orderBy('createdAt', 'desc'),
      limit(boundedLimit)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const rawCreated = data.createdAt;
      let createdAtIso: string | null = null;
      if (rawCreated instanceof Timestamp) {
        createdAtIso = rawCreated.toDate().toISOString();
      } else if (
        rawCreated &&
        typeof rawCreated === 'object' &&
        'toDate' in rawCreated &&
        typeof (rawCreated as { toDate: () => Date }).toDate === 'function'
      ) {
        createdAtIso = (rawCreated as { toDate: () => Date }).toDate().toISOString();
      }
      const cadence: NewsletterCadence =
        data.cadence === 'weekly' || data.cadence === 'gameday' || data.cadence === 'both'
          ? data.cadence
          : 'both';
      const source: NewsletterSource =
        data.source === 'footer' ? 'footer' : 'right_rail';
      return {
        subscriberId: typeof data.subscriberId === 'string' ? data.subscriberId : docSnap.id,
        email: typeof data.email === 'string' ? data.email : '',
        cadence,
        source,
        createdAtIso,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, NEWSLETTER_COL);
  }
}

export async function deleteNewsletterSubscriber(subscriberId: string): Promise<void> {
  if (!isValidSubscriberDocId(subscriberId)) {
    throw new Error('Invalid subscriber ID.');
  }
  const path = `${NEWSLETTER_COL}/${subscriberId}`;
  try {
    await deleteDoc(doc(db, NEWSLETTER_COL, subscriberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
