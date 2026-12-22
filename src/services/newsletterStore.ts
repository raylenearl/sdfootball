import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  createSubscriberDocId,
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
