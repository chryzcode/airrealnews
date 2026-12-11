import React from 'react';
import { Flame, TrendingUp, Clock, MessageSquare, ArrowRight } from 'lucide-react';
import { Article } from '../types/news';
import { getSafeArticleImage, handleImageError } from '../utils/imageFallback';

interface TrendingStripProps {
  articles: Article[];
  onOpenArticle: (article: Article) => void;
  onViewAllTrending?: () => void;
}

export const TrendingStrip: React.FC<TrendingStripProps> = ({
  articles,
  onOpenArticle,
  onViewAllTrending,
}) => {
  if (!articles || articles.length === 0) return null;

  const topTrending = articles.slice(0, 5);

  return (
    <section className="mb-10 bg-white dark:bg-wapo-night border border-neutral-200 dark:border-wapo-nightRule rounded-sm p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3 mb-5">
        <div className="flex items-center space-x-2.5">
          <div className="w-7 h-7 rounded-sm bg-neutral-900 flex items-center justify-center text-white">
            <Flame className="w-4 h-4 fill-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base sm:text-lg font-headline font-bold text-neutral-900 dark:text-white">
                Trending Worldwide
              </h3>
              <span className="bg-wapo-blue/10 text-wapo-blue border border-wapo-blue/20 text-[10px] font-bold uppercase px-2 py-0.5 tracking-wider font-sans">
                Top Stories Today
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 dark:text-neutral-500 font-sans hidden sm:block">
              Most read news and dispatches across Air Real News global audience
            </p>
          </div>
        </div>

        {onViewAllTrending && (
          <button
            onClick={onViewAllTrending}
            className="text-xs font-bold font-sans text-wapo-blue hover:underline flex items-center space-x-1"
          >
            <span>See All Rankings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 5-Column Responsive Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {topTrending.map((art, idx) => {
          const rank = `0${idx + 1}`;
          return (
            <div
              key={art.id}
              onClick={() => onOpenArticle(art)}
              className="group cursor-pointer flex flex-col justify-between p-3 rounded-sm bg-wapo-cream dark:bg-neutral-800/40 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-transparent hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200"
            >
              <div>
                {/* Ranking & Category */}
                <div className="flex items-center justify-between mb-2">
                  <span className="font-headline text-xl sm:text-2xl font-bold text-neutral-300 dark:text-neutral-700 group-hover:text-wapo-blue transition-colors leading-none">
                    {rank}
                  </span>
                  <span className="text-[9px] font-bold uppercase text-wapo-blue bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-1.5 py-0.5">
                    {art.category}
                  </span>
                </div>

                {/* Thumbnail */}
                <div className="aspect-[16/10] overflow-hidden mb-2.5 bg-neutral-800">
                  <img
                    src={getSafeArticleImage(art.imageUrl, art.category)}
                    alt={art.title}
                    onError={handleImageError(art.category)}
                    className="w-full h-full object-cover transform transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Title */}
                <h4 className="font-serif font-bold text-xs sm:text-sm text-neutral-900 dark:text-white group-hover:text-wapo-blue transition-colors line-clamp-2 leading-snug">
                  {art.title}
                </h4>
              </div>

              {/* Meta */}
              <div className="mt-3 pt-2 border-t border-neutral-200/70 dark:border-neutral-700/60 flex items-center justify-between text-[10px] text-neutral-400 font-sans">
                <span className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-wapo-blue" />
                  <span>{art.readTime}</span>
                </span>
                <span className="text-neutral-500 dark:text-neutral-400 font-medium truncate max-w-[80px]">
                  {art.author?.name || 'ARN Desk'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
