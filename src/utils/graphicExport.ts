import { TEAM_CODE_LOGO_PATHS, TEAM_LOGO_PATHS } from '../data/sdSportsData';
import type { Article, Game, Team } from '../types';
import { formatLeagueDisplayLabel, getLeagueBadgeLabel } from './sportsLogic';

export type GraphicFormat = '1080x1080' | '1080x1350';

export const SDFN_GRAPHIC_LOGO_PATH = '/assets/aistudio/SDFN_44865966.png';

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
  brandLogoSrc: string;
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
  brandLogoSrc: string;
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
  format: GraphicFormat = '1080x1080'
): GameGraphicSpec {
  const dims = GRAPHIC_DIMENSIONS[format];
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

  return {
    format,
    width: dims.width,
    height: dims.height,
    filename: `sdfn-${sanitizeFilenameSlug(`${game.away.code}-at-${game.home.code}`)}-${format}.png`,
    brandTag: 'SAN DIEGO FOOTBALL NETWORK',
    brandLogoSrc: SDFN_GRAPHIC_LOGO_PATH,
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
    topPerformerLabel: game.isNational ? 'TOP PERFORMER' : 'SAN DIEGO SPOTLIGHT',
    topPerformerLine: `${game.topPerformer.name} (${game.topPerformer.teamCode}) — ${game.topPerformer.line}`,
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
    brandLogoSrc: SDFN_GRAPHIC_LOGO_PATH,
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

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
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
    sy = (img.naturalHeight - sh) * 0.28;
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
  footerRight: string,
  brandLogo: HTMLImageElement | null
) {
  const padX = 64;

  // Top crimson stripe
  ctx.fillStyle = '#663333';
  ctx.fillRect(0, 0, width, 10);

  // Brand Logo + Wordmark Masthead
  ctx.save();
  let leftEndX = padX;
  const hasBrandLogo = brandLogo && brandLogo.naturalWidth > 0 && brandLogo.naturalHeight > 0;
  if (hasBrandLogo) {
    const pillH = 54;
    const logoH = 34;
    const logoW = Math.round((brandLogo.naturalWidth / brandLogo.naturalHeight) * logoH);
    const pillW = logoW + 28;
    const pillY = 44;

    drawRoundedRect(ctx, padX, pillY, pillW, pillH, 8);
    ctx.fillStyle = '#f8f9fa';
    ctx.fill();
    ctx.strokeStyle = '#663333';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.drawImage(brandLogo, padX + 14, pillY + (pillH - logoH) / 2, logoW, logoH);

    // Subtle divider & compact full brand caption beside logo
    const divX = padX + pillW + 16;
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(divX, pillY + 12);
    ctx.lineTo(divX, pillY + pillH - 12);
    ctx.stroke();

    ctx.font = '800 22px "Barlow Condensed", sans-serif';
    ctx.fillStyle = '#f3f4f6';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const caption = 'SAN DIEGO FOOTBALL';
    ctx.fillText(caption, divX + 14, pillY + pillH / 2 + 1);
    leftEndX = divX + 14 + ctx.measureText(caption).width;
  } else {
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
    leftEndX = padX + badgeW;
  }

  // Right league/status tag (shrink gracefully if long so it never collides with masthead logo)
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

  // Footer hairline + mini SDFN logo + copy
  const footerY = height - 88;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, footerY);
  ctx.lineTo(width - padX, footerY);
  ctx.stroke();

  let footerTextX = padX;
  if (hasBrandLogo) {
    const miniH = 18;
    const miniW = Math.round((brandLogo.naturalWidth / brandLogo.naturalHeight) * miniH);
    const pillW = miniW + 16;
    const pillH = 30;
    const pillY = height - 46 - pillH / 2;
    drawRoundedRect(ctx, padX, pillY, pillW, pillH, 5);
    ctx.fillStyle = 'rgba(248,249,250,0.95)';
    ctx.fill();
    ctx.drawImage(brandLogo, padX + 8, pillY + (pillH - miniH) / 2, miniW, miniH);
    footerTextX = padX + pillW + 14;
  }

  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(footerLeft, footerTextX, height - 46);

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

export async function renderGameGraphicCanvas(
  game: Game,
  format: GraphicFormat = '1080x1080'
): Promise<{ canvas: HTMLCanvasElement; spec: GameGraphicSpec }> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const spec = buildGameGraphicSpec(game, format);
  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable');

  const { width, height } = spec;
  const padX = 64;
  const innerW = width - padX * 2;
  const isTall = format === '1080x1350';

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

  const [brandLogo, awayImg, homeImg] = await Promise.all([
    loadImageSafe(spec.brandLogoSrc),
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
    spec.footerRight,
    brandLogo
  );

  // Event & Venue Header
  let cursorY = 148;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '800 50px "Barlow Condensed", sans-serif';
  ctx.fillStyle = '#ffffff';
  const eventLines = wrapCanvasText(ctx, spec.eventTitle, innerW, 2);
  for (const line of eventLines) {
    ctx.fillText(line, padX, cursorY);
    cursorY += 54;
  }

  ctx.font = '500 22px "DM Sans", sans-serif';
  ctx.fillStyle = '#b4b8be';
  const metaLines = wrapCanvasText(ctx, spec.dateVenueLine, innerW, 2);
  for (const line of metaLines) {
    ctx.fillText(line, padX, cursorY + 4);
    cursorY += 30;
  }
  ctx.restore();

  // Scoreboard Matchup Container
  cursorY += isTall ? 32 : 20;
  const logoSize = isTall ? 128 : 112;
  const rowHeight = isTall ? 156 : 138;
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
    const logoX = padX + 30;
    const logoY = row.y + (rowHeight - logoSize) / 2;
    drawTeamLogoBadge(ctx, row.img, row.data.code, row.data.color, logoX, logoY, logoSize);

    // Winner bar accent
    if (row.won) {
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(padX, row.y + 24, 6, rowHeight - 48);
    }

    const textX = logoX + logoSize + 28;
    const scoreX = width - padX - 32;
    const maxNameW = scoreX - textX - 150;

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const centerY = row.y + rowHeight / 2;

    ctx.font = `${row.won ? '800' : '700'} ${isTall ? 44 : 40}px "Barlow Condensed", sans-serif`;
    ctx.fillStyle = row.won ? '#ffffff' : '#d2d5d9';
    const nameLines = wrapCanvasText(ctx, row.data.name, maxNameW, 1);
    ctx.fillText(nameLines[0] ?? row.data.code, textX, centerY - (row.data.record ? 14 : 0));

    if (row.data.record) {
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#9ca0a6';
      ctx.fillText(row.data.record, textX, centerY + 24);
    }

    // Score numeral
    ctx.textAlign = 'right';
    ctx.font = `800 ${isTall ? 104 : 94}px "Barlow Condensed", sans-serif`;
    ctx.fillStyle = row.won ? '#ffffff' : '#8e939a';
    ctx.fillText(row.data.score, scoreX, centerY + 4);
    ctx.restore();
  }

  cursorY += boxH + (isTall ? 32 : 22);

  // Optional Quarter/Period Line Score Table
  if (
    spec.lineScoreHeaders.length > 0 &&
    spec.awayLineScores.length > 0 &&
    spec.homeLineScores.length > 0
  ) {
    const lsH = 128;
    ctx.save();
    drawRoundedRect(ctx, padX, cursorY, innerW, lsH, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cols = [...spec.lineScoreHeaders, 'T'];
    const colStart = padX + 210;
    const colStep = (innerW - 236) / cols.length;

    ctx.font = '600 20px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#9ca0a6';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('LINE SCORE', padX + 24, cursorY + 28);

    ctx.textAlign = 'center';
    cols.forEach((hdr, i) => {
      ctx.fillStyle = hdr === 'T' ? '#d4af37' : '#9ca0a6';
      ctx.fillText(hdr, colStart + colStep * i + colStep / 2, cursorY + 28);
    });

    const lsRows = [
      { code: spec.away.code, scores: spec.awayLineScores, total: spec.away.score, won: spec.awayWon, y: cursorY + 66 },
      { code: spec.home.code, scores: spec.homeLineScores, total: spec.home.score, won: spec.homeWon, y: cursorY + 102 },
    ];
    for (const r of lsRows) {
      ctx.textAlign = 'left';
      ctx.font = '700 22px "DM Sans", sans-serif';
      ctx.fillStyle = r.won ? '#ffffff' : '#c9cccf';
      ctx.fillText(r.code, padX + 24, r.y);

      ctx.textAlign = 'center';
      ctx.font = '600 22px "IBM Plex Mono", monospace';
      r.scores.forEach((val, idx) => {
        ctx.fillStyle = r.won ? '#e9eaec' : '#9ca0a6';
        ctx.fillText(String(val), colStart + colStep * idx + colStep / 2, r.y);
      });
      ctx.font = '700 24px "IBM Plex Mono", monospace';
      ctx.fillStyle = r.won ? '#ffffff' : '#c9cccf';
      ctx.fillText(r.total, colStart + colStep * (cols.length - 1) + colStep / 2, r.y);
    }
    ctx.restore();
    cursorY += lsH + (isTall ? 32 : 20);
  }

  // Top Performer + Headline Recap
  const remainingH = height - 108 - cursorY;
  if (remainingH > 90) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#d4af37';
    ctx.fillText(spec.topPerformerLabel, padX, cursorY);
    cursorY += 30;

    ctx.font = '700 26px "DM Sans", sans-serif';
    ctx.fillStyle = '#ffffff';
    const perfLines = wrapCanvasText(ctx, spec.topPerformerLine, innerW, isTall ? 2 : 1);
    for (const line of perfLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += 34;
    }

    const linesAvail = Math.floor((height - 110 - (cursorY + 14)) / 32);
    if (linesAvail >= 1) {
      ctx.font = '400 23px "DM Sans", sans-serif';
      ctx.fillStyle = '#b9bdc2';
      const noteLines = wrapCanvasText(ctx, spec.headlineNote, innerW, Math.min(isTall ? 4 : 2, linesAvail));
      cursorY += 12;
      for (const line of noteLines) {
        ctx.fillText(line, padX, cursorY);
        cursorY += 31;
      }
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

  const [brandLogo, photo, ...loadedFeatureImgs] = await Promise.all([
    loadImageSafe(spec.brandLogoSrc),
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
    drawImageCover(ctx, photo, 0, 118, width, photoH);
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
    spec.footerRight,
    brandLogo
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
  format: GraphicFormat = '1080x1080'
): Promise<string> {
  const { canvas, spec } = await renderGameGraphicCanvas(game, format);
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
