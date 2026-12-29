import { useEffect, useState } from 'react';
import { ExternalLink, Film, X } from 'lucide-react';
import type { Game, TeamId } from '../types';
import { downloadGameGraphic } from '../utils/graphicExport';
import { buildGameSharePayload } from '../utils/shareUtils';
import { formatGameCardHeader, getLeagueBadgeLabel } from '../utils/sportsLogic';
import {
  buildFallbackGameRecap,
  fetchGameSummary,
  type LiveGameSummary,
} from '../utils/liveScoreSync';
import { TeamLogo } from './TeamLogo';
import { CopyLinkButton } from './CopyLinkButton';
import { DownloadGraphicButton } from './DownloadGraphicButton';
import { ShareButton } from './ShareButton';
import { SocialShareLinks } from './SocialShareLinks';

interface GamecastModalProps {
  game: Game;
  shareUrl?: string;
  onClose: () => void;
  onSelectTeam: (teamId: TeamId) => void;
}

export function GamecastModal({ game, shareUrl, onClose, onSelectTeam }: GamecastModalProps) {
  const [summary, setSummary] = useState<LiveGameSummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    setSummary(null);
    if (!game.espnEventId || game.status === 'upcoming') {
      setLoadingSummary(false);
      return;
    }
    setLoadingSummary(true);
    fetchGameSummary(game.league, game.espnEventId, game.away.code, game.home.code)
      .then((res) => {
        if (active && res) setSummary(res);
      })
      .finally(() => {
        if (active) setLoadingSummary(false);
      });
    return () => {
      active = false;
    };
  }, [game.id, game.espnEventId, game.league, game.away.code, game.home.code, game.status]);

  const isLive = game.status === 'live';
  const isFinal = game.status === 'final';
  const statRows =
    summary && summary.statComparison.length > 0
      ? summary.statComparison
      : game.statComparison;
  const scoringPlays =
    summary && summary.scoringPlays.length > 0
      ? summary.scoringPlays
      : game.scoringPlays;
  const recapHeadline = isFinal ? summary?.headline : undefined;
  const recapParagraphs = isFinal
    ? summary && summary.recapParagraphs.length > 0
      ? summary.recapParagraphs
      : buildFallbackGameRecap(game, summary)
    : [];
  const attendanceLabel = game.attendance || summary?.attendance;
  const storyline = !isFinal ? game.headlineNote : undefined;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${game.away.name} at ${game.home.name} Gamecast`}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-[#dcdee0] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#2b2c2d] text-white px-4 sm:px-6 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4">
          <div className="order-1 text-xs sm:text-[13px] font-semibold flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 flex-1">
            <span className={isLive ? 'text-[#ff453a]' : 'text-white/95'}>
              {formatGameCardHeader(game)}
            </span>
            <span className="text-white/50 shrink-0">·</span>
            <span className="text-white/80 shrink-0">
              {getLeagueBadgeLabel(game)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gamecast"
            className="order-2 sm:order-3 p-1.5 rounded hover:bg-white/10 text-white/80 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
          {shareUrl && (
            <div className="order-3 sm:order-2 w-full sm:w-auto flex flex-wrap items-center gap-2 shrink-0">
              <SocialShareLinks
                payload={buildGameSharePayload(game, shareUrl)}
                variant="dark"
                iconOnly
              />
              <ShareButton payload={buildGameSharePayload(game, shareUrl)} variant="dark" />
              <CopyLinkButton url={shareUrl} label="Copy Link" variant="dark" />
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 pb-5 border-b border-[#e9eaec]">
            <div className="flex flex-col items-center text-center">
              <TeamLogo
                teamId={game.away.teamId}
                code={game.away.code}
                color={game.away.color}
                logoUrl={game.away.logoUrl}
                size="lg"
              />
              {game.away.teamId ? (
                <button
                  type="button"
                  onClick={() => {
                    onSelectTeam(game.away.teamId!);
                    onClose();
                  }}
                  className="mt-2 font-bold text-sm sm:text-base text-[#151617] hover:text-[#663333] cursor-pointer"
                >
                  {game.away.name}
                </button>
              ) : (
                <div className="mt-2 font-bold text-sm sm:text-base text-[#151617]">{game.away.name}</div>
              )}
              <div className="text-xs text-[#767a80] tabular-nums">{game.away.record}</div>
            </div>

            <div className="flex flex-col items-center text-center px-2">
              {game.away.score !== null && game.home.score !== null ? (
                <div className="font-display text-4xl sm:text-5xl font-bold tabular-nums text-[#151617] leading-none grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <span className="text-right">{game.away.score}</span>
                  <span className="text-xl text-[#9ca0a6]">–</span>
                  <span className="text-left">{game.home.score}</span>
                </div>
              ) : (
                <div className="text-sm font-bold text-[#151617]">{game.timeLabel}</div>
              )}
              <div className="text-[11px] text-[#767a80] mt-1.5">{game.venueName}</div>
              <div className="text-[11px] text-[#767a80]">
                {game.network}
                {attendanceLabel ? ` · Att. ${attendanceLabel}` : ''}
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <TeamLogo
                teamId={game.home.teamId}
                code={game.home.code}
                color={game.home.color}
                logoUrl={game.home.logoUrl}
                size="lg"
              />
              {game.home.teamId ? (
                <button
                  type="button"
                  onClick={() => {
                    onSelectTeam(game.home.teamId!);
                    onClose();
                  }}
                  className="mt-2 font-bold text-sm sm:text-base text-[#151617] hover:text-[#663333] cursor-pointer"
                >
                  {game.home.name}
                </button>
              ) : (
                <div className="mt-2 font-bold text-sm sm:text-base text-[#151617]">{game.home.name}</div>
              )}
              <div className="text-xs text-[#767a80] tabular-nums">{game.home.record}</div>
            </div>
          </div>

          {game.watchUrl && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#e9eaec] bg-[#fafafa] px-4 py-2.5">
              <span className="text-xs font-semibold text-[#45484c]">
                {isLive
                  ? `Live Stream · ${game.network}`
                  : isFinal
                    ? `Game Broadcast · ${game.network}`
                    : `Watch · ${game.network}`}
              </span>
              <a
                href={game.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#663333] hover:bg-[#4f2525] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {isLive ? 'Watch Live' : isFinal ? 'Watch Broadcast' : 'Open Stream'}
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          {isFinal && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#e9eaec] bg-[#fafafa] px-3.5 py-2.5">
              <span className="text-xs font-semibold text-[#45484c]">
                Shareable Score Graphic (IG Stories / X / Threads)
              </span>
              <DownloadGraphicButton
                showFormatToggle
                variant="accent"
                onDownload={(fmt) => downloadGameGraphic(game, fmt, summary)}
              />
            </div>
          )}

          {game.video && (
            <section
              className="rounded-lg border border-[#dcdee0] bg-[#f8f9fa] overflow-hidden"
              aria-label={game.video.title}
            >
              <div className="bg-[#2b2c2d] text-white px-4 py-2.5 border-b border-[#663333] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Film className="w-3.5 h-3.5 text-[#f5c542] shrink-0" />
                  <h3 className="text-xs sm:text-[13px] font-bold tracking-tight font-body truncate">
                    {game.video.title}
                  </h3>
                </div>
                {game.video.duration && (
                  <span className="text-[11px] font-semibold text-[#f5c542] tabular-nums shrink-0">
                    {game.video.duration}
                  </span>
                )}
              </div>
              <div className="bg-black">
                <video
                  key={game.video.url}
                  src={game.video.url}
                  poster={game.video.poster}
                  controls
                  playsInline
                  preload="metadata"
                  className="block w-full aspect-video bg-black object-cover"
                />
              </div>
              <div className="px-3.5 py-2.5 bg-white border-t border-[#e9eaec] text-[11px] leading-snug text-[#595c60]">
                {game.video.caption}
              </div>
            </section>
          )}

          {game.photo && (
            <figure className="rounded-lg border border-[#e9eaec] bg-[#fafafa] overflow-hidden">
              <img
                src={game.photo.url}
                alt={game.photo.alt}
                className="block w-full h-auto max-h-[420px] object-cover"
              />
              <figcaption className="px-3.5 py-2 text-[11px] leading-snug text-[#595c60] border-t border-[#e9eaec]">
                {game.photo.caption}
              </figcaption>
            </figure>
          )}

          {isLive && (game.liveSituation || game.lastPlay || game.winProbability) && (
            <div className="rounded-lg border border-[#e9eaec] bg-[#fafafa] p-3.5 space-y-2.5">
              {game.liveSituation && (
                <div className="text-xs font-bold text-[#663333]">
                  {game.liveSituation}
                </div>
              )}
              {game.lastPlay && (
                <p className="text-xs text-[#45484c] leading-relaxed">
                  <span className="font-semibold text-[#151617]">Last Play: </span>
                  {game.lastPlay}
                </p>
              )}
              {game.winProbability && (
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#595c60]">
                    <span>
                      {game.away.code} {game.winProbability.away}%
                    </span>
                    <span className="font-normal text-[#767a80]">Win Probability</span>
                    <span>
                      {game.home.code} {game.winProbability.home}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden bg-[#e9eaec] flex">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${game.winProbability.away}%`,
                        backgroundColor: game.away.color,
                      }}
                    />
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${game.winProbability.home}%`,
                        backgroundColor: game.home.color,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {game.away.lineScores && game.home.lineScores && game.periodHeaders.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-[#595c60] font-body mb-2">Line Score</h3>
              <div className="overflow-x-auto border border-[#e9eaec] rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-[#fafafa] border-b border-[#e9eaec] text-[#595c60]">
                    <tr>
                      <th className="text-left px-3 py-2 font-semibold">Team</th>
                      {game.periodHeaders.map((hdr) => (
                        <th key={hdr} className="text-center px-2 py-2 font-semibold w-9">
                          {hdr}
                        </th>
                      ))}
                      <th className="text-right px-3 py-2 font-bold text-[#151617]">T</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9eaec] font-mono-num">
                    {[game.away, game.home].map((p) => (
                      <tr key={p.code}>
                        <td className="px-3 py-2 font-semibold text-[#151617] font-body">
                          {p.code}
                        </td>
                        {p.lineScores?.map((val, idx) => (
                          <td key={`${p.code}-${idx}`} className="text-center px-2 py-2 text-[#45484c]">
                            {val}
                          </td>
                        ))}
                        <td className="text-right px-3 py-2 font-bold text-[#151617]">
                          {p.score}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {isFinal && recapParagraphs.length > 0 && (
            <section
              aria-label="Game Recap"
              className="rounded-lg border border-[#e9eaec] bg-[#fafafa] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#663333] font-body uppercase tracking-wide">
                  Game Recap
                </h3>
                {loadingSummary && (
                  <span className="text-[11px] text-[#767a80]">Updating recap…</span>
                )}
              </div>
              {recapHeadline && (
                <h4 className="text-sm font-bold text-[#151617] leading-snug">
                  {recapHeadline}
                </h4>
              )}
              <div className="space-y-2.5 text-xs sm:text-[13px] leading-relaxed text-[#34373b]">
                {recapParagraphs.map((para, idx) => (
                  <p key={`recap-${idx}`}>{para}</p>
                ))}
              </div>
            </section>
          )}

          {storyline && (
            <p className="text-xs leading-relaxed text-[#45484c] bg-[#fafafa] border border-[#e9eaec] rounded-lg px-3.5 py-2.5">
              {storyline}
            </p>
          )}

          {summary && summary.teamLeaders.length > 0 ? (
            <div>
              <h3 className="text-xs font-bold text-[#595c60] font-body mb-2">
                Game Leaders
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {summary.teamLeaders.map((tl) => (
                  <div
                    key={tl.teamCode}
                    className="rounded-lg bg-[#f7f8f9] border border-[#e9eaec] p-3.5 space-y-2"
                  >
                    <div className="text-[11px] font-bold text-[#151617] border-b border-[#e5e7ea] pb-1">
                      {tl.teamCode} Leaders
                    </div>
                    <ul className="space-y-1.5">
                      {tl.leaders.map((leader) => (
                        <li key={`${tl.teamCode}-${leader.category}`} className="text-xs">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-semibold text-[#151617]">
                              {leader.name}
                            </span>
                            <span className="text-[10.5px] font-medium text-[#767a80]">
                              {leader.category}
                            </span>
                          </div>
                          <div className="font-mono-num text-[11px] text-[#45484c]">
                            {leader.line}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : game.liveLeaders && game.liveLeaders.length > 0 ? (
            <div>
              <h3 className="text-xs font-bold text-[#595c60] font-body mb-2">
                Stat Leaders
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {game.liveLeaders.map((leader) => (
                  <div
                    key={`${leader.category}-${leader.name}`}
                    className="p-3 rounded-lg bg-[#f7f8f9] border border-[#e9eaec]"
                  >
                    <div className="text-[10.5px] font-semibold text-[#767a80]">
                      {leader.category} · {leader.teamCode}
                    </div>
                    <div className="text-xs font-bold text-[#151617] mt-0.5">
                      {leader.name}
                    </div>
                    <div className="font-mono-num text-[11px] text-[#45484c] mt-0.5">
                      {leader.line}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-lg bg-[#f7f8f9] border border-[#e9eaec]">
              <div className="text-[11px] font-semibold text-[#595c60]">
                {game.status === 'upcoming'
                  ? 'Player to Watch'
                  : game.isSanDiegoEvent || game.isNational
                    ? 'Top Performer'
                    : 'Top San Diego Performer'}
              </div>
              <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-[#151617]">
                  {game.topPerformer.name} · {game.topPerformer.teamCode}
                </span>
                {game.topPerformer.line && (
                  <span className="font-mono-num text-xs font-semibold text-[#151617]">
                    {game.topPerformer.line}
                  </span>
                )}
              </div>
            </div>
          )}

          {loadingSummary && statRows.length === 0 && (
            <div className="text-xs text-[#767a80] text-center py-2">
              Loading live team stats and scoring summary...
            </div>
          )}

          {statRows.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-[#595c60] font-body mb-2.5">
                {game.status === 'upcoming' ? 'Season Comparison' : 'Team Stats'}
              </h3>
              <div className="space-y-3">
                {statRows.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-num font-semibold text-[#151617]">
                        {row.awayValue}
                      </span>
                      <span className="text-[#595c60]">{row.label}</span>
                      <span className="font-mono-num font-semibold text-[#151617]">
                        {row.homeValue}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden bg-[#e9eaec] flex">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${row.awayShare}%`,
                          backgroundColor: game.away.color,
                        }}
                      />
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${100 - row.awayShare}%`,
                          backgroundColor: game.home.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {scoringPlays.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-[#595c60] font-body mb-2">
                Scoring Summary
              </h3>
              <ul className="divide-y divide-[#e9eaec] border border-[#e9eaec] rounded-lg">
                {scoringPlays.map((play, idx) => (
                  <li key={`${play.period}-${play.clock}-${idx}`} className="px-4 py-2.5 flex items-start justify-between gap-3 text-xs">
                    <div>
                      <span className="font-mono-num font-semibold text-[#595c60]">
                        {play.period} {play.clock}
                      </span>
                      <span className="mx-1.5 text-[#b7bbc0]">·</span>
                      <span className="font-bold text-[#151617]">{play.teamCode}</span>
                      <p className="text-[#45484c] mt-0.5">{play.description}</p>
                    </div>
                    <span className="font-mono-num font-bold text-[#151617] shrink-0">
                      {play.scoreAfter}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
