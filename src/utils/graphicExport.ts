import { TEAM_CODE_LOGO_PATHS, TEAM_LOGO_PATHS } from '../data/sdSportsData';
import type { Article, Game, StatComparison, Team } from '../types';
import type { LiveGameSummary, LiveLeader } from './liveScoreSync';
import { formatLeagueDisplayLabel, getLeagueBadgeLabel } from './sportsLogic';

export type GraphicFormat = '1080x1080' | '1080x1350';

export interface GraphicLogoBadge {
  code: string;
  label: string;
  logoSrc: string;
}

const ARTICLE_GRAPHIC_BADGE_CODES: Record<string, { code: string; label: string }[]> = {
  'hero-sd-bowls': [
    { code: 'STAN', label: 'Stanford Cardinal' },
    { code: 'ORST', label: 'Oregon State Beavers' },
    { code: 'DUKE', label: 'Duke Blue Devils' },
    { code: 'ARIZ', label: 'Arizona Wildcats' },
  ],
  'sdfn-cif-state': [
    { code: 'SAINTS', label: 'St. Augustine Saints' },
    { code: 'CCHS', label: 'Cathedral Catholic Dons' },
  ],
  'nfl-week15-recap': [
    { code: 'CAR', label: 'Carolina Panthers' },
    { code: 'BUF', label: 'Buffalo Bills' },
    { code: 'DET', label: 'Detroit Lions' },
    { code: 'SF', label: 'San Francisco 49ers' },
  ],
  'nfl-week16-recap': [
    { code: 'BUF', label: 'Buffalo Bills' },
    { code: 'CHI', label: 'Chicago Bears' },
    { code: 'DET', label: 'Detroit Lions' },
    { code: 'KC', label: 'Kansas City Chiefs' },
  ],
  'poinsettia-bowl-recap': [
    { code: 'STAN', label: 'Stanford Cardinal' },
    { code: 'ORST', label: 'Oregon State Beavers' },
  ],
  'sdsu-hawaii-bowl-recap': [
    { code: 'SDSU', label: 'San Diego State Aztecs' },
    { code: 'UNLV', label: 'UNLV Rebels' },
  ],
};

const ARTICLE_GRAPHIC_TEAM_GROUPS: Record<string, { teamId: keyof typeof TEAM_LOGO_PATHS; code: string; label: string }[]> = {
  'juco-fb-night': [
    { teamId: 'swc-fb', code: 'SWC', label: 'Southwestern Jaguars' },
    { teamId: 'mesa-fb', code: 'MESA', label: 'San Diego Mesa Olympians' },
    { teamId: 'grossmont-fb', code: 'GC', label: 'Grossmont Griffins' },
    { teamId: 'palomar-fb', code: 'PAL', label: 'Palomar Comets' },
  ],
};

export function resolveArticleGraphicLogos(article: Article, team?: Team): GraphicLogoBadge[] {
  const group = ARTICLE_GRAPHIC_TEAM_GROUPS[article.visualKey];
  if (group) {
    return group
      .map((entry) => {
        const logoSrc = TEAM_LOGO_PATHS[entry.teamId];
        return logoSrc ? { code: entry.code, label: entry.label, logoSrc } : null;
      })
      .filter((item): item is GraphicLogoBadge => item !== null);
  }

  const featured = ARTICLE_GRAPHIC_BADGE_CODES[article.visualKey];
  if (featured) {
    return featured
      .map((entry) => {
        const logoSrc = TEAM_CODE_LOGO_PATHS[entry.code];
        return logoSrc ? { code: entry.code, label: entry.label, logoSrc } : null;
      })
      .filter((item): item is GraphicLogoBadge => item !== null);
  }

  const resolvedTeamId = team?.id ?? article.teamId;
  if (resolvedTeamId) {
    const logoSrc = TEAM_LOGO_PATHS[resolvedTeamId];
    if (logoSrc) {
      return [
        {
          code: team?.monogram ?? resolvedTeamId.toUpperCase().slice(0, 4),
          label: team?.shortName ?? resolvedTeamId,
          logoSrc,
        },
      ];
    }
  }

  return [];
}

export const GRAPHIC_DIMENSIONS: Record<
  GraphicFormat,
  { width: number; height: number; label: string; shortLabel: string }
> = {
  '1080x1080': {
    width: 1080,
    height: 1080,
    label: 'Square 1080×1080 (X / Threads / IG)',
    shortLabel: '1080×1080',
  },
  '1080x1350': {
    width: 1080,
    height: 1350,
    label: 'Portrait 1080×1350 (IG / Stories)',
    shortLabel: '1080×1350',
  },
};

export interface GameGraphicSpec {
  format: GraphicFormat;
  width: number;
  height: number;
  filename: string;
  brandTag: string;
  badgeText: string;
  eventTitle: string;
  dateVenueLine: string;
  awayWon: boolean;
  homeWon: boolean;
  away: {
    code: string;
    name: string;
    record: string;
    score: string;
    color: string;
    logoSrc?: string;
  };
  home: {
    code: string;
    name: string;
    record: string;
    score: string;
    color: string;
    logoSrc?: string;
  };
  lineScoreHeaders: string[];
  awayLineScores: (number | string)[];
  homeLineScores: (number | string)[];
  topPerformerLabel: string;
  topPerformerLine: string;
  topPerformerName: string;
  topPerformerTeamCode: string;
  topPerformerStatLine: string;
  topPerformersMode: 'teams' | 'leaders' | 'single';
  teamLeaders: { teamCode: string; leaders: LiveLeader[] }[];
  liveLeaders: LiveLeader[];
  teamStats: StatComparison[];
  teamStatsTitle: string;
  headlineNote: string;
  footerLeft: string;
  footerRight: string;
}

