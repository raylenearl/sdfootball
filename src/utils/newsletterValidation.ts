export type NewsletterCadence = 'weekly' | 'gameday' | 'both';
export type NewsletterSource = 'right_rail' | 'footer';

export const NEWSLETTER_EMAIL_MIN_LENGTH = 5;
export const NEWSLETTER_EMAIL_MAX_LENGTH = 160;
export const NEWSLETTER_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SUBSCRIBER_ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;

export const NEWSLETTER_CADENCE_OPTIONS: {
  id: NewsletterCadence;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'both', label: 'Weekly + Game-Day', shortLabel: 'Both' },
  { id: 'weekly', label: 'Weekly Recap', shortLabel: 'Weekly' },
  { id: 'gameday', label: 'Game-Day Alerts', shortLabel: 'Game-Day' },
];

export interface EmailValidationResult {
  valid: boolean;
  email: string;
  error?: string;
}

export function normalizeNewsletterEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateNewsletterEmail(raw: string): EmailValidationResult {
  const email = normalizeNewsletterEmail(raw);
  if (!email) {
    return { valid: false, email, error: 'Enter your email address.' };
  }
  if (email.length < NEWSLETTER_EMAIL_MIN_LENGTH) {
    return { valid: false, email, error: 'Email address is too short.' };
  }
  if (email.length > NEWSLETTER_EMAIL_MAX_LENGTH) {
    return {
      valid: false,
      email,
      error: `Email must be ${NEWSLETTER_EMAIL_MAX_LENGTH} characters or fewer.`,
    };
  }
  if (!NEWSLETTER_EMAIL_PATTERN.test(email)) {
    return { valid: false, email, error: 'Enter a valid email address.' };
  }
  return { valid: true, email };
}

export function createSubscriberDocId(
  nowMs = Date.now(),
  randomPart = Math.random().toString(36).slice(2, 10)
): string {
  const cleanRand = randomPart.replace(/[^a-zA-Z0-9]/g, '') || 'sdfn';
  const id = `sub_${nowMs.toString(36)}_${cleanRand}`;
  return id.slice(0, 128);
}

export function isValidSubscriberDocId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && SUBSCRIBER_ID_PATTERN.test(id);
}
