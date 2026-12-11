import React from 'react';
import {
  Radio,
  ChevronRight,
  Clock,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { Article, LiveUpdate } from '../types/news';
import { getSafeArticleImage, handleImageError } from '../utils/imageFallback';

interface VideoBroadcastHubProps {
  articles: Article[];
  liveUpdates: LiveUpdate[];
  onOpenArticle: (article: Article) => void;
  onOpenLiveModal: () => void;
}

export const VideoBroadcastHub: React.FC<VideoBroadcastHubProps> = ({
  articles,
  liveUpdates,
  onOpenArticle,
  onOpenLiveModal,
}) => {
  if (!articles || articles.length === 0) return null;

  const spotlightArticle =
    articles.find((a) => a.category === 'World' || a.category === 'Air & Aerospace' || a.category === 'National') ||
    articles[0];

  const upNext = articles.filter((a) => a.id !== spotlightArticle.id).slice(0, 4);
  const tickerItems = liveUpdates.slice(0, 8);

  return (
    <section className="mb-14">
      {/* Section Header */}
      <div className="flex items-end justify-between border-b border-neutral-900 dark:border-neutral-700 pb-2 mb-6">
        <div>
          <span className="wapo-kicker text-[11px]">Broadcast Desk</span>
          <h3 className="font-headline text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white mt-1">
            Air Real News Live Briefing
          </h3>
        </div>
        <button
          onClick={onOpenLiveModal}
          className="text-xs font-bold text-wapo-blue hover:underline flex items-center space-x-1 shrink-0"
        >
          <span>Open Live Desk</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Featured Live Dispatch */}
        <div className="lg:col-span-8">
          <div
            onClick={() => onOpenArticle(spotlightArticle)}
            className="relative aspect-video w-full bg-black overflow-hidden group cursor-pointer border border-neutral-800"
          >
            <img
              src={getSafeArticleImage(spotlightArticle.imageUrl, spotlightArticle.category)}
              alt={spotlightArticle.title}
              onError={handleImageError(spotlightArticle.category)}
              className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

            {/* Live tag */}
            <div className="absolute top-0 left-0 bg-red-600 text-white text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 flex items-center space-x-1.5 z-10 font-sans">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              <span>Live Desk</span>
            </div>

            {/* Source badge */}
            <div className="absolute top-0 right-0 bg-black/75 text-white text-[11px] font-sans px-2.5 py-1 flex items-center space-x-1.5 z-10">
              <Radio className="w-3.5 h-3.5 text-wapo-blueLight" />
              <span>{spotlightArticle.sourceName || 'ARN Newsroom'}</span>
            </div>

            {/* Bottom overlay */}
            <div className="absolute bottom-0 inset-x-0 px-4 py-4 z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-wapo-blueLight font-sans">
                {spotlightArticle.category}
              </span>
              <h4 className="font-headline text-lg sm:text-2xl font-bold text-white leading-snug mt-1">
                {spotlightArticle.title}
              </h4>
            </div>
          </div>

          {/* Headline & meta below the frame */}
          <div className="pt-4">
            {spotlightArticle.subtitle && (
              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed font-sans">
                {spotlightArticle.subtitle}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
              <div className="flex items-center space-x-2 text-[11px] text-neutral-500 dark:text-neutral-400 font-sans uppercase tracking-wide">
                <Clock className="w-3.5 h-3.5" />
                <span>{spotlightArticle.sourceName || spotlightArticle.author.name}</span>
                <span>&bull;</span>
                <span>{spotlightArticle.publishedAt}</span>
              </div>

              <div className="flex items-center space-x-4 text-xs font-bold">
                <button
                  onClick={() => onOpenArticle(spotlightArticle)}
                  className="text-wapo-blue hover:underline flex items-center space-x-1"
                >
                  <span>Read Full Dispatch</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {spotlightArticle.sourceUrl && (
                  <a
                    href={spotlightArticle.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neutral-500 dark:text-neutral-400 hover:text-wapo-blue flex items-center space-x-1"
                  >
                    <span>Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Up Next rail (Real Live Dispatches) */}
        <div className="lg:col-span-4">
          <h4 className="wapo-kicker text-[11px] border-b border-neutral-200 dark:border-neutral-800 pb-2 mb-4">
            Latest Wire Dispatches
          </h4>
          <div className="space-y-4">
            {upNext.map((item) => (
              <div
                key={item.id}
                onClick={() => onOpenArticle(item)}
                className="flex items-start space-x-3 cursor-pointer group"
              >
                <div className="relative w-28 sm:w-32 aspect-video shrink-0 overflow-hidden bg-neutral-800">
                  <img
                    src={getSafeArticleImage(item.imageUrl, item.category)}
                    alt={item.title}
                    onError={handleImageError(item.category)}
                    className="w-full h-full object-cover transform transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[9px] font-sans px-1 py-0.5">
                    {item.publishedAt}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-wapo-blue font-sans block mb-0.5">
                    {item.category}
                  </span>
                  <h5 className="font-serif text-[13px] leading-snug text-neutral-900 dark:text-neutral-100 group-hover:text-wapo-blue transition-colors line-clamp-3">
                    {item.title}
                  </h5>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Real-Time Wire Ticker */}
      {tickerItems.length > 0 && (
        <div className="mt-8 bg-wapo-cream dark:bg-neutral-900 border-t border-b border-neutral-200 dark:border-neutral-800 py-2.5 px-3 flex items-center space-x-3 text-xs">
          <span className="bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold px-2 py-0.5 text-[10px] tracking-wider shrink-0 uppercase font-sans">
            Live Wire
          </span>
          <div className="overflow-hidden whitespace-nowrap">
            <p className="text-neutral-700 dark:text-neutral-200 animate-ticker flex space-x-8 font-sans">
              {tickerItems.map((u) => (
                <span key={u.id}>
                  &bull; [{u.timestamp}] {u.title}
                </span>
              ))}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
