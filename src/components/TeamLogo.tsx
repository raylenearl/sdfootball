import { useState } from 'react';
import { TEAM_CODE_LOGO_PATHS, TEAM_LOGO_PATHS } from '../data/sdSportsData';
import type { TeamId } from '../types';

interface TeamLogoProps {
  teamId?: TeamId;
  code: string;
  color: string;
  logoUrl?: string;
  accentColor?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<NonNullable<TeamLogoProps['size']>, string> = {
  xs: 'w-5 h-5',
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
};

const MONOGRAM_TEXT_CLASSES: Record<
  NonNullable<TeamLogoProps['size']>,
  { short: string; three: string; four: string }
> = {
  xs: { short: 'text-[8.5px]', three: 'text-[7.5px]', four: 'text-[6.5px]' },
  sm: { short: 'text-[10.5px]', three: 'text-[9.5px]', four: 'text-[8px]' },
  md: { short: 'text-[13px]', three: 'text-[11.5px]', four: 'text-[9.5px]' },
  lg: { short: 'text-[16px]', three: 'text-[13.5px]', four: 'text-[11.5px]' },
  xl: { short: 'text-[20px]', three: 'text-[17px]', four: 'text-[14.5px]' },
};

const LOGO_PAD_CLASSES: Record<NonNullable<TeamLogoProps['size']>, string> = {
  xs: 'p-[2px]',
  sm: 'p-[3px]',
  md: 'p-1',
  lg: 'p-1.5',
  xl: 'p-2',
};

export function TeamLogo({
  teamId,
  code,
  color,
  logoUrl,
  accentColor = '#ffffff',
  size = 'sm',
}: TeamLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const display = code.length > 4 ? code.slice(0, 3) : code;
  const sizeCls = SIZE_CLASSES[size];
  const textScale =
    display.length >= 4
      ? MONOGRAM_TEXT_CLASSES[size].four
      : display.length === 3
        ? MONOGRAM_TEXT_CLASSES[size].three
        : MONOGRAM_TEXT_CLASSES[size].short;
  const logoSrc =
    logoUrl ??
    (teamId ? TEAM_LOGO_PATHS[teamId] : undefined) ??
    TEAM_CODE_LOGO_PATHS[code];

  if (logoSrc && failedSrc !== logoSrc) {
    return (
      <span
        className={`relative inline-flex items-center justify-center rounded-md shrink-0 overflow-hidden select-none bg-white ring-1 ring-black/10 shadow-[0_1px_2px_rgba(0,0,0,0.06)] ${sizeCls} ${LOGO_PAD_CLASSES[size]}`}
      >
        <img
          src={logoSrc}
          alt={`${code} logo`}
          onError={() => setFailedSrc(logoSrc)}
          className="w-full h-full object-contain"
        />
      </span>
    );
  }

  const getSecondary = (id?: TeamId) => {
    switch (id) {
      case 'sdsu-fb':
        return '#D4AF37';
      case 'usd-fb':
        return '#75B2DD';
      case 'strike-force':
        return '#FDB927';
      case 'rebellion':
        return '#F59E0B';
      case 'swc-fb':
        return '#FFC72C';
      case 'mesa-fb':
        return '#38BDF8';
      case 'grossmont-fb':
        return '#FFC72C';
      case 'palomar-fb':
        return '#EF4444';
      default:
        return accentColor;
    }
  };

  const stripe = getSecondary(teamId);

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-md shrink-0 overflow-hidden select-none font-display font-extrabold ${sizeCls}`}
      style={{
        backgroundColor: color,
        color: '#ffffff',
        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.16)',
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        className="absolute inset-0 w-full h-full opacity-90"
        fill="none"
      >
        <path d="M0 29L36 22V36H0V29Z" fill={stripe} fillOpacity="0.28" />
        <path d="M0 32L36 27V36H0V32Z" fill={stripe} fillOpacity="0.65" />
      </svg>
      <span
        className={`relative z-10 px-[1px] leading-none tracking-normal text-center ${textScale}`}
        style={{ textShadow: '0 1px 1px rgba(0,0,0,0.35)' }}
      >
        {display}
      </span>
    </span>
  );
}