export interface ArticleGraphicSpec {
  format: GraphicFormat;
  width: number;
  height: number;
  filename: string;
  brandTag: string;
  featureLogos: GraphicLogoBadge[];
  leagueBadge: string;
  kicker: string;
  title: string;
  deck: string;
  publishedAgo: string;
  readTime: string;
  imageUrl?: string;
  accentColor: string;
  bgGradient: [string, string];
  keyNumbers: { label: string; value: string }[];
  footerLeft: string;
  footerRight: string;
}

function sanitizeFilenameSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 56) || 'update'
  );
}

export function buildGameGraphicSpec(
  game: Game,
  format: GraphicFormat = '1080x1080',
  summary?: LiveGameSummary | null
): GameGraphicSpec {
  const dims = GRAPHIC_DIMENSIONS[format];
  const isTall = format === '1080x1350';
  const awayScoreNum = game.away.score ?? 0;
  const homeScoreNum = game.home.score ?? 0;
  const hasFinalScores =
    game.status === 'final' && game.away.score !== null && game.home.score !== null;
  const awayWon = hasFinalScores && awayScoreNum > homeScoreNum;
  const homeWon = hasFinalScores && homeScoreNum > awayScoreNum;

  const awayLogoSrc =
    game.away.logoUrl ??
    (game.away.teamId ? TEAM_LOGO_PATHS[game.away.teamId] : undefined) ??
    TEAM_CODE_LOGO_PATHS[game.away.code];
  const homeLogoSrc =
    game.home.logoUrl ??
    (game.home.teamId ? TEAM_LOGO_PATHS[game.home.teamId] : undefined) ??
    TEAM_CODE_LOGO_PATHS[game.home.code];

  const rawStats =
    summary && summary.statComparison.length > 0
      ? summary.statComparison
      : game.statComparison ?? [];
  const maxStats = isTall ? 5 : 4;
  const teamStats = rawStats.slice(0, maxStats).map((s) => ({
    ...s,
    awayShare: Math.max(8, Math.min(92, Number.isFinite(s.awayShare) ? s.awayShare : 50)),
  }));

  const rawTeamLeaders = summary?.teamLeaders?.filter((tl) => tl.leaders.length > 0) ?? [];
  const maxPerTeam = isTall ? 3 : teamStats.length > 0 ? 2 : 3;
  const teamLeaders = rawTeamLeaders.slice(0, 2).map((tl) => ({
    teamCode: tl.teamCode,
    leaders: tl.leaders.slice(0, maxPerTeam),
  }));

  const liveLeaders = (game.liveLeaders ?? []).slice(0, 3);
  const topPerformersMode: GameGraphicSpec['topPerformersMode'] =
    teamLeaders.length > 0 ? 'teams' : liveLeaders.length > 0 ? 'leaders' : 'single';

  const topPerformerLabel =
    topPerformersMode === 'teams'
      ? 'TOP PERFORMERS'
      : topPerformersMode === 'leaders'
        ? 'STAT LEADERS'
        : game.status === 'upcoming'
          ? 'PLAYER TO WATCH'
          : game.isNational || game.isSanDiegoEvent
            ? 'TOP PERFORMER'
            : 'SAN DIEGO SPOTLIGHT';

  return {
    format,
    width: dims.width,
    height: dims.height,
    filename: `sdfn-${sanitizeFilenameSlug(`${game.away.code}-at-${game.home.code}`)}-${format}.png`,
    brandTag: 'SAN DIEGO FOOTBALL NETWORK',
    badgeText: `${game.statusText.toUpperCase()} · ${getLeagueBadgeLabel(game).toUpperCase()}`,
    eventTitle: game.eventName
      ? game.eventName.toUpperCase()
      : `${game.away.code} AT ${game.home.code}`,
    dateVenueLine: `${game.dateLabel} · ${game.venueName} · ${game.network}`,
    awayWon,
    homeWon,
    away: {
      code: game.away.code,
      name: game.away.name,
      record: game.away.record,
      score: game.away.score !== null ? String(game.away.score) : '—',
      color: game.away.color,
      logoSrc: awayLogoSrc,
    },
    home: {
      code: game.home.code,
      name: game.home.name,
      record: game.home.record,
      score: game.home.score !== null ? String(game.home.score) : '—',
      color: game.home.color,
      logoSrc: homeLogoSrc,
    },
    lineScoreHeaders: game.periodHeaders ?? [],
    awayLineScores: game.away.lineScores ?? [],
    homeLineScores: game.home.lineScores ?? [],
    topPerformerLabel,
    topPerformerLine: `${game.topPerformer.name} (${game.topPerformer.teamCode}) — ${game.topPerformer.line}`,
    topPerformerName: game.topPerformer.name,
    topPerformerTeamCode: game.topPerformer.teamCode,
    topPerformerStatLine: game.topPerformer.line,
    topPerformersMode,
    teamLeaders,
    liveLeaders,
    teamStats,
    teamStatsTitle: game.status === 'upcoming' ? 'SEASON COMPARISON' : 'TEAM STATS',
    headlineNote: game.headlineNote,
    footerLeft: 'sdfootball.net',
    footerRight: '@sandiegofootballnetwork  ·  @sdfootball',
  };
}

