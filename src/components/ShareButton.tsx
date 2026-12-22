import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { triggerNativeShare, type SharePayload } from '../utils/shareUtils';

interface ShareButtonProps {
  payload: SharePayload;
  label?: string;
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function ShareButton({
  payload,
  label = 'Share',
  variant = 'light',
  compact = false,
}: ShareButtonProps) {
  const [feedback, setFeedback] = useState<'idle' | 'shared' | 'copied'>('idle');

  const handleShare = async () => {
    const outcome = await triggerNativeShare(payload);
    if (outcome.status === 'cancelled') return;
    setFeedback(outcome.status);
    window.setTimeout(() => setFeedback('idle'), 2000);
  };

  const active = feedback !== 'idle';
  const colorClass =
    variant === 'dark'
      ? active
        ? 'bg-white text-[#151617]'
        : 'bg-white/15 hover:bg-white/25 text-white'
      : active
        ? 'bg-[#663333] text-white'
        : 'bg-[#f2f3f5] text-[#151617] hover:bg-[#e5e7ea]';

  const padClass = compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs';
  const textLabel =
    feedback === 'shared' ? 'Shared' : feedback === 'copied' ? 'Copied' : label;

  return (
    <button
      type="button"
      onClick={handleShare}
      title={`Share: ${payload.title}`}
      aria-label={`${label}: ${payload.title}`}
      className={`inline-flex items-center gap-1.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${padClass} ${colorClass}`}
    >
      {active ? (
        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{textLabel}</span>
    </button>
  );
}
