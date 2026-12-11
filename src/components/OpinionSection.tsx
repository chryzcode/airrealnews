import React from 'react';
import { Quote, ArrowRight } from 'lucide-react';
import { Article } from '../types/news';

interface OpinionSectionProps {
  opinions: Article[];
  onOpenArticle: (article: Article) => void;
}

export const OpinionSection: React.FC<OpinionSectionProps> = ({
  opinions,
  onOpenArticle,
}) => {
  if (opinions.length === 0) return null;

  return (
    <section className="mb-14 bg-wapo-cream dark:bg-wapo-night border-t border-b border-neutral-200 dark:border-wapo-nightRule py-8 sm:py-10 px-6 sm:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-300 dark:border-neutral-700 pb-4 mb-8">
        <div>
          <span className="wapo-kicker text-[11px] flex items-center space-x-1.5">
            <Quote className="w-3.5 h-3.5 text-wapo-blue" />
            <span>Analysis &amp; Opinion</span>
          </span>
          <h3 className="font-headline text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white mt-1">
            Independent Aerospace &amp; Geopolitical Perspectives
          </h3>
        </div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm hidden md:block font-sans">
          Rigorous analysis by Air Real News senior correspondents, defense fellows, and aviation legal analysts.
        </p>
      </div>

      {/* Grid of Opinions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {opinions.map((op) => (
          <div
            key={op.id}
            onClick={() => onOpenArticle(op)}
            className="flex flex-col justify-between group cursor-pointer border-t border-neutral-300 dark:border-neutral-700 pt-5"
          >
            <div>
              {/* Author Row */}
              <div className="flex items-center space-x-3 mb-4">
                <img
                  src={op.author.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
                  alt={op.author.name}
                  className="w-12 h-12 rounded-full object-cover border border-neutral-300 dark:border-neutral-600"
                />
                <div>
                  <h4 className="font-bold text-neutral-900 dark:text-white text-sm group-hover:text-wapo-blue transition-colors font-sans">
                    {op.author.name}
                  </h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-1 font-sans">
                    {op.author.role}
                  </p>
                  {op.author.bureau && (
                    <p className="text-[11px] text-neutral-400 dark:text-neutral-500 font-sans">{op.author.bureau}</p>
                  )}
                </div>
              </div>

              {/* Headline */}
              <h4 className="text-lg sm:text-xl font-headline font-bold leading-snug text-neutral-900 dark:text-white group-hover:text-wapo-blue transition-colors mb-3">
                {op.title}
              </h4>

              {/* Pull quote if available */}
              {op.pullQuote ? (
                <div className="border-l-2 border-wapo-blue pl-3 py-1 my-3 text-xs sm:text-sm italic text-neutral-700 dark:text-neutral-300 leading-relaxed font-serif">
                  &ldquo;{op.pullQuote.text}&rdquo;
                </div>
              ) : (
                <p className="text-xs text-neutral-600 dark:text-neutral-300 line-clamp-3 leading-relaxed mb-4 font-sans">
                  {op.content[0]}
                </p>
              )}
            </div>

            {/* Read Article Trigger */}
            <div className="mt-5 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs text-wapo-blue">
              <span className="font-semibold font-sans">{op.readTime}</span>
              <span className="flex items-center space-x-1 font-bold group-hover:translate-x-1 transition-transform">
                <span>Read Full Analysis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
