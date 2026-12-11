import React from 'react';
import { ShieldCheck, ArrowRight, Clock } from 'lucide-react';
import { Article } from '../types/news';
import { getSafeArticleImage, handleImageError } from '../utils/imageFallback';

interface InvestigationsSectionProps {
  articles: Article[];
  onOpenArticle: (article: Article) => void;
}

export const InvestigationsSection: React.FC<InvestigationsSectionProps> = ({
  articles,
  onOpenArticle,
}) => {
  if (articles.length === 0) return null;

  const mainInvestigation = articles[0];

  return (
    <section className="mb-14">
      {/* Header */}
      <div className="flex items-end justify-between border-b border-neutral-900 dark:border-neutral-700 pb-2 mb-6">
        <div>
          <span className="wapo-kicker text-[11px]">Forensic Data Journalism</span>
          <h3 className="font-headline text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white mt-1 flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-wapo-blue" />
            <span>Special Investigations &amp; Intelligence Bureau</span>
          </h3>
        </div>
      </div>

      {/* Main Feature Container */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          
          {/* Investigative Imagery - 7 cols */}
          <div
            className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:h-[420px] bg-black cursor-pointer overflow-hidden group"
            onClick={() => onOpenArticle(mainInvestigation)}
          >
            <img
              src={getSafeArticleImage(mainInvestigation.imageUrl, mainInvestigation.category)}
              alt={mainInvestigation.title}
              onError={handleImageError(mainInvestigation.category)}
              className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            
            <div className="absolute top-4 left-4">
              <span className="bg-neutral-900 text-white text-[11px] font-bold uppercase px-3 py-1 tracking-wider">
                ARN Verified Investigation
              </span>
            </div>

            {mainInvestigation.imageCaption && (
              <div className="absolute bottom-3 left-4 right-4 text-xs text-gray-300 italic">
                {mainInvestigation.imageCaption}
              </div>
            )}
          </div>

          {/* Editorial Findings & Story - 5 cols */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 text-xs text-neutral-500 dark:text-neutral-400 mb-2 font-sans">
                <Clock className="w-3.5 h-3.5 text-wapo-blue" />
                <span>{mainInvestigation.publishedAt}</span>
                <span>&bull;</span>
                <span className="font-semibold text-wapo-blue">{mainInvestigation.readTime}</span>
              </div>

              <h4
                onClick={() => onOpenArticle(mainInvestigation)}
                className="text-xl sm:text-2xl font-headline font-bold text-neutral-900 dark:text-white leading-tight cursor-pointer hover:text-wapo-blue transition-colors mb-3"
              >
                {mainInvestigation.title}
              </h4>

              {mainInvestigation.subtitle && (
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                  {mainInvestigation.subtitle}
                </p>
              )}

              {/* Forensic Key Findings */}
              {mainInvestigation.keyTakeaways && (
                <div className="bg-wapo-cream dark:bg-neutral-800/80 p-3.5 rounded-sm border border-neutral-200 dark:border-neutral-700 space-y-2 mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-wapo-blue wapo-kicker">
                    Forensic Disclosures:
                  </span>
                  {mainInvestigation.keyTakeaways.slice(0, 2).map((takeaway, idx) => (
                    <div key={idx} className="flex items-start text-xs text-neutral-700 dark:text-neutral-300">
                      <span className="text-wapo-blue font-bold mr-1.5">&bull;</span>
                      <span>{takeaway}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-500">
                By {mainInvestigation.author.name} ({mainInvestigation.author.bureau})
              </span>
              <button
                onClick={() => onOpenArticle(mainInvestigation)}
                className="flex items-center space-x-1.5 text-xs font-bold text-wapo-blue hover:underline"
              >
                <span>Read Full Investigation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
