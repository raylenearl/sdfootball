import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';

interface CopyLinkButtonProps {
  url: string;
  label?: string;
  variant?: 'light' | 'dark';
}

export function CopyLinkButton({
  url,
  label = 'Copy Link',
  variant = 'light',
}: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const colorClass =
    variant === 'dark'
      ? copied
        ? 'bg-white text-[#151617]'
        : 'bg-white/15 hover:bg-white/25 text-white'
      : copied
        ? 'bg-[#15803d] text-white'
        : 'bg-[#f2f3f5] text-[#151617] hover:bg-[#e5e7ea]';

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copy link: ${url}`}
      aria-label={copied ? `Copied ${url}` : `${label}: ${url}`}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${colorClass}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
