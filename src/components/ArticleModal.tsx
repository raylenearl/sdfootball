import { useEffect, useState } from 'react';
import { Bookmark, Camera, ChevronLeft, ChevronRight, Maximize2, Quote, X } from 'lucide-react';
import type { Article, Team, TeamId } from '../types';
import { downloadArticleGraphic } from '../utils/graphicExport';
import { buildArticleSharePayload } from '../utils/shareUtils';
import { formatLeagueDisplayLabel } from '../utils/sportsLogic';
import { EditorialVisual } from './EditorialVisual';
import { CopyLinkButton } from './CopyLinkButton';
import { DownloadGraphicButton } from './DownloadGraphicButton';
import { ShareButton } from './ShareButton';
import { SocialShareLinks } from './SocialShareLinks';

interface ArticleModalProps {
  article: Article;
  team?: Team;
  related: Article[];
  teams: Team[];
  shareUrl?: string;
  isSaved: boolean;
  onToggleSave: (articleId: string) => void;
  onSelectArticle: (article: Article) => void;
  onSelectTeam: (teamId: TeamId) => void;
  onClose: () => void;
}

export function ArticleModal({
  article,
  team,
  related,
  teams,
  shareUrl,
  isSaved,
  onToggleSave,
  onSelectArticle,
  onSelectTeam,
  onClose,
}: ArticleModalProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [quoteTeamFilter, setQuoteTeamFilter] = useState<string>('ALL');
  const galleryItems = article.gallery?.items ?? [];

  useEffect(() => {
    setLightboxIndex(null);
    setQuoteTeamFilter('ALL');
  }, [article.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIndex !== null && galleryItems.length > 0) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setLightboxIndex(null);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null ? 0 : (prev + 1) % galleryItems.length
          );
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null
              ? 0
              : (prev - 1 + galleryItems.length) % galleryItems.length
          );
          return;
        }
        return;
      }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, lightboxIndex, galleryItems.length]);

  const activeLightboxPhoto =
    lightboxIndex !== null ? galleryItems[lightboxIndex] ?? null : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-[#dcdee0] w-full max-w-6xl max-h-[92vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-[#e9eaec] px-4 sm:px-8 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1 order-1">
            {article.teamId ? (
              <button
                type="button"
                onClick={() => {
                  onSelectTeam(article.teamId!);
                  onClose();
                }}
                className="text-xs font-bold text-[#663333] hover:underline cursor-pointer truncate block max-w-full text-left"
              >
                {article.kicker}
              </button>
            ) : (
              <span className="text-xs font-bold text-[#663333] truncate block">
                {article.kicker}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="order-2 sm:order-3 p-1.5 rounded hover:bg-[#f2f3f5] text-[#595c60] hover:text-[#151617] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="order-3 sm:order-2 w-full sm:w-auto flex flex-wrap items-center gap-2 shrink-0">
            {shareUrl && (
              <>
                <SocialShareLinks
                  payload={buildArticleSharePayload(article, shareUrl)}
                  variant="light"
                  iconOnly
                />
                <ShareButton payload={buildArticleSharePayload(article, shareUrl)} variant="light" />
                <CopyLinkButton url={shareUrl} label="Copy Link" variant="light" />
              </>
            )}
            <button
              type="button"
              onClick={() => onToggleSave(article.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isSaved
                  ? 'bg-[#663333] text-white'
                  : 'bg-[#f2f3f5] text-[#151617] hover:bg-[#e5e7ea]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save Story'}
            </button>
          </div>
        </div>

        <article className="p-5 sm:p-8 lg:px-10 lg:py-9">
          <h1 className="text-3xl sm:text-[40px] font-bold leading-[1.08] tracking-tight text-[#151617]">
            {article.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#45484c]">
            {article.deck}
          </p>

          <div className="mt-4 pb-5 border-b border-[#e9eaec] flex flex-wrap items-center justify-between gap-3 text-xs text-[#595c60]">
            <div className="flex flex-wrap items-center gap-2">
              <span>{article.publishedAgo}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readTime}</span>
              {article.sourceName && (
                <>
                  <span aria-hidden="true">·</span>
                  {article.sourceUrl ? (
                    <a
                      href={article.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#663333] hover:underline"
                    >
                      {article.sourceName}
                    </a>
                  ) : (
                    <span className="font-semibold text-[#663333]">{article.sourceName}</span>
                  )}
                </>
              )}
            </div>
            <DownloadGraphicButton
              showFormatToggle
              variant="light"
              onDownload={(fmt) => downloadArticleGraphic(article, team, fmt)}
            />
          </div>

          <figure className="mt-5">
            {article.imageUrl ? (
              <img
                src={article.imageUrl}
                alt={article.imageAlt}
                className="block w-auto max-w-full h-auto max-h-[720px] mx-auto rounded-lg"
              />
            ) : (
              <div className="rounded-lg overflow-hidden">
                <EditorialVisual
                  article={article}
                  team={team}
                  aspectClass="aspect-[24/9]"
                />
              </div>
            )}
            <figcaption className="mt-2 text-xs text-[#767a80]">{article.caption}</figcaption>
          </figure>

          {article.keyNumbers && article.keyNumbers.length > 0 && (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-[#e9eaec]">
              {article.keyNumbers.map((item) => (
                <div key={item.label}>
                  <div className="text-[11px] text-[#767a80]">{item.label}</div>
                  <div className="font-display text-2xl font-bold text-[#151617] tabular-nums leading-tight">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {article.sections && article.sections.length > 0 ? (
            <div className="mt-6 space-y-6">
              {article.sections.map((section, sIdx) => (
                <section key={sIdx} className="space-y-4">
                  {section.heading && (
                    <h2 className="text-xl sm:text-[22px] font-bold leading-snug tracking-tight text-[#151617] font-body pt-1">
                      {section.heading}
                    </h2>
                  )}
                  <div className="space-y-4 text-[15.5px] leading-[1.7] text-[#222427]">
                    {section.paragraphs.map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                  </div>
                  {section.photo && (
                    <figure className="pt-2">
                      <img
                        src={section.photo.url}
                        alt={section.photo.alt}
                        loading="lazy"
                        className="block w-auto max-w-full h-auto max-h-[640px] mx-auto rounded-lg"
                      />
                      <figcaption className="mt-2 text-xs text-[#767a80]">
                        {section.photo.caption}
                      </figcaption>
                    </figure>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <div className="mt-6 space-y-4 text-[15.5px] leading-[1.7] text-[#222427]">
              {article.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          )}

          {article.schedule && article.schedule.items.length > 0 && (
            <section className="mt-7 rounded-lg border border-[#dcdee0] bg-[#f8f9fa] overflow-hidden w-full">
              <div className="bg-[#2b2c2d] text-white px-4 sm:px-5 py-3 border-b border-[#663333]">
                <h2 className="text-sm sm:text-[15px] font-bold tracking-tight font-body">
                  {article.schedule.title}
                </h2>
              </div>
              <ul className="divide-y divide-[#e4e6e8]">
                {article.schedule.items.map((item) => {
                  const isBye = item.matchup === 'BYE';
                  return (
                    <li
                      key={item.week}
                      className={`px-4 sm:px-5 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-1 md:gap-6 text-sm ${
                        isBye ? 'bg-[#f1f2f4] text-[#595c60]' : 'bg-white text-[#151617]'
                      }`}
                    >
                      <div className="flex items-baseline gap-3 shrink-0">
                        <span className="font-display font-bold text-[15px] tabular-nums min-w-[72px] shrink-0 text-[#663333] whitespace-nowrap">
                          {item.week}
                        </span>
                        <span className="text-xs sm:text-[13px] font-medium text-[#595c60] tabular-nums whitespace-nowrap">
                          {item.date}
                        </span>
                      </div>
                      <div className="md:text-right min-w-0 flex-1">
                        <span className={`font-semibold ${isBye ? 'tracking-wider text-[#595c60]' : 'text-[#151617]'}`}>
                          {item.matchup}
                        </span>
                        {item.note && (
                          <span className="block md:inline md:ml-2 text-xs font-normal text-[#595c60]">
                            ({item.note})
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {article.gallery && article.gallery.items.length > 0 && (
            <section
              className="mt-7 rounded-lg border border-[#dcdee0] bg-[#f8f9fa] overflow-hidden w-full"
              aria-label={article.gallery.title}
            >
              <div className="bg-[#2b2c2d] text-white px-4 sm:px-5 py-3 border-b border-[#663333] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Camera className="w-4 h-4 text-[#f5c542] shrink-0" />
                  <h2 className="text-sm sm:text-[15px] font-bold tracking-tight font-body truncate">
                    {article.gallery.title}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-white/80">
                  <span className="font-semibold text-[#f5c542] tabular-nums">
                    {article.gallery.items.length} Photos
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{article.gallery.credit}</span>
                </div>
              </div>
              {article.gallery.subtitle && (
                <div className="px-4 sm:px-5 py-2.5 bg-white border-b border-[#e4e6e8] text-xs text-[#595c60]">
                  {article.gallery.subtitle}
                </div>
              )}
              <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {article.gallery.items.map((photo, idx) => (
                  <button
                    key={photo.url}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`View gallery photo ${idx + 1} of ${article.gallery!.items.length}: ${photo.alt}`}
                    className="group bg-white rounded-lg border border-[#e4e6e8] overflow-hidden text-left flex flex-col hover:border-[#663333]/60 hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="relative aspect-[3/2] w-full bg-[#151617] overflow-hidden">
                      <img
                        src={photo.url}
                        alt={photo.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[11px] font-semibold text-white tabular-nums">
                        {String(idx + 1).padStart(2, '0')} / {String(article.gallery!.items.length).padStart(2, '0')}
                      </span>
                      <span className="absolute bottom-2 right-2 p-1.5 rounded bg-black/65 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                      <p className="text-xs leading-relaxed text-[#222427]">
                        {photo.caption}
                      </p>
                      <span className="text-[11px] font-semibold text-[#663333]">
                        {article.gallery!.credit}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {article.honorees && article.honorees.items.length > 0 && (
            <section className="mt-7 rounded-lg border border-[#dcdee0] bg-[#f8f9fa] overflow-hidden w-full">
              <div className="bg-[#2b2c2d] text-white px-4 sm:px-5 py-3 border-b border-[#663333] flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-sm sm:text-[15px] font-bold tracking-tight font-body">
                  {article.honorees.title}
                </h2>
                {article.honorees.subtitle && (
                  <span className="text-xs text-white/75">{article.honorees.subtitle}</span>
                )}
              </div>
              <ol className="grid grid-cols-1 md:grid-cols-2 bg-white">
                {article.honorees.items.map((player) => (
                  <li
                    key={`${player.name}-${player.school}`}
                    className="px-4 sm:px-5 py-2.5 flex items-baseline justify-between gap-3 text-sm border-b border-[#e4e6e8] last:border-b-0 md:[&:nth-last-child(-n+2)]:border-b-0 md:odd:border-r md:odd:border-[#e4e6e8]"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[#151617]">{player.name}</span>
                      <span className="text-[#595c60] ml-1.5">({player.school})</span>
                    </div>
                    <span className="text-xs font-semibold text-[#663333] tabular-nums shrink-0">
                      {player.classYear}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {article.postgameQuotes && article.postgameQuotes.groups.length > 0 && (
            <section
              className="mt-7 rounded-lg border border-[#dcdee0] bg-[#f8f9fa] overflow-hidden w-full"
              aria-label={article.postgameQuotes.title}
            >
              <div className="bg-[#2b2c2d] text-white px-4 sm:px-5 py-3 border-b border-[#663333] flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Quote className="w-4 h-4 text-[#f5c542] shrink-0" />
                  <h2 className="text-sm sm:text-[15px] font-bold tracking-tight font-body truncate">
                    {article.postgameQuotes.title}
                  </h2>
                </div>
                {article.postgameQuotes.groups.length > 1 && (
                  <div className="flex items-center gap-1" role="tablist" aria-label="Filter postgame quotes by team">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={quoteTeamFilter === 'ALL'}
                      onClick={() => setQuoteTeamFilter('ALL')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                        quoteTeamFilter === 'ALL'
                          ? 'bg-[#663333] text-white'
                          : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                      }`}
                    >
                      All
                    </button>
                    {article.postgameQuotes.groups.map((group) => (
                      <button
                        key={group.teamCode}
                        type="button"
                        role="tab"
                        aria-selected={quoteTeamFilter === group.teamCode}
                        onClick={() => setQuoteTeamFilter(group.teamCode)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                          quoteTeamFilter === group.teamCode
                            ? 'bg-[#663333] text-white'
                            : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                        }`}
                      >
                        {group.teamName}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {article.postgameQuotes.subtitle && (
                <div className="px-4 sm:px-5 py-2.5 bg-white border-b border-[#e4e6e8] text-xs text-[#595c60]">
                  {article.postgameQuotes.subtitle}
                </div>
              )}
              <div className="p-4 sm:p-5 space-y-5">
                {article.postgameQuotes.groups
                  .filter(
                    (group) =>
                      quoteTeamFilter === 'ALL' || group.teamCode === quoteTeamFilter
                  )
                  .map((group) => (
                    <div key={group.teamCode} className="space-y-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: group.accentColor }}
                          aria-hidden="true"
                        />
                        <h3 className="text-xs font-bold tracking-[0.06em] uppercase text-[#45484c] font-body">
                          {group.teamName}
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {group.speakers.map((speaker) => (
                          <div
                            key={`${group.teamCode}-${speaker.name}`}
                            className="bg-white rounded-lg border border-[#e4e6e8] border-l-4 p-4 sm:p-5 space-y-3.5"
                            style={{ borderLeftColor: group.accentColor }}
                          >
                            <div className="border-b border-[#f0f1f3] pb-2">
                              <div className="text-sm sm:text-[15px] font-bold text-[#151617]">
                                {speaker.name}
                              </div>
                              <div className="text-xs text-[#595c60]">{speaker.role}</div>
                            </div>
                            <div className="space-y-3.5">
                              {speaker.quotes.map((entry, qIdx) => (
                                <div key={qIdx} className="space-y-1">
                                  <div className="text-xs font-semibold text-[#663333]">
                                    {entry.prompt}
                                  </div>
                                  <blockquote className="text-[14px] leading-[1.68] text-[#222427]">
                                    “{entry.text}”
                                  </blockquote>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {article.pullQuote && (
            <blockquote className="my-7 py-5 border-y border-[#dcdee0]">
              <p className="text-xl sm:text-2xl font-display font-bold leading-snug text-[#151617]">
                {article.pullQuote}
              </p>
            </blockquote>
          )}

          {shareUrl && (
            <div className="mt-8 rounded-lg border border-[#e9eaec] bg-[#fafafa] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#45484c]">
                Share this story
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <SocialShareLinks
                  payload={buildArticleSharePayload(article, shareUrl)}
                  variant="light"
                />
                <ShareButton payload={buildArticleSharePayload(article, shareUrl)} variant="light" />
                <CopyLinkButton url={shareUrl} label="Copy Link" variant="light" />
              </div>
            </div>
          )}

          {related.length > 0 && (
            <section className="mt-8 pt-6 border-t border-[#e9eaec]">
              <h2 className="text-base font-bold text-[#151617] font-body mb-3">
                More from San Diego Football Network
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map((rel) => {
                  const relTeam = teams.find((t) => t.id === rel.teamId);
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectArticle(rel)}
                      className="text-left group cursor-pointer"
                    >
                      <div className="rounded-md overflow-hidden">
                        <EditorialVisual
                          article={rel}
                          team={relTeam}
                          aspectClass="aspect-[16/10]"
                          compact
                        />
                      </div>
                      <div className="mt-2 text-[11px] font-semibold text-[#663333]">
                        {formatLeagueDisplayLabel(rel.league)}
                      </div>
                      <h3 className="text-sm font-bold leading-snug text-[#151617] group-hover:text-[#663333] mt-0.5 line-clamp-2 font-body">
                        {rel.title}
                      </h3>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </article>
      </div>

      {activeLightboxPhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-xs flex flex-col justify-between p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${lightboxIndex + 1} of ${galleryItems.length}`}
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIndex(null);
          }}
        >
          <div
            className="flex items-center justify-between gap-4 text-white max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm min-w-0">
              <span className="font-display font-bold text-[#f5c542] tabular-nums shrink-0">
                {lightboxIndex + 1} / {galleryItems.length}
              </span>
              <span className="text-white/50" aria-hidden="true">·</span>
              <span className="truncate font-medium text-white/90">
                {article.gallery?.title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photo viewer"
              className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-4 min-h-0 max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {galleryItems.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + galleryItems.length) % galleryItems.length
                  )
                }
                aria-label="Previous photo"
                className="absolute left-0 sm:left-2 z-10 p-2.5 rounded-full bg-black/65 hover:bg-black/85 border border-white/20 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={activeLightboxPhoto.url}
              alt={activeLightboxPhoto.alt}
              className="max-h-[72vh] max-w-full w-auto h-auto object-contain rounded-lg shadow-2xl"
            />

            {galleryItems.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % galleryItems.length)
                }
                aria-label="Next photo"
                className="absolute right-0 sm:right-2 z-10 p-2.5 rounded-full bg-black/65 hover:bg-black/85 border border-white/20 text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div
            className="max-w-4xl w-full mx-auto text-center space-y-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
              {activeLightboxPhoto.caption}
            </p>
            {article.gallery?.credit && (
              <p className="text-xs font-semibold text-[#f5c542]">
                {article.gallery.credit}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
