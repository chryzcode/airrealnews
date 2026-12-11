import React from 'react';
import { ExternalLink, Info, Sparkles, Megaphone } from 'lucide-react';
import { AdCampaign } from '../types/news';

interface AdBannerProps {
  campaign?: AdCampaign;
  placement: 'top-billboard' | 'sidebar' | 'in-feed';
  onAdClick?: (campaignId: string) => void;
  onOpenAdCMS?: () => void;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  campaign,
  placement,
  onAdClick,
  onOpenAdCMS,
}) => {
  const handleClick = () => {
    if (campaign) {
      if (onAdClick) onAdClick(campaign.id);
      window.open(campaign.targetUrl, '_blank', 'noopener,noreferrer');
    } else if (onOpenAdCMS) {
      onOpenAdCMS();
    }
  };

  // If no campaign is active, display professional ARN Corporate Advertising Slot
  if (!campaign || !campaign.active) {
    if (placement === 'top-billboard') {
      return (
        <div className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-sm p-2.5 my-3 text-center flex items-center justify-between text-xs text-neutral-500">
          <div className="flex items-center space-x-2">
            <span className="bg-neutral-200 dark:bg-neutral-800 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-sm text-neutral-600 dark:text-neutral-400">
              Advertisement
            </span>
            <span className="font-semibold text-neutral-700 dark:text-neutral-300">
              Partner with Air Real News — Reach 2.4M Aerospace, Defense &amp; Geopolitical Decision Makers
            </span>
          </div>
          {onOpenAdCMS && (
            <button
              onClick={onOpenAdCMS}
              className="font-bold text-wapo-blue hover:underline flex items-center space-x-1"
            >
              <span>Manage Ads</span>
              <Megaphone className="w-3 h-3 ml-1" />
            </button>
          )}
        </div>
      );
    }
    return null;
  }

  // Top Billboard Style
  if (placement === 'top-billboard') {
    return (
      <div className="w-full bg-neutral-900 text-white rounded-sm overflow-hidden border border-neutral-800 my-4 relative group cursor-pointer" onClick={handleClick}>
        <div className="flex flex-col sm:flex-row items-center justify-between p-3 sm:p-4 gap-4">
          <div className="flex items-center space-x-3.5 flex-1">
            <img
              src={campaign.imageUrl}
              alt={campaign.clientName}
              className="w-16 h-12 sm:w-20 sm:h-14 rounded-sm object-cover border border-neutral-700 shrink-0"
            />
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="bg-neutral-700 text-white text-[9px] font-bold uppercase px-1.5 py-0.5 tracking-wider">
                  {campaign.badgeText || 'Sponsored'}
                </span>
                <span className="text-xs text-neutral-400 font-bold">{campaign.clientName}</span>
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-gray-100 group-hover:text-wapo-blueLight transition-colors line-clamp-1">
                {campaign.title}
              </h4>
              <p className="text-[11px] text-neutral-400 line-clamp-1">
                {campaign.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <span className="hidden md:inline text-[11px] text-neutral-400">Click to learn more</span>
            <div className="bg-wapo-blue group-hover:bg-wapo-blueDark text-white font-bold text-xs px-3.5 py-2 rounded-sm flex items-center space-x-1 transition-colors">
              <span>Visit Sponsor</span>
              <ExternalLink className="w-3.5 h-3.5 ml-1" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Sidebar Ad Style
  if (placement === 'sidebar') {
    return (
      <div 
        onClick={handleClick}
        className="bg-neutral-900 border border-neutral-800 rounded-sm overflow-hidden group cursor-pointer my-4 p-4 text-white hover:border-wapo-blue/50 transition-all"
      >
        <div className="flex items-center justify-between text-[10px] text-neutral-400 mb-2 font-sans">
          <span className="bg-neutral-800 text-wapo-blueLight font-bold px-1.5 py-0.5">
            {campaign.badgeText || 'Partner Promotion'}
          </span>
          <span className="text-neutral-500">Advertisement</span>
        </div>

        <div className="relative aspect-[16/9] rounded-sm overflow-hidden mb-3">
          <img
            src={campaign.imageUrl}
            alt={campaign.clientName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        <h5 className="font-bold text-sm text-gray-100 group-hover:text-wapo-blueLight transition-colors leading-snug mb-1">
          {campaign.title}
        </h5>
        <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed mb-3">
          {campaign.tagline}
        </p>

        <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-300">
          <span className="font-semibold text-neutral-400 text-[11px]">{campaign.clientName}</span>
          <span className="text-wapo-blueLight font-bold flex items-center group-hover:translate-x-1 transition-transform">
            <span>Explore</span>
            <ExternalLink className="w-3 h-3 ml-1" />
          </span>
        </div>
      </div>
    );
  }

  // In-Feed Native Style
  return (
    <div
      onClick={handleClick}
      className="bg-gradient-to-r from-neutral-900 to-neutral-950 text-white rounded-sm border border-neutral-700 p-4 sm:p-5 my-6 flex flex-col sm:flex-row items-center gap-4 cursor-pointer group hover:border-wapo-blue transition-colors"
    >
      <img
        src={campaign.imageUrl}
        alt={campaign.clientName}
        className="w-full sm:w-36 h-28 object-cover rounded-sm shrink-0 border border-neutral-800"
      />
      <div className="flex-1">
        <div className="flex items-center space-x-2 text-[10px] font-bold text-neutral-400 mb-1">
          <span className="bg-neutral-700 text-white px-1.5 py-0.5">Sponsored Insight</span>
          <span>&bull;</span>
          <span>{campaign.clientName}</span>
        </div>
        <h4 className="font-serif font-bold text-base text-gray-100 group-hover:text-wapo-blueLight transition-colors leading-snug mb-1">
          {campaign.title}
        </h4>
        <p className="text-xs text-neutral-300 line-clamp-2">
          {campaign.tagline}
        </p>
      </div>
      <div className="shrink-0 w-full sm:w-auto text-right">
        <span className="inline-flex items-center space-x-1 bg-wapo-blue hover:bg-wapo-blueDark text-white text-xs font-bold px-3 py-2 rounded-sm">
          <span>Read Briefing</span>
          <ExternalLink className="w-3 h-3 ml-1" />
        </span>
      </div>
    </div>
  );
};