export function buildArticleGraphicSpec(
  article: Article,
  team?: Team,
  format: GraphicFormat = '1080x1080'
): ArticleGraphicSpec {
  const dims = GRAPHIC_DIMENSIONS[format];
  const primary = team?.primaryColor ?? '#663333';
  const secondary = team?.secondaryColor ?? '#d4af37';

  return {
    format,
    width: dims.width,
    height: dims.height,
    filename: `sdfn-${sanitizeFilenameSlug(article.id)}-${format}.png`,
    brandTag: 'SAN DIEGO FOOTBALL NETWORK',
    featureLogos: resolveArticleGraphicLogos(article, team),
    leagueBadge: `${formatLeagueDisplayLabel(article.league).toUpperCase()} · ${article.publishedAgo.toUpperCase()}`,
    kicker: article.kicker,
    title: article.title,
    deck: article.deck,
    publishedAgo: article.publishedAgo,
    readTime: article.readTime,
    imageUrl: article.imageUrl,
    accentColor: secondary,
    bgGradient: ['#141618', primary],
    keyNumbers: (article.keyNumbers ?? []).slice(0, 4),
    footerLeft: 'sdfootball.net',
    footerRight: '@sandiegofootballnetwork  ·  @sdfootball',
  };
}

export function wrapWordsToLines(
  words: string[],
  measureWidth: (candidate: string) => number,
  maxWidth: number,
  maxLines: number
): string[] {
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (measureWidth(candidate) <= maxWidth || !current) {
      current = candidate;
    } else {
      if (lines.length + 1 >= maxLines) {
        let truncated = current;
        while (truncated.length > 4 && measureWidth(`${truncated}…`) > maxWidth) {
          truncated = truncated.slice(0, -1).trimEnd();
        }
        lines.push(`${truncated}…`);
        return lines;
      }
      lines.push(current);
      current = word;
    }
  }

  if (current) {
    if (lines.length >= maxLines) {
      let last = lines[lines.length - 1];
      while (last.length > 4 && measureWidth(`${last}…`) > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[lines.length - 1] = `${last}…`;
    } else {
      lines.push(current);
    }
  }

  return lines;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  return wrapWordsToLines(
    clean.split(' '),
    (candidate) => ctx.measureText(candidate).width,
    maxWidth,
    maxLines
  );
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImageSafe(src?: string): Promise<HTMLImageElement | null> {
  if (!src || typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    const timer = window.setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawTeamLogoBadge(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  code: string,
  color: string,
  x: number,
  y: number,
  size: number
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, size, size, 16);
  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const pad = size * 0.14;
    const avail = size - pad * 2;
    const scale = Math.min(avail / img.naturalWidth, avail / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = color || '#663333';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(size * 0.34)}px "Barlow Condensed", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code.slice(0, 4), x + size / 2, y + size / 2 + 2);
  }
  ctx.restore();
}

function parseVerticalAnchor(objectPosition?: string): number {
  if (!objectPosition) return 0.28;
  if (objectPosition.includes('object-top')) return 0;
  if (objectPosition.includes('object-bottom')) return 1;
  if (objectPosition.includes('object-center')) return 0.5;
  const pctMatch = objectPosition.match(/object-\[[^_]+_(\d+(?:\.\d+)?)%\]/);
  if (pctMatch) {
    const parsed = Number.parseFloat(pctMatch[1]);
    if (!Number.isNaN(parsed)) return Math.max(0, Math.min(1, parsed / 100));
  }
  return 0.28;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  verticalAnchor = 0.28
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) * verticalAnchor;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawLogoContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function drawFeatureLogoStrip(
  ctx: CanvasRenderingContext2D,
  logos: { badge: GraphicLogoBadge; img: HTMLImageElement | null }[],
  rightEdgeX: number,
  bottomEdgeY: number,
  size: number,
  gap: number
) {
  const valid = logos.filter((item) => item.img && item.img.naturalWidth > 0 && item.img.naturalHeight > 0);
  if (valid.length === 0) return;

  const totalW = valid.length * size + (valid.length - 1) * gap;
  const startX = rightEdgeX - totalW;
  const y = bottomEdgeY - size;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.42)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;

  valid.forEach((item, idx) => {
    const x = startX + idx * (size + gap);
    drawRoundedRect(ctx, x, y, size, size, Math.round(size * 0.16));
    ctx.fillStyle = 'rgba(255,255,255,0.97)';
    ctx.fill();
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const pad = size * 0.13;
    drawLogoContain(ctx, item.img!, x + pad, y + pad, size - pad * 2, size - pad * 2);
    ctx.restore();
  });
  ctx.restore();
}

