import type { Article, Game } from '../types';

export interface SharePayload {
  title: string;
  text: string;
  url: string;
}

export type ShareOutcome =
  | { status: 'shared' }
  | { status: 'copied' }
  | { status: 'cancelled' };

export function buildGameSharePayload(game: Game, url: string): SharePayload {
  const hasScore = game.away.score !== null && game.home.score !== null;
  const matchup = hasScore
    ? `${game.away.name} ${game.away.score}, ${game.home.name} ${game.home.score}`
    : `${game.away.name} at ${game.home.name}`;
  const context = game.eventName
    ? `${game.eventName} · ${game.statusText}`
    : game.statusText;
  return {
    title: `${matchup} | San Diego Football Network`,
    text: `${matchup} (${context}) — ${game.headlineNote}`.slice(0, 260),
    url,
  };
}

export function buildArticleSharePayload(article: Article, url: string): SharePayload {
  return {
    title: `${article.title} | San Diego Football Network`,
    text: article.deck.slice(0, 240),
    url,
  };
}

export interface ShareDependencies {
  nativeShare?: (data: SharePayload) => Promise<void>;
  copyText?: (text: string) => Promise<void>;
}

async function defaultCopyText(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return;
  }
  throw new Error('Clipboard is unavailable');
}

export async function triggerNativeShare(
  payload: SharePayload,
  deps: ShareDependencies = {}
): Promise<ShareOutcome> {
  const shareFn =
    deps.nativeShare ??
    (typeof navigator !== 'undefined' && typeof navigator.share === 'function'
      ? (data: SharePayload) => navigator.share(data)
      : undefined);

  if (shareFn) {
    try {
      await shareFn(payload);
      return { status: 'shared' };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return { status: 'cancelled' };
      }
      // Desktop browsers / embedded iframes may reject navigator.share; fall back to clipboard copy
    }
  }

  const copyFn = deps.copyText ?? defaultCopyText;
  await copyFn(payload.url);
  return { status: 'copied' };
}

export function buildFacebookShareUrl(url: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}

export function buildXShareUrl(
  payload: Pick<SharePayload, 'title' | 'url'>,
  via = 'sdfootball'
): string {
  const cleanTitle = payload.title
    .replace(/\s*\|\s*San Diego Football Network\s*$/i, '')
    .trim();
  const maxTextLen = 200;
  const text =
    cleanTitle.length > maxTextLen
      ? `${cleanTitle.slice(0, maxTextLen - 1).trimEnd()}…`
      : cleanTitle;
  const params = new URLSearchParams({
    text,
    url: payload.url,
  });
  if (via) {
    params.set('via', via);
  }
  return `https://x.com/intent/tweet?${params.toString()}`;
}

