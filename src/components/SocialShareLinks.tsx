import { buildFacebookShareUrl, buildXShareUrl, type SharePayload } from '../utils/shareUtils';
import { SocialIcon } from './SocialLinks';

interface SocialShareLinksProps {
  payload: SharePayload;
  variant?: 'light' | 'dark';
  compact?: boolean;
  iconOnly?: boolean;
}

function FacebookIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.2-1.5 1.5-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.3v3H10v8h3.5z" />
    </svg>
  );
}

export function SocialShareLinks({
  payload,
  variant = 'light',
  compact = false,
  iconOnly = false,
}: SocialShareLinksProps) {
  const fbUrl = buildFacebookShareUrl(payload.url);
  const xUrl = buildXShareUrl(payload);

  const colorClass =
    variant === 'dark'
      ? 'bg-white/15 hover:bg-white/25 text-white'
      : 'bg-[#f2f3f5] hover:bg-[#e5e7ea] text-[#151617]';

  const padClass = iconOnly
    ? compact
      ? 'p-1.5'
      : 'p-2'
    : compact
      ? 'px-2.5 py-1 text-[11px]'
      : 'px-3 py-1.5 text-xs';

  const iconSize = compact ? 'w-3.5 h-3.5' : 'w-3.5 h-3.5';

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <a
        href={fbUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={`Share on Facebook: ${payload.title}`}
        aria-label={`Share on Facebook: ${payload.title}`}
        className={`inline-flex items-center gap-1.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${padClass} ${colorClass}`}
      >
        <FacebookIcon className={`${iconSize} shrink-0 text-[#1877F2] ${variant === 'dark' ? 'text-white' : ''}`} />
        {!iconOnly && <span>Facebook</span>}
      </a>

      <a
        href={xUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={`Share on X: ${payload.title}`}
        aria-label={`Share on X: ${payload.title}`}
        className={`inline-flex items-center gap-1.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${padClass} ${colorClass}`}
      >
        <SocialIcon id="x" className={`${compact ? 'w-3 h-3' : 'w-3 h-3'} shrink-0`} />
        {!iconOnly && <span>X</span>}
      </a>
    </div>
  );
}
