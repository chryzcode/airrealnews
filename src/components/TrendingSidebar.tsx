import React from 'react';
import { Flame, MessageSquare } from 'lucide-react';
import { Article } from '../types/news';

interface TrendingSidebarProps {
  articles: Article[];
  onOpenArticle: (article: Article) => void;
}

export const TrendingSidebar: React.FC<TrendingSidebarProps> = ({
  articles,
  onOpenArticle,
}) => {
  if (articles.length === 0) return null;
  return (
    <aside className="bg-white dark:bg-neutral-900 rounded-sm border border-neutral-200 dark:border-neutral-800 p-5">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3 mb-4">
        <h4 className="text-base sm:text-lg font-headline font-bold text-neutral-900 dark:text-white flex items-center space-x-2">
          <Flame className="w-4 h-4 text-red-600 fill-red-600" />
          <span>Most Read Worldwide</span>
        </h4>
        <span className="text-[10px] font-sans font-bold text-wapo-blue uppercase tracking-wider bg-wapo-blue/10 px-2 py-0.5">
          Live Metrics
        </span>
      </div>

      {/* Numbered List */}
      <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {articles.map((item, idx) => {
          const rank = idx + 1;
          const formattedRank = rank < 10 ? `0${rank}` : `${rank}`;
          return (
            <div
              key={item.id}
              onClick={() => onOpenArticle(item)}
              className="py-3.5 first:pt-0 last:pb-0 flex items-start space-x-3.5 group cursor-pointer"
            >
              {/* Ranking number */}
              <span className="font-headline font-bold text-2xl sm:text-3xl text-neutral-300 dark:text-neutral-700 group-hover:text-wapo-blue transition-colors leading-none shrink-0 w-8">
                {formattedRank}
              </span>

              {/* Title & Info */}
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase text-wapo-blue tracking-wider font-sans">
                  {item.category}
                </span>
                <h5 className="font-serif font-bold text-xs sm:text-sm text-neutral-900 dark:text-neutral-100 group-hover:text-wapo-blue transition-colors leading-snug line-clamp-2 mt-0.5">
                  {item.title}
                </h5>
                <div className="flex items-center space-x-3 text-[10px] text-neutral-400 mt-1.5 font-sans">
                  <span>{item.readTime}</span>
                  <span>&bull;</span>
                  <span className="flex items-center space-x-1">
                    <MessageSquare className="w-3 h-3 text-neutral-400" />
                    <span>{item.commentsCount}</span>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