function drawMastheadAndFooter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  brandTag: string,
  rightTag: string,
  footerLeft: string,
  footerRight: string
) {
  const padX = 64;

  // Top crimson stripe
  ctx.fillStyle = '#663333';
  ctx.fillRect(0, 0, width, 10);

  // Brand badge masthead
  ctx.save();
  ctx.font = 'italic 800 30px "Barlow Condensed", sans-serif';
  const badgeTextW = ctx.measureText(brandTag).width;
  const badgeW = badgeTextW + 36;
  drawRoundedRect(ctx, padX, 46, badgeW, 50, 6);
  ctx.fillStyle = '#663333';
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(brandTag, padX + 18, 72);
  const leftEndX = padX + badgeW;

  // Right league/status tag (shrink gracefully if long so it never collides with masthead badge)
  const maxRightW = Math.max(180, width - padX - leftEndX - 24);
  let tagSize = 20;
  ctx.font = `600 ${tagSize}px "IBM Plex Mono", monospace`;
  while (tagSize > 14 && ctx.measureText(rightTag).width > maxRightW) {
    tagSize -= 1;
    ctx.font = `600 ${tagSize}px "IBM Plex Mono", monospace`;
  }
  const fittedTag = wrapCanvasText(ctx, rightTag, maxRightW, 1)[0] ?? rightTag;
  ctx.fillStyle = '#d4af37';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(fittedTag, width - padX, 71);
  ctx.restore();

  // Footer hairline + copy
  const footerY = height - 88;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, footerY);
  ctx.lineTo(width - padX, footerY);
  ctx.stroke();

  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(footerLeft, padX, height - 46);

  ctx.font = '500 20px "DM Sans", sans-serif';
  ctx.fillStyle = '#a6abb1';
  ctx.textAlign = 'right';
  ctx.fillText(footerRight, width - padX, height - 46);
  ctx.restore();
}

async function triggerCanvasPngDownload(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 1)
  );
  if (!blob) {
    throw new Error('Failed to encode PNG graphic');
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function ensureReadableBarColor(hex: string, fallback: string): string {
  const clean = (hex || '').trim().replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(clean)) return fallback;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum >= 0.16) return `#${clean}`;
  // Lift very dark navy/black team colors so split comparison bars stay crisp on dark cards
  const lift = (c: number) => Math.min(255, Math.round(c + (255 - c) * 0.36));
  return `rgb(${lift(r)}, ${lift(g)}, ${lift(b)})`;
}

