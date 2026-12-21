import { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  onClose: () => void;
}

export function PrivacyPolicyModal({ onClose }: PrivacyPolicyModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-heading"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white rounded-xl border border-[#dcdee0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-[#2b2c2d] text-white border-b border-black/20">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#d6d9dc]" aria-hidden="true" />
            <h2
              id="privacy-policy-heading"
              className="font-display text-xl font-bold tracking-tight uppercase"
            >
              Privacy Policy &amp; Advertising Disclosure
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Privacy Policy"
            className="p-1.5 rounded-md text-[#c9cccf] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 text-[13.5px] leading-relaxed text-[#2b2c2d]">
          <p className="text-xs text-[#767a80]">
            Effective Date: December 2026 · San Diego Football Network (sdfootball.net)
          </p>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-[#151617]">
              1. Information We Collect
            </h3>
            <p>
              San Diego Football Network stores your optional site preferences—such as pinned
              favorite teams, saved articles, and cached scoreboard updates—locally in your
              browser using localStorage. We do not sell your personal information.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-[#151617]">
              2. Google AdSense &amp; Third-Party Advertising Cookies
            </h3>
            <p>
              We use Google AdSense to display advertisements on{' '}
              <span className="font-medium">sdfootball.net</span>. Third-party vendors,
              including Google, use cookies to serve ads based on your prior visits to this
              website or other websites across the internet.
            </p>
            <p>
              Google&apos;s use of advertising cookies enables it and its partners to serve
              ads to you based on your visits to San Diego Football Network and/or other
              sites. You may opt out of personalized advertising at any time by visiting{' '}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#663333] underline hover:text-[#4f2525] font-medium"
              >
                Google Ads Settings
              </a>{' '}
              or learn more about how Google uses data at{' '}
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#663333] underline hover:text-[#4f2525] font-medium"
              >
                Google Advertising Policies
              </a>
              . You can also opt out of third-party vendors&apos; use of cookies for
              personalized advertising at{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#663333] underline hover:text-[#4f2525] font-medium"
              >
                www.aboutads.info
              </a>
              .
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-[#151617]">
              3. External Links &amp; Live Data
            </h3>
            <p>
              Our site links to official social profiles, archived blog posts, and live
              college and professional football score feeds. We are not responsible for the
              privacy practices of external websites.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-sm font-bold text-[#151617]">4. Contact</h3>
            <p>
              For privacy or advertising inquiries regarding San Diego Football Network,
              contact us at{' '}
              <a
                href="mailto:sdfootballnetwork@gmail.com"
                className="text-[#663333] underline hover:text-[#4f2525] font-medium"
              >
                sdfootballnetwork@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
