import React from 'react';
import { 
  Bookmark, 
  Share2, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  FileText
} from 'lucide-react';
import { Article, LiveUpdate } from '../types/news';
import { LiveUpdatesWidget } from './LiveUpdatesWidget';
import { getSafeArticleImage, handleImageError } from '../utils/imageFallback';

interface HeroSectionProps {
  leadArticle: Article;
  sideArticles: Article[];
  liveUpdates: LiveUpdate[];
  onOpenArticle: (article: Article) => void;
  onOpenCMS: () => void;
  onToggleBookmark: (articleId: string) => void;
  isBookmarked: boolean;
  onSyncLiveWire?: () => void;
  isSyncingWire?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  leadArticle,
  sideArticles,
  liveUpdates,
  onOpenArticle,
  onOpenCMS,
  onToggleBookmark,
  isBookmarked,
  onSyncLiveWire,
  isSyncingWire,
}) => {
  return (
    <section className="mb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start border-t border-neutral-300 dark:border-wapo-nightRule pt-6">
        <div className="lg:col-span-3 order-2 lg:order-1">
          <span className="wapo-kicker text-[11px]">{leadArticle.category}</span>
          <h2
            onClick={() => onOpenArticle(leadArticle)}
            className="mt-2 text-2xl sm:text-3xl lg:text-[2rem] font-headline font-bold leading-[1.12] tracking-tight text-neutral-900 dark:text-white cursor-pointer hover:text-wapo-blue"
          >
            {leadArticle.title}
          </h2>
          {leadArticle.subtitle && (
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
              {leadArticle.subtitle}
            </p>
          )}
          <div className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
            {leadArticle.author.name}
            {leadArticle.author.bureau && <span> &bull; {leadArticle.author.bureau}</span>}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-500">
            <Clock className="w-3.5 h-3.5" />
            <span>{leadArticle.publishedAt}</span>
            <span>&bull;</span>
            <span>{leadArticle.readTime}</span>
          </div>
          <div className="mt-5 flex items-center gap-4 text-sm">
            <button
              onClick={() => onOpenArticle(leadArticle)}
              className="font-bold text-wapo-blue hover:underline underline-offset-4"
            >
              Read the full story <ArrowRight className="inline w-4 h-4 ml-1" />
            </button>
            <button
              onClick={() => onToggleBookmark(leadArticle.id)}
              className={isBookmarked ? 'text-wapo-blue' : 'text-neutral-500 hover:text-wapo-blue'}
              title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Article'}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => {
                if (navigator.clipboard) navigator.clipboard.writeText(window.location.href);
              }}
              className="text-neutral-500 hover:text-wapo-blue"
              title="Share Article (Link copied)"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <figure className="lg:col-span-6 order-1 lg:order-2">
          <div
            className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900 cursor-pointer"
            onClick={() => onOpenArticle(leadArticle)}
          >
            <img
              src={getSafeArticleImage(leadArticle.imageUrl, leadArticle.category)}
              alt={leadArticle.title}
              onError={handleImageError(leadArticle.category)}
              className="w-full h-full object-cover"
              loading="eager"
            />
          </div>
          {leadArticle.imageCaption && (
            <figcaption className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-500">
              {leadArticle.imageCaption}
            </figcaption>
          )}
        </figure>

        <aside className="lg:col-span-3 order-3 lg:border-l lg:border-wapo-nightRule lg:pl-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            {sideArticles.map((article) => (
              <article
                key={article.id}
                onClick={() => onOpenArticle(article)}
                className="group cursor-pointer border-b border-neutral-200 dark:border-wapo-nightRule pb-5 last:border-0"
              >
                <div className="aspect-[16/9] overflow-hidden bg-neutral-900 mb-2">
                  <img
                    src={getSafeArticleImage(article.imageUrl, article.category)}
                    alt={article.title}
                    onError={handleImageError(article.category)}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <h3 className="font-headline text-lg sm:text-xl font-bold leading-tight text-neutral-900 dark:text-white group-hover:text-wapo-blue">
                  {article.title}
                </h3>
                <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-500">{article.publishedAt}</p>
              </article>
            ))}
          </div>
        </aside>
      </div>

      {leadArticle.keyTakeaways && leadArticle.keyTakeaways.length > 0 && (
        <div className="mt-7 border-y border-neutral-300 dark:border-wapo-nightRule py-4">
          <h4 className="wapo-kicker text-[11px] mb-2 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Key Developments Verified by ARN</span>
          </h4>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
            {leadArticle.keyTakeaways.map((point, index) => (
              <li key={index} className="flex items-start text-sm text-neutral-700 dark:text-neutral-300">
                <span className="text-wapo-blue font-bold mr-2">&bull;</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8">
        <LiveUpdatesWidget
          updates={liveUpdates}
          onOpenCMS={onOpenCMS}
          onSyncLiveWire={onSyncLiveWire}
          isSyncingWire={isSyncingWire}
        />
      </div>
    </section>
  );
};
