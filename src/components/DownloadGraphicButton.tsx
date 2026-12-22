import { useState } from 'react';
import { Check, Download } from 'lucide-react';
import type { GraphicFormat } from '../utils/graphicExport';

interface DownloadGraphicButtonProps {
  onDownload: (format: GraphicFormat) => Promise<string>;
  defaultFormat?: GraphicFormat;
  showFormatToggle?: boolean;
  variant?: 'light' | 'dark' | 'accent';
  compact?: boolean;
  label?: string;
  ariaLabel?: string;
}

const FORMAT_OPTIONS: { id: GraphicFormat; label: string }[] = [
  { id: '1080x1080', label: '1080×1080' },
  { id: '1080x1350', label: '1080×1350' },
];

export function DownloadGraphicButton({
  onDownload,
  defaultFormat = '1080x1080',
  showFormatToggle = false,
  variant = 'light',
  compact = false,
  label = 'Download Graphic',
  ariaLabel,
}: DownloadGraphicButtonProps) {
  const [format, setFormat] = useState<GraphicFormat>(defaultFormat);
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  const handleClick = async () => {
    if (status === 'busy') return;
    setStatus('busy');
    try {
      await onDownload(format);
      setStatus('done');
      window.setTimeout(() => setStatus('idle'), 2200);
    } catch {
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 2200);
    }
  };

  const btnColors =
    variant === 'dark'
      ? status === 'done'
        ? 'bg-emerald-600 text-white'
        : 'bg-white/15 hover:bg-white/25 text-white'
      : variant === 'accent'
        ? status === 'done'
          ? 'bg-emerald-700 text-white'
          : 'bg-[#663333] hover:bg-[#4f2525] text-white'
        : status === 'done'
          ? 'bg-emerald-700 text-white'
          : 'bg-[#f2f3f5] hover:bg-[#663333] text-[#151617] hover:text-white';

  const padClass = compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs';

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 max-w-full">
      {showFormatToggle && (
        <div
          role="group"
          aria-label="Graphic dimensions"
          className={`inline-flex items-center rounded-md p-0.5 shrink-0 ${
            variant === 'dark' ? 'bg-white/10' : 'bg-[#f2f3f5]'
          }`}
        >
          {FORMAT_OPTIONS.map((opt) => {
            const active = format === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFormat(opt.id)}
                className={`px-2 py-1 rounded text-[11px] font-mono-num font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? variant === 'dark'
                      ? 'bg-white text-[#151617]'
                      : 'bg-white text-[#151617] shadow-xs'
                    : variant === 'dark'
                      ? 'text-white/75 hover:text-white'
                      : 'text-[#595c60] hover:text-[#151617]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        disabled={status === 'busy'}
        onClick={handleClick}
        aria-label={ariaLabel ?? `${label} (${format})`}
        title={`Export ${format.replace('x', '×')} PNG for Instagram Stories, X, and Threads`}
        className={`inline-flex items-center gap-1.5 rounded-md font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${padClass} ${btnColors}`}
      >
        {status === 'done' ? (
          <>
            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Saved PNG</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {status === 'busy'
                ? 'Creating...'
                : status === 'error'
                  ? 'Try Again'
                  : label}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
