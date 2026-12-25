import { useState } from 'react';
import { Check, Mail } from 'lucide-react';
import { subscribeToNewsletter } from '../services/newsletterStore';
import {
  NEWSLETTER_CADENCE_OPTIONS,
  validateNewsletterEmail,
  type NewsletterCadence,
  type NewsletterSource,
} from '../utils/newsletterValidation';

interface NewsletterSignupCardProps {
  variant: 'rail' | 'footer';
  source: NewsletterSource;
}

export function NewsletterSignupCard({ variant, source }: NewsletterSignupCardProps) {
  const [email, setEmail] = useState('');
  const [cadence, setCadence] = useState<NewsletterCadence>('both');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedEmail, setConfirmedEmail] = useState<string | null>(null);
  const [alreadySubscribed, setAlreadySubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const check = validateNewsletterEmail(email);
    if (!check.valid) {
      setErrorMsg(check.error ?? 'Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await subscribeToNewsletter({
        email: check.email,
        cadence,
        source,
      });
      setConfirmedEmail(res.email);
      setAlreadySubscribed(res.alreadySubscribed);
      setEmail('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (/quota exceeded/i.test(msg)) {
        setErrorMsg('Daily signup limit reached. Please try again tomorrow.');
      } else {
        setErrorMsg('Unable to complete signup right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (variant === 'footer') {
    return (
      <section
        aria-label="San Diego Football Updates newsletter signup"
        className="w-full rounded-lg border border-white/12 bg-white/5 p-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-white">
              <Mail className="w-4 h-4 text-[#f5c542] shrink-0" aria-hidden="true" />
              <h2 className="text-[15px] font-bold tracking-tight font-body">
                San Diego Football Updates
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#b7bbc0]">
              Get weekly San Diego football recaps and game-day score alerts delivered straight to your inbox.
            </p>
          </div>

          {confirmedEmail ? (
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-white bg-emerald-700/80 border border-emerald-500/40 rounded-md px-3.5 py-2 shrink-0">
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {alreadySubscribed
                  ? `${confirmedEmail} is already subscribed to San Diego Football Updates.`
                  : `Subscribed ${confirmedEmail} to San Diego Football Updates.`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmedEmail(null);
                  setAlreadySubscribed(false);
                  setErrorMsg(null);
                }}
                className="underline text-emerald-100 hover:text-white font-semibold cursor-pointer"
              >
                Add another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto shrink-0">
              <div
                role="group"
                aria-label="Alert frequency"
                className="inline-flex items-center rounded-md bg-black/25 p-0.5 shrink-0"
              >
                {NEWSLETTER_CADENCE_OPTIONS.map((opt) => {
                  const active = cadence === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCadence(opt.id)}
                      className={`px-2.5 py-1.5 rounded text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                        active
                          ? 'bg-white text-[#151617]'
                          : 'text-[#c9cccf] hover:text-white'
                      }`}
                    >
                      {opt.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 min-w-0">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Enter your email"
                  aria-label="Email address for San Diego Football Updates"
                  maxLength={160}
                  className="w-full sm:w-56 rounded-md border border-white/20 bg-[#1c1d1f] px-3 py-2 text-xs text-white placeholder:text-[#8e939a] focus:outline-none focus:ring-2 focus:ring-white/30"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-md bg-[#663333] hover:bg-[#7d3f3f] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Joining...' : 'Subscribe'}
                </button>
              </div>
            </form>
          )}
        </div>
        {errorMsg && (
          <p role="alert" className="mt-2 text-xs text-[#fca5a5]">
            {errorMsg}
          </p>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="San Diego Football Updates newsletter signup"
      className="espn-card overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[#e9eaec] flex items-center justify-between gap-2">
        <h2 className="text-[14px] font-bold tracking-tight text-[#151617] font-body">
          San Diego Football Updates
        </h2>
        <Mail className="w-3.5 h-3.5 text-[#663333] shrink-0" aria-hidden="true" />
      </div>

      <div className="p-4 space-y-3">
        <p className="text-xs leading-relaxed text-[#595c60]">
          Weekly county roundups and game-day score alerts across Prep, SDSU, USD, IFL, WNFC &amp; JuCo football.
        </p>

        {confirmedEmail ? (
          <div className="rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-xs text-emerald-900 space-y-2">
            <div className="flex items-start gap-2">
              <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="font-semibold">
                  {alreadySubscribed ? 'Already subscribed' : 'You’re on the list'}
                </div>
                <div className="text-emerald-800 break-all mt-0.5">{confirmedEmail}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setConfirmedEmail(null);
                setAlreadySubscribed(false);
                setErrorMsg(null);
              }}
              className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
            >
              Subscribe another email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
            <div
              role="group"
              aria-label="Update cadence"
              className="grid grid-cols-3 gap-1 rounded-md bg-[#f2f3f5] p-0.5"
            >
              {NEWSLETTER_CADENCE_OPTIONS.map((opt) => {
                const active = cadence === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCadence(opt.id)}
                    className={`py-1 px-1.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-[#151617] shadow-xs'
                        : 'text-[#595c60] hover:text-[#151617]'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="you@example.com"
                aria-label="Email address for San Diego Football Updates"
                maxLength={160}
                className="w-full rounded-md border border-[#dcdee0] bg-white px-3 py-2 text-xs text-[#151617] placeholder:text-[#8e939a] focus:outline-none focus:ring-2 focus:ring-[#663333]/25"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2 px-3 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Subscribing...' : 'Subscribe'}
              </button>
            </div>

            {errorMsg && (
              <p role="alert" className="text-[11px] text-red-700 font-medium">
                {errorMsg}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
