import { useEffect, useRef } from 'react';

export const ADSENSE_CLIENT_ID = 'ca-pub-7599205605454488';
export const ADSENSE_HEADER_SLOT_ID = '3885280705';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface HeaderAdBannerProps {
  /** Numeric Google AdSense ad unit slot ID (`data-ad-slot`). Defaults to `sdfootball-banner-ad`. */
  slotId?: string;
}

/**
 * Single responsive Google AdSense banner (`sdfootball-banner-ad`) rendered below the main header.
 */
export function HeaderAdBanner({ slotId }: HeaderAdBannerProps) {
  const envSlot = (import.meta.env.VITE_ADSENSE_HEADER_SLOT ?? '').trim();
  const resolvedSlot = (slotId ?? '').trim() || envSlot || ADSENSE_HEADER_SLOT_ID;
  const isValidSlot = /^\d+$/.test(resolvedSlot);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!isValidSlot || pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore errors if an ad blocker prevents adsbygoogle from initializing.
    }
  }, [isValidSlot]);

  if (!isValidSlot) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 pt-3 sm:pt-4 flex justify-center"
    >
      <div className="w-full flex justify-center">
        {/* sdfootball-banner-ad */}
        <ins
          className="adsbygoogle block w-full mx-auto text-center"
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={resolvedSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
