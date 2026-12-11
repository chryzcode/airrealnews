import React from 'react';
import { Clock, Bookmark, ArrowUpRight } from 'lucide-react';
import { Article } from '../types/news';
import { getSafeArticleImage, handleImageError } from '../utils/imageFallback';

interface SecondaryLeadGridProps {
  articles: Article[];
  onOpenArticle: (article: Article) => void;
  onToggleBookmark: (articleId: string) => void;
  bookmarkedIds: Set<string>;
}

export const SecondaryLeadGrid: React.FC<SecondaryLeadGridProps> = ({
  articles,
  onOpenArticle,
  onToggleBookmark,
  bookmarkedIds,
}) => {
  if (articles.length === 0) return null;

  return (
    <section className="mb-12">
      {/* Section Header */}
      <div className="flex items-end justify-between border-b border-neutral-900 dark:border-neutral-700 pb-2 mb-6">
        <div>
          <span className="wapo-kicker text-[11px]">ARN Newsroom Verified</span>
          <h3 className="font-headline text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white mt-1">
            Primary Global Dispatches
          </h3>
        </div>
      </div>

      {/* Grid of 3 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article) => {
          const isSaved = bookmarkedIds.has(article.id);
          return (
            <article
              key={article.id}
              className="bg-transparent rounded-none border-0 border-t border-neutral-300 dark:border-wapo-nightRule overflow-hidden transition-all flex flex-col group"
            >
              {/* Thumbnail */}
              <div
                className="relative aspect-[16/10] overflow-hidden bg-neutral-800 cursor-pointer"
                onClick={() => onOpenArticle(article)}
              >
                <img
                  src={getSafeArticleImage(article.imageUrl, article.category)}
                  alt={article.title}
                  onError={handleImageError(article.category)}
                  className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-neutral-900/90 text-white text-[10px] font-bold uppercase px-2 py-0.5 tracking-wider">
                    {article.category}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  {/* Meta */}
                  <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 mb-2">
                    <span className="flex items-center space-x-1 font-mono">
                      <Clock className="w-3 h-3 text-neutral-400" />
                      <span>{article.publishedAt}</span>
                    </span>
                    <span className="bg-gray-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-neutral-600 dark:text-neutral-300">
                      {article.readTime}
                    </span>
                  </div>

                  {/* Headline */}
                  <h4
                    onClick={() => onOpenArticle(article)}
                    className="text-base sm:text-lg font-serif font-bold text-neutral-900 dark:text-white leading-snug group-hover:text-wapo-blue transition-colors cursor-pointer mb-2.5"
                  >
                    {article.title}
                  </h4>

                  {/* Subtitle / Snippet */}
                  {article.subtitle && (
                    <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2 leading-relaxed mb-4">
                      {article.subtitle}
                    </p>
                  )}
                </div>

                {/* Footer with author & bookmark */}
                <div className="pt-3 border-t border-gray-100 dark:border-neutral-800 flex items-center justify-between text-xs mt-2">
                  <div className="flex items-center space-x-2">
                    {article.author.avatar && (
                      <img
                        src={article.author.avatar}
                        alt={article.author.name}
                        className="w-6 h-6 rounded-full object-cover border border-neutral-300 dark:border-neutral-600"
                      />
                    )}
                    <span className="font-semibold text-neutral-700 dark:text-neutral-300 text-[11px] line-clamp-1">
                      {article.author.name}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onToggleBookmark(article.id)}
                      className={`p-1.5 rounded-sm hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors ${
                        isSaved ? 'text-wapo-blue' : 'text-neutral-400 hover:text-neutral-600'
                      }`}
                      title={isSaved ? 'Remove Bookmark' : 'Save Article'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-wapo-blue' : ''}`} />
                    </button>
                    <button
                      onClick={() => onOpenArticle(article)}
                      className="text-wapo-blue hover:translate-x-0.5 transition-transform p-1"
                      title="Read article"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
