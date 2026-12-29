import { useEffect, useRef } from 'react';
import { ExternalLink, Film } from 'lucide-react';
import type { MediaVideo } from '../types';

declare global {
  interface Window {
    instgrm?: {
      Embeds?: {
        process: () => void;
      };
    };
  }
}

const INSTAGRAM_EMBED_SCRIPT_ID = 'instagram-embed-script';
const INSTAGRAM_EMBED_SCRIPT_SRC = 'https://www.instagram.com/embed.js';

function isValidInstagramUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      (parsed.hostname === 'www.instagram.com' || parsed.hostname === 'instagram.com')
    );
  } catch {
    return false;
  }
}

interface HighlightVideoCardProps {
  video: MediaVideo;
  compact?: boolean;
  className?: string;
}

export function HighlightVideoCard({
  video,
  compact = false,
  className = '',
}: HighlightVideoCardProps) {
  const embedContainerRef = useRef<HTMLDivElement | null>(null);
  const isInstagram = video.embedType === 'instagram' && isValidInstagramUrl(video.url);

  useEffect(() => {
    if (!isInstagram || !embedContainerRef.current) return;
    const container = embedContainerRef.current;
    container.replaceChildren();

    const blockquote = document.createElement('blockquote');
    blockquote.className = 'instagram-media';
    blockquote.setAttribute('data-instgrm-captioned', '');
    blockquote.setAttribute('data-instgrm-permalink', video.url);
    blockquote.setAttribute('data-instgrm-version', '14');
    blockquote.style.background = '#FFF';
    blockquote.style.border = '0';
    blockquote.style.borderRadius = '6px';
    blockquote.style.boxShadow =
      '0 0 1px 0 rgba(0,0,0,0.45), 0 1px 10px 0 rgba(0,0,0,0.12)';
    blockquote.style.margin = '0 auto';
    blockquote.style.maxWidth = '540px';
    blockquote.style.minWidth = '280px';
    blockquote.style.padding = '0';
    blockquote.style.width = '100%';

    const inner = document.createElement('div');
    inner.style.padding = '20px 16px';
    inner.style.textAlign = 'center';

    const link = document.createElement('a');
    link.href = video.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'View this post on Instagram (@sandiegofootballnetwork)';
    link.style.color = '#663333';
    link.style.fontFamily = 'inherit';
    link.style.fontSize = '14px';
    link.style.fontWeight = '600';
    link.style.textDecoration = 'none';

    inner.appendChild(link);
    blockquote.appendChild(inner);
    container.appendChild(blockquote);

    const processEmbeds = () => {
      window.instgrm?.Embeds?.process();
    };

    if (window.instgrm?.Embeds?.process) {
      processEmbeds();
    } else {
      let script = document.getElementById(
        INSTAGRAM_EMBED_SCRIPT_ID
      ) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = INSTAGRAM_EMBED_SCRIPT_ID;
        script.async = true;
        script.src = INSTAGRAM_EMBED_SCRIPT_SRC;
        document.body.appendChild(script);
      }
      script.addEventListener('load', processEmbeds, { once: true });
    }

    return () => {
      container.replaceChildren();
    };
  }, [isInstagram, video.url]);

  return (
    <section
      className={`rounded-lg border border-[#dcdee0] bg-[#f8f9fa] overflow-hidden w-full ${className}`}
      aria-label={video.title}
    >
      <div
        className={`bg-[#2b2c2d] text-white border-b border-[#663333] flex flex-wrap items-center justify-between gap-2 ${
          compact ? 'px-4 py-2.5' : 'px-4 sm:px-5 py-3'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Film
            className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-[#f5c542] shrink-0`}
          />
          {compact ? (
            <h3 className="text-xs sm:text-[13px] font-bold tracking-tight font-body truncate">
              {video.title}
            </h3>
          ) : (
            <h2 className="text-sm sm:text-[15px] font-bold tracking-tight font-body truncate">
              {video.title}
            </h2>
          )}
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {video.duration && (
            <span
              className={`${
                compact ? 'text-[11px]' : 'text-xs'
              } font-semibold text-[#f5c542] tabular-nums`}
            >
              {video.duration}
            </span>
          )}
          {isInstagram && (
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/90 hover:text-[#f5c542] transition-colors whitespace-nowrap"
            >
              Watch on Instagram
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {isInstagram ? (
        <div
          ref={embedContainerRef}
          className="w-full flex justify-center py-4 px-3 bg-[#f4f5f7] min-h-[340px]"
        />
      ) : (
        <div className="bg-black">
          <video
            key={video.url}
            src={video.url}
            poster={video.poster}
            controls
            playsInline
            preload="metadata"
            className="block w-full aspect-video bg-black object-cover"
          />
        </div>
      )}

      <div
        className={`bg-white border-t border-[#e4e6e8] text-[#595c60] ${
          compact
            ? 'px-3.5 py-2.5 text-[11px] leading-snug'
            : 'px-4 sm:px-5 py-3 text-xs leading-relaxed'
        }`}
      >
        {video.caption}
      </div>
    </section>
  );
}