export async function renderGameGraphicCanvas(
  game: Game,
  format: GraphicFormat = '1080x1080',
  summary?: LiveGameSummary | null
): Promise<{ canvas: HTMLCanvasElement; spec: GameGraphicSpec }> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const spec = buildGameGraphicSpec(game, format, summary);
  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable');

  const { width, height } = spec;
  const padX = 64;
  const innerW = width - padX * 2;
  const isTall = format === '1080x1350';
  const hasStats = spec.teamStats.length > 0;
  const hasTeamLeaders = spec.topPerformersMode === 'teams';
  const compactMode = !isTall && (hasStats || hasTeamLeaders);
  const hasLineScore =
    spec.lineScoreHeaders.length > 0 &&
    spec.awayLineScores.length > 0 &&
    spec.homeLineScores.length > 0;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#131518');
  bg.addColorStop(0.55, '#1d2024');
  bg.addColorStop(1, '#26181b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric yard-line rules
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let y = 160; y < height - 100; y += 90) {
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(width - padX, y);
    ctx.stroke();
  }
  ctx.restore();

  const [awayImg, homeImg] = await Promise.all([
    loadImageSafe(spec.away.logoSrc),
    loadImageSafe(spec.home.logoSrc),
  ]);

  drawMastheadAndFooter(
    ctx,
    width,
    height,
    spec.brandTag,
    spec.badgeText,
    spec.footerLeft,
    spec.footerRight
  );

  // Event & Venue Header
  let cursorY = isTall ? 132 : compactMode ? 124 : 144;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `800 ${compactMode ? 42 : 48}px "Barlow Condensed", sans-serif`;
  ctx.fillStyle = '#ffffff';
  const eventLines = wrapCanvasText(ctx, spec.eventTitle, innerW, compactMode ? 1 : 2);
  for (const line of eventLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += compactMode ? 44 : 50;
  }

  ctx.font = `500 ${compactMode ? 19 : 21}px "DM Sans", sans-serif`;
  ctx.fillStyle = '#b4b8be';
  const metaLines = wrapCanvasText(ctx, spec.dateVenueLine, innerW, compactMode ? 1 : 2);
  for (const line of metaLines) {
    ctx.fillText(line, padX, cursorY + 2);
    cursorY += compactMode ? 24 : 28;
  }
  ctx.restore();

  // Scoreboard Matchup Container
  cursorY += compactMode ? 12 : isTall ? 20 : 18;
  const logoSize = compactMode ? 80 : isTall ? 100 : 108;
  const rowHeight = compactMode ? 102 : isTall ? 126 : 134;
  const boxH = rowHeight * 2 + 2;

  ctx.save();
  drawRoundedRect(ctx, padX, cursorY, innerW, boxH, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Center divider between away & home
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX + 28, cursorY + rowHeight + 1);
  ctx.lineTo(width - padX - 28, cursorY + rowHeight + 1);
  ctx.stroke();
  ctx.restore();

  const rows = [
    { data: spec.away, img: awayImg, won: spec.awayWon, y: cursorY },
    { data: spec.home, img: homeImg, won: spec.homeWon, y: cursorY + rowHeight + 2 },
  ];

  for (const row of rows) {
    const logoX = padX + 26;
    const logoY = row.y + (rowHeight - logoSize) / 2;
    drawTeamLogoBadge(ctx, row.img, row.data.code, row.data.color, logoX, logoY, logoSize);

    // Winner bar accent
    if (row.won) {
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(padX, row.y + 18, 6, rowHeight - 36);
    }

    const textX = logoX + logoSize + 24;
    const scoreX = width - padX - 28;
    const maxNameW = scoreX - textX - 138;

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const centerY = row.y + rowHeight / 2;

    ctx.font = `${row.won ? '800' : '700'} ${compactMode ? 36 : 42}px "Barlow Condensed", sans-serif`;
    ctx.fillStyle = row.won ? '#ffffff' : '#d2d5d9';
    const nameLines = wrapCanvasText(ctx, row.data.name, maxNameW, 1);
    ctx.fillText(nameLines[0] ?? row.data.code, textX, centerY - (row.data.record ? (compactMode ? 12 : 14) : 0));

    if (row.data.record) {
      ctx.font = `600 ${compactMode ? 18 : 20}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = '#9ca0a6';
      ctx.fillText(row.data.record, textX, centerY + (compactMode ? 19 : 22));
    }

    // Score numeral
    ctx.textAlign = 'right';
    ctx.font = `800 ${compactMode ? 76 : 92}px "Barlow Condensed", sans-serif`;
    ctx.fillStyle = row.won ? '#ffffff' : '#8e939a';
    ctx.fillText(row.data.score, scoreX, centerY + 3);
    ctx.restore();
  }

  cursorY += boxH + (compactMode ? 14 : 18);

  // Optional Quarter/Period Line Score Table
  if (hasLineScore) {
    const lsH = compactMode ? 94 : 108;
    ctx.save();
    drawRoundedRect(ctx, padX, cursorY, innerW, lsH, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cols = [...spec.lineScoreHeaders, 'T'];
    const colStart = padX + 196;
    const colStep = (innerW - 220) / cols.length;
    const hdrY = cursorY + (compactMode ? 22 : 25);
    const awayY = cursorY + (compactMode ? 52 : 58);
    const homeY = cursorY + (compactMode ? 78 : 88);

    ctx.font = `600 ${compactMode ? 16 : 18}px "IBM Plex Mono", monospace`;
    ctx.fillStyle = '#9ca0a6';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('LINE SCORE', padX + 22, hdrY);

    ctx.textAlign = 'center';
    cols.forEach((hdr, i) => {
      ctx.fillStyle = hdr === 'T' ? '#d4af37' : '#9ca0a6';
      ctx.fillText(hdr, colStart + colStep * i + colStep / 2, hdrY);
    });

    const lsRows = [
      { code: spec.away.code, scores: spec.awayLineScores, total: spec.away.score, won: spec.awayWon, y: awayY },
      { code: spec.home.code, scores: spec.homeLineScores, total: spec.home.score, won: spec.homeWon, y: homeY },
    ];
    for (const r of lsRows) {
      ctx.textAlign = 'left';
      ctx.font = `700 ${compactMode ? 19 : 21}px "DM Sans", sans-serif`;
      ctx.fillStyle = r.won ? '#ffffff' : '#c9cccf';
      ctx.fillText(r.code, padX + 22, r.y);

      ctx.textAlign = 'center';
      ctx.font = `600 ${compactMode ? 19 : 21}px "IBM Plex Mono", monospace`;
      r.scores.forEach((val, idx) => {
        ctx.fillStyle = r.won ? '#e9eaec' : '#9ca0a6';
        ctx.fillText(String(val), colStart + colStep * idx + colStep / 2, r.y);
      });
      ctx.font = `700 ${compactMode ? 21 : 23}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = r.won ? '#ffffff' : '#c9cccf';
      ctx.fillText(r.total, colStart + colStep * (cols.length - 1) + colStep / 2, r.y);
    }
    ctx.restore();
    cursorY += lsH + (compactMode ? 14 : 18);
  }

  const bottomLimit = height - 106;

  // Top Performers Card (Team Leaders 2-col, Live Stat Leaders 3-col, or Spotlight Card)
  if (spec.topPerformersMode === 'teams' && spec.teamLeaders.length > 0) {
    const maxRows = Math.max(...spec.teamLeaders.map((tl) => tl.leaders.length));
    const itemH = compactMode ? 44 : 50;
    const headerH = compactMode ? 36 : 42;
    const cardH = headerH + 14 + maxRows * itemH + 10;

    if (cursorY + cardH <= bottomLimit) {
      ctx.save();
      drawRoundedRect(ctx, padX, cursorY, innerW, cardH, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Gold header label
      ctx.font = `700 ${compactMode ? 16 : 18}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = '#d4af37';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.topPerformerLabel, padX + 22, cursorY + headerH / 2 + 2);

      // Divider under label
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX + 22, cursorY + headerH);
      ctx.lineTo(width - padX - 22, cursorY + headerH);
      ctx.stroke();

      const cols = spec.teamLeaders.length;
      const colW = (innerW - 44 - (cols > 1 ? 28 : 0)) / cols;

      spec.teamLeaders.forEach((tl, cIdx) => {
        const cx = padX + 22 + cIdx * (colW + 28);
        if (cIdx > 0) {
          ctx.strokeStyle = 'rgba(255,255,255,0.1)';
          ctx.beginPath();
          ctx.moveTo(cx - 14, cursorY + headerH + 10);
          ctx.lineTo(cx - 14, cursorY + cardH - 12);
          ctx.stroke();
        }
        tl.leaders.forEach((ldr, rIdx) => {
          const ry = cursorY + headerH + 12 + rIdx * itemH;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';

          ctx.font = `700 ${compactMode ? 17 : 19}px "DM Sans", sans-serif`;
          ctx.fillStyle = '#ffffff';
          const leftLabel = wrapCanvasText(ctx, ldr.name, colW - 96, 1)[0] ?? ldr.name;
          ctx.fillText(leftLabel, cx, ry);

          ctx.textAlign = 'right';
          ctx.font = `600 ${compactMode ? 13 : 14}px "IBM Plex Mono", monospace`;
          ctx.fillStyle = '#d4af37';
          ctx.fillText(`${tl.teamCode} · ${ldr.category.toUpperCase().slice(0, 4)}`, cx + colW, ry + 3);

          ctx.textAlign = 'left';
          ctx.font = `500 ${compactMode ? 15 : 17}px "IBM Plex Mono", monospace`;
          ctx.fillStyle = '#b9bdc2';
          const statStr = wrapCanvasText(ctx, ldr.line, colW, 1)[0] ?? ldr.line;
          ctx.fillText(statStr, cx, ry + (compactMode ? 21 : 24));
        });
      });

      ctx.restore();
      cursorY += cardH + (compactMode ? 14 : 18);
    }
  } else if (spec.topPerformersMode === 'leaders' && spec.liveLeaders.length > 0) {
    const cardH = compactMode ? 104 : 118;
    if (cursorY + cardH <= bottomLimit) {
      ctx.save();
      drawRoundedRect(ctx, padX, cursorY, innerW, cardH, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = `700 ${compactMode ? 16 : 18}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = '#d4af37';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(spec.topPerformerLabel, padX + 22, cursorY + 14);

      const cols = spec.liveLeaders.length;
      const colW = (innerW - 44) / cols;
      spec.liveLeaders.forEach((ldr, idx) => {
        const cx = padX + 22 + idx * colW;
        if (idx > 0) {
          ctx.strokeStyle = 'rgba(255,255,255,0.1)';
          ctx.beginPath();
          ctx.moveTo(cx - 10, cursorY + 42);
          ctx.lineTo(cx - 10, cursorY + cardH - 14);
          ctx.stroke();
        }
        ctx.font = '600 13px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#9ca0a6';
        ctx.fillText(`${ldr.category.toUpperCase()} · ${ldr.teamCode}`, cx + (idx > 0 ? 6 : 0), cursorY + 42);

        ctx.font = `700 ${compactMode ? 18 : 20}px "DM Sans", sans-serif`;
        ctx.fillStyle = '#ffffff';
        const nm = wrapCanvasText(ctx, ldr.name, colW - 22, 1)[0] ?? ldr.name;
        ctx.fillText(nm, cx + (idx > 0 ? 6 : 0), cursorY + 60);

        ctx.font = `500 ${compactMode ? 15 : 16}px "IBM Plex Mono", monospace`;
        ctx.fillStyle = '#c9cccf';
        const ln = wrapCanvasText(ctx, ldr.line, colW - 22, 1)[0] ?? ldr.line;
        ctx.fillText(ln, cx + (idx > 0 ? 6 : 0), cursorY + 84);
      });
      ctx.restore();
      cursorY += cardH + (compactMode ? 14 : 18);
    }
  } else {
    // Spotlight single Top Performer card
    const maxLineCount = compactMode ? 2 : 3;
    ctx.save();
    ctx.font = `500 ${compactMode ? 18 : 21}px "IBM Plex Mono", monospace`;
    const statLines = wrapCanvasText(ctx, spec.topPerformerStatLine, innerW - 56, maxLineCount);
    const cardH = (compactMode ? 72 : 82) + statLines.length * (compactMode ? 24 : 28);
    ctx.restore();

    if (cursorY + cardH <= bottomLimit) {
      ctx.save();
      drawRoundedRect(ctx, padX, cursorY, innerW, cardH, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Left gold spotlight accent
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(padX, cursorY + 14, 5, cardH - 28);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `700 ${compactMode ? 15 : 17}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = '#d4af37';
      ctx.fillText(spec.topPerformerLabel, padX + 24, cursorY + 14);

      ctx.font = `700 ${compactMode ? 23 : 26}px "DM Sans", sans-serif`;
      ctx.fillStyle = '#ffffff';
      const titleText = `${spec.topPerformerName} · ${spec.topPerformerTeamCode}`;
      const fittedTitle = wrapCanvasText(ctx, titleText, innerW - 48, 1)[0] ?? titleText;
      ctx.fillText(fittedTitle, padX + 24, cursorY + (compactMode ? 36 : 40));

      ctx.font = `500 ${compactMode ? 18 : 21}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = '#c9cccf';
      let sy = cursorY + (compactMode ? 66 : 74);
      for (const line of statLines) {
        ctx.fillText(line, padX + 24, sy);
        sy += compactMode ? 24 : 28;
      }
      ctx.restore();
      cursorY += cardH + (compactMode ? 14 : 18);
    }
  }

  // Team Stats Split-Bar Comparison Card
  if (spec.teamStats.length > 0) {
    const availH = bottomLimit - cursorY;
    const headerH = compactMode ? 36 : 42;
    const rowH = compactMode ? 38 : 46;
    const fitCount = Math.min(
      spec.teamStats.length,
      Math.floor((availH - headerH - 18) / rowH)
    );

    if (fitCount >= 2) {
      const statsToDraw = spec.teamStats.slice(0, fitCount);
      const cardH = headerH + 10 + statsToDraw.length * rowH + 10;
      const awayBar = ensureReadableBarColor(spec.away.color, '#7b8aa1');
      const homeBar = ensureReadableBarColor(spec.home.color, '#d4af37');

      ctx.save();
      drawRoundedRect(ctx, padX, cursorY, innerW, cardH, 12);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Header row: AWAY code | TEAM STATS | HOME code
      const hdrCenterY = cursorY + headerH / 2 + 2;
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${compactMode ? 16 : 18}px "IBM Plex Mono", monospace`;

      ctx.textAlign = 'left';
      ctx.fillStyle = awayBar;
      ctx.fillText(spec.away.code, padX + 22, hdrCenterY);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#d4af37';
      ctx.fillText(spec.teamStatsTitle, width / 2, hdrCenterY);

      ctx.textAlign = 'right';
      ctx.fillStyle = homeBar;
      ctx.fillText(spec.home.code, width - padX - 22, hdrCenterY);

      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX + 22, cursorY + headerH);
      ctx.lineTo(width - padX - 22, cursorY + headerH);
      ctx.stroke();

      const barW = innerW - 44;
      const barH = compactMode ? 7 : 8;
      statsToDraw.forEach((row, idx) => {
        const ry = cursorY + headerH + 10 + idx * rowH;
        ctx.textBaseline = 'top';

        ctx.font = `700 ${compactMode ? 17 : 19}px "IBM Plex Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText(wrapCanvasText(ctx, row.awayValue, barW * 0.34, 1)[0] ?? row.awayValue, padX + 22, ry);

        ctx.textAlign = 'center';
        ctx.font = `500 ${compactMode ? 15 : 17}px "DM Sans", sans-serif`;
        ctx.fillStyle = '#a6abb1';
        ctx.fillText(row.label, width / 2, ry + 1);

        ctx.textAlign = 'right';
        ctx.font = `700 ${compactMode ? 17 : 19}px "IBM Plex Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(wrapCanvasText(ctx, row.homeValue, barW * 0.34, 1)[0] ?? row.homeValue, width - padX - 22, ry);

        const barY = ry + (compactMode ? 24 : 28);
        const awayW = Math.max(8, Math.round((row.awayShare / 100) * barW));
        const homeW = Math.max(8, barW - awayW - 3);

        drawRoundedRect(ctx, padX + 22, barY, barW, barH, 4);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fill();

        drawRoundedRect(ctx, padX + 22, barY, awayW, barH, 4);
        ctx.fillStyle = awayBar;
        ctx.fill();

        drawRoundedRect(ctx, padX + 22 + awayW + 3, barY, homeW, barH, 4);
        ctx.fillStyle = homeBar;
        ctx.fill();
      });
      ctx.restore();
      cursorY += cardH + (compactMode ? 12 : 16);
    }
  }

  // Headline Recap note whenever vertical room remains
  const linesAvail = Math.floor((bottomLimit - cursorY) / 30);
  if (linesAvail >= 1 && spec.headlineNote) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `400 ${compactMode ? 20 : 22}px "DM Sans", sans-serif`;
    ctx.fillStyle = '#b9bdc2';
    const noteLines = wrapCanvasText(
      ctx,
      spec.headlineNote,
      innerW,
      Math.min(isTall ? 3 : 2, linesAvail)
    );
    for (const line of noteLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += compactMode ? 26 : 30;
    }
    ctx.restore();
  }

  return { canvas, spec };
}

export async function renderArticleGraphicCanvas(
  article: Article,
  team?: Team,
  format: GraphicFormat = '1080x1080'
): Promise<{ canvas: HTMLCanvasElement; spec: ArticleGraphicSpec }> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const spec = buildArticleGraphicSpec(article, team, format);
  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable');

  const { width, height } = spec;
  const padX = 64;
  const innerW = width - padX * 2;
  const isTall = format === '1080x1350';

  const [photo, ...loadedFeatureImgs] = await Promise.all([
    loadImageSafe(spec.imageUrl),
    ...spec.featureLogos.map((badge) => loadImageSafe(badge.logoSrc)),
  ]);
  const featureLogosWithImgs = spec.featureLogos.map((badge, i) => ({
    badge,
    img: loadedFeatureImgs[i] ?? null,
  }));

  // Full background base
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, spec.bgGradient[0]);
  bg.addColorStop(1, '#111214');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (photo && photo.naturalWidth > 0) {
    const photoH = isTall ? 580 : 460;
    ctx.save();
    drawImageCover(
      ctx,
      photo,
      0,
      118,
      width,
      photoH,
      parseVerticalAnchor(article.imageObjectPosition)
    );
    const scrim = ctx.createLinearGradient(0, 118, 0, 118 + photoH);
    scrim.addColorStop(0, 'rgba(17,18,20,0.45)');
    scrim.addColorStop(0.45, 'rgba(17,18,20,0.18)');
    scrim.addColorStop(1, 'rgba(17,18,20,0.98)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 118, width, photoH);
    ctx.restore();

    if (featureLogosWithImgs.length > 0) {
      const badgeSize = featureLogosWithImgs.length > 2 ? 78 : 92;
      drawFeatureLogoStrip(
        ctx,
        featureLogosWithImgs,
        width - padX,
        118 + photoH - 72,
        badgeSize,
        12
      );
    }
  } else {
    // Editorial team/brand geometric gradient block when article has no photo
    const heroH = isTall ? 460 : 350;
    const heroTop = 130;
    const heroGrad = ctx.createLinearGradient(padX, heroTop, width - padX, heroTop + heroH);
    heroGrad.addColorStop(0, spec.bgGradient[1]);
    heroGrad.addColorStop(1, '#1c1e22');
    ctx.save();
    drawRoundedRect(ctx, padX, heroTop, innerW, heroH, 16);
    ctx.fillStyle = heroGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Subtle field yard lines inside editorial card
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.5;
    for (let lx = padX + 120; lx < width - padX; lx += 160) {
      ctx.beginPath();
      ctx.moveTo(lx, heroTop);
      ctx.lineTo(lx, heroTop + heroH);
      ctx.stroke();
    }

    const count = featureLogosWithImgs.filter((f) => f.img && f.img.naturalWidth > 0).length;
    const logoSize = count === 1 ? (isTall ? 176 : 156) : count === 2 ? (isTall ? 136 : 122) : 96;
    const logoGap = 14;
    const reservedRightW = count > 0 ? count * logoSize + (count - 1) * logoGap + 28 : 0;

    // Featured graphic callout inside visual card
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#f5c542';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(spec.leagueBadge, padX + 36, heroTop + 36);

    ctx.font = `800 ${isTall ? 72 : 62}px "Barlow Condensed", sans-serif`;
    ctx.fillStyle = '#ffffff';
    const bigCallout =
      spec.keyNumbers[0] ? `${spec.keyNumbers[0].value}` : team?.record ? `${team.shortName} · ${team.record}` : 'SAN DIEGO FOOTBALL';
    const calloutLines = wrapCanvasText(ctx, bigCallout, Math.max(260, innerW - 72 - reservedRightW), 2);
    let cy = heroTop + 92;
    for (const line of calloutLines) {
      ctx.fillText(line, padX + 36, cy);
      cy += isTall ? 76 : 66;
    }

    if (spec.keyNumbers[0]?.label || article.kicker) {
      ctx.font = '500 22px "DM Sans", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      const subText = spec.keyNumbers[0]?.label ?? article.kicker;
      const subLines = wrapCanvasText(ctx, subText, Math.max(260, innerW - 72 - reservedRightW), 1);
      ctx.fillText(subLines[0] ?? '', padX + 36, heroTop + heroH - 58);
    }

    ctx.restore();

    if (count > 0) {
      drawFeatureLogoStrip(
        ctx,
        featureLogosWithImgs,
        width - padX - 34,
        heroTop + heroH - 36,
        logoSize,
        logoGap
      );
    }
  }

  drawMastheadAndFooter(
    ctx,
    width,
    height,
    spec.brandTag,
    spec.leagueBadge,
    spec.footerLeft,
    spec.footerRight
  );

  // Story Headline + Deck + Key Numbers
  let cursorY = photo && photo.naturalWidth > 0 ? (isTall ? 640 : 520) : isTall ? 630 : 520;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  ctx.font = '700 21px "DM Sans", sans-serif';
  ctx.fillStyle = '#f5c542';
  const kickerLines = wrapCanvasText(ctx, spec.kicker, innerW, 1);
  ctx.fillText(kickerLines[0] ?? '', padX, cursorY);
  cursorY += 34;

  const titleFontSize = spec.title.length > 95 ? (isTall ? 52 : 44) : isTall ? 60 : 52;
  const titleLineH = titleFontSize + 6;
  ctx.font = `800 ${titleFontSize}px "Barlow Condensed", sans-serif`;
  ctx.fillStyle = '#ffffff';
  const titleLines = wrapCanvasText(ctx, spec.title, innerW, isTall ? 4 : 3);
  for (const line of titleLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += titleLineH;
  }

  cursorY += 16;
  const deckAvail = height - (spec.keyNumbers.length > 0 ? 225 : 120) - cursorY;
  const maxDeckLines = Math.max(1, Math.min(isTall ? 4 : 3, Math.floor(deckAvail / 33)));
  ctx.font = '400 24px "DM Sans", sans-serif';
  ctx.fillStyle = '#c9cccf';
  const deckLines = wrapCanvasText(ctx, spec.deck, innerW, maxDeckLines);
  for (const line of deckLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += 33;
  }

  // Key Numbers Strip
  if (spec.keyNumbers.length > 0 && height - 115 - (cursorY + 24) >= 82) {
    const stripY = Math.max(cursorY + 22, height - 208);
    const stripH = 92;
    drawRoundedRect(ctx, padX, stripY, innerW, stripH, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cols = spec.keyNumbers.slice(0, 4);
    const colW = innerW / cols.length;
    cols.forEach((kn, idx) => {
      const cx = padX + idx * colW;
      if (idx > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.moveTo(cx, stripY + 16);
        ctx.lineTo(cx, stripY + stripH - 16);
        ctx.stroke();
      }
      ctx.font = '500 17px "DM Sans", sans-serif';
      ctx.fillStyle = '#9ca0a6';
      const lbl = wrapCanvasText(ctx, kn.label, colW - 28, 1)[0] ?? kn.label;
      ctx.fillText(lbl, cx + 18, stripY + 18);

      ctx.font = '700 28px "Barlow Condensed", sans-serif';
      ctx.fillStyle = '#ffffff';
      const val = wrapCanvasText(ctx, kn.value, colW - 28, 1)[0] ?? kn.value;
      ctx.fillText(val, cx + 18, stripY + 44);
    });
  }
  ctx.restore();

  return { canvas, spec };
}

export async function downloadGameGraphic(
  game: Game,
  format: GraphicFormat = '1080x1080',
  summary?: LiveGameSummary | null
): Promise<string> {
  const { canvas, spec } = await renderGameGraphicCanvas(game, format, summary);
  await triggerCanvasPngDownload(canvas, spec.filename);
  return spec.filename;
}

export async function downloadArticleGraphic(
  article: Article,
  team?: Team,
  format: GraphicFormat = '1080x1080'
): Promise<string> {
  const { canvas, spec } = await renderArticleGraphicCanvas(article, team, format);
  await triggerCanvasPngDownload(canvas, spec.filename);
  return spec.filename;
}
