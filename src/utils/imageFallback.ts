import type { SyntheticEvent } from 'react';

const BEAT_FALLBACK_IMAGES: Record<string, string> = {
  'Air & Aerospace': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
  'Defense & Security': 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80',
  'Economy': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
  'Analysis': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
  'Climate & Tech': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
  'Investigation': 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
};

const DEFAULT_FALLBACK = 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80';

export function getSafeArticleImage(imageUrl?: string, category?: string): string {
  if (
    !imageUrl ||
    imageUrl.includes('photo-1618828665033-4f02332a7535') ||
    imageUrl.includes('photo-1509391365360-2e959784a276') ||
    imageUrl.includes('photo-1585829365295-ab7cd400c167')
  ) {
    return (category && BEAT_FALLBACK_IMAGES[category]) || DEFAULT_FALLBACK;
  }
  return imageUrl;
}

export function handleImageError(category?: string) {
  return (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    img.src = (category && BEAT_FALLBACK_IMAGES[category]) || DEFAULT_FALLBACK;
  };
}
