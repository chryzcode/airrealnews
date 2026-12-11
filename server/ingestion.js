import { db } from './db.js';

// Intelligent topic classification across all ARN editorial beats
export function determineCategory(title, description, fallbackCategory = 'World') {
  const text = `${title} ${description}`.toLowerCase();

  // 1. Investigation
  if (/\b(investigat|probe|secret|revealed|uncovered|whistleblower|inquiry|scandal|dossier|leak|fraud|hack|evasion|covert)\b/i.test(text)) {
    return 'Investigation';
  }

  // 2. Strategic Analysis
  if (/\b(why |how |behind |insight|explained|perspective|assessment|verdict|deep dive|analysis|what you need to know)\b/i.test(text)) {
    return 'Analysis';
  }

  // 3. Air & Aerospace — keywords kept specific so generic words like "flight",
  // "pilot" or "corridor" (e.g. "escape flight", "pilot scheme", "aid corridor") don't misfire.
  if (/\b(aviation|aircraft|airline|airport|airfare|boeing|airbus|cockpit|faa|icao|transponder|fuselage|runway|aerospace|avionics|air traffic|air corridor|air crash|flight attendant|flight path|flight number|flight crew|jet)\b/i.test(text)) {
    return 'Air & Aerospace';
  }

  // 4. Defense & Security — bare "strike"/"security"/"kill" are too ambiguous
  // (labour strikes, food security) so they are scoped to real security contexts.
  if (/\b(military|defense|defence|missile|nato|weapon|army|combat|drone|surveillance|warfare|radar|soldier|air force|navy|troops|casualt|armed forces|national security|air strike|airstrike|missile strike|military strike)\b/i.test(text)) {
    return 'Defense & Security';
  }

  // 5. Climate & Tech
  if (/\b(climate|tech|technology|artificial intelligence| ai |cyber|satellite|clean energy|emissions|space|chip|software|science|green|battery|environment|saf |solar)\b/i.test(text)) {
    return 'Climate & Tech';
  }

  // 6. Economy
  if (/\b(econom|market|stock|inflation|trade|bank|tariff|revenue|shares|invest|crypto|financ|ceo|job|cut|interest rate|profit|cost of living)\b/i.test(text)) {
    return 'Economy';
  }

  // 7. Geopolitics
  if (/\b(geopolitic|diplomat|treaty|sanction|election|summit|un |presiden|prime minister|parliament|foreign ministry|accord|ambassador|trump|biden|putin|china|russia|democrat|republican)\b/i.test(text)) {
    return 'Geopolitics';
  }

  return fallbackCategory || 'World';
}

// Verified fallback images per editorial beat (only used if both RSS and page og:image fail)
export function getBeatImage(category) {
  switch (category) {
    case 'Air & Aerospace':
      return 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80';
    case 'Defense & Security':
      return 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80';
    case 'Economy':
    case 'Analysis':
      return 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80';
    case 'Climate & Tech':
      return 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80';
    case 'Investigation':
      return 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';
    case 'National':
    case 'Geopolitics':
    default:
      return 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80';
  }
}

export function isFallbackStockImage(url) {
  return !url || url.startsWith('https://images.unsplash.com/');
}

// Decode XML/HTML character entities. Feeds commonly HTML-encode URLs (e.g.
// Guardian & Al Jazeera URLs arrive with `&amp;`), which turns a signed image
// request into an invalid one. `&amp;` is decoded last so double-decoding never occurs.
function decodeEntities(str) {
  if (!str) return str;
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

// Pull the CDATA or plain-text capture out of a tag match. Uses ?? (not ||) so
// an empty CDATA body stays empty instead of falling through.
function matchText(match, stripHtml = false) {
  if (!match) return '';
  let value = match[1] ?? match[2] ?? '';
  if (stripHtml) value = value.replace(/<[^>]+>/g, ' ');
  return decodeEntities(value.replace(/\s+/g, ' ').trim());
}

function isLikelyLogoOrPixel(url) {
  if (!url || typeof url !== 'string') return true;
  if (url.startsWith('data:') || url.length < 12) return true;
  return /(?:^|\/|_|-)(?:logo|favicon|site-icon|apple-touch-icon|punch-logo|1x1|pixel|spacer|blank|spinner|loader|avatar|emoji)(?:[._/-]|$)/i.test(url)
    || /s\.w\.org\/images\/core\/emoji/i.test(url)
    || /gravatar\.com/i.test(url);
}

export function upgradeImageUrl(url) {
  if (!url) return null;
  let cleaned = decodeEntities(url.trim());
  if (cleaned.startsWith('//')) cleaned = `https:${cleaned}`;
  // Upgrade tiny BBC RSS thumbnails (240px / 320px / 480px) to sharp 976px HD
  cleaned = cleaned.replace(
    /^(https:\/\/ichef\.bbci\.co\.uk\/ace\/standard\/)(?:240|320|480)(\/)/i,
    '$1976$2'
  );
  return cleaned;
}

function needsOgImageUpgrade(url) {
  if (!url) return true;
  if (isLikelyLogoOrPixel(url)) return true;
  // Guardian RSS sends tiny 140px signed thumbnails; article og:image gives full 1200px signed photo
  if (/i\.guim\.co\.uk\/.*width=140\b/i.test(url)) return true;
  return false;
}

function normalizeCandidateUrl(rawUrl, baseUrl = null) {
  if (!rawUrl) return null;
  const decoded = decodeEntities(rawUrl.trim());
  if (!decoded || isLikelyLogoOrPixel(decoded)) return null;
  try {
    const resolved = baseUrl ? new URL(decoded, baseUrl).toString() : decoded;
    if (!/^https?:\/\//i.test(resolved)) return null;
    return upgradeImageUrl(resolved);
  } catch {
    return null;
  }
}

// Extract the best real image URL from an RSS <item> across media:content,
// media:thumbnail, enclosure, content:encoded, and description HTML.
function extractRssImage(itemXml, itemLink) {
  // 1. Inspect <media:content>, <media:thumbnail>, <enclosure> tags (single or double quotes)
  const mediaTags = itemXml.matchAll(/<(?:media:content|media:thumbnail|enclosure)\b([^>]*)>/gi);
  for (const tagMatch of mediaTags) {
    const attrs = tagMatch[1] || '';
    const urlMatch = attrs.match(/\burl\s*=\s*(['"])([^'"]+)\1/i);
    if (!urlMatch) continue;
    const rawUrl = urlMatch[2];
    const isImageAttr =
      /\bmedium\s*=\s*(['"])image\1/i.test(attrs) ||
      /\btype\s*=\s*(['"])image\/[^'"]+\1/i.test(attrs) ||
      /\.(?:jpg|jpeg|png|webp|avif|gif)(?:[?#]|$)/i.test(rawUrl) ||
      /(?:ichef\.bbci\.co\.uk|images\.mktw\.net|i\.guim\.co\.uk|static01\.nyt\.com|npr\.brightspotcdn\.com|s\.france24\.com|e3\.365dm\.com|wp-content\/uploads)/i.test(rawUrl);
    if (!isImageAttr) continue;
    const candidate = normalizeCandidateUrl(rawUrl, itemLink);
    if (candidate) return candidate;
  }

  // 2. Inspect <content:encoded> and <description> HTML <img> tags
  const contentBlocks = [];
  const encodedMatch = itemXml.match(/<content:encoded>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/content:encoded>/i);
  if (encodedMatch) contentBlocks.push(encodedMatch[1] ?? encodedMatch[2] ?? '');
  const descMatch = itemXml.match(/<description>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/description>/i);
  if (descMatch) contentBlocks.push(descMatch[1] ?? descMatch[2] ?? '');

  for (const rawHtml of contentBlocks) {
    if (!rawHtml) continue;
    // Decode entities when publishers escape <img> tags inside XML text
    const html = rawHtml.includes('&lt;img') ? decodeEntities(rawHtml) : rawHtml;
    const imgTags = html.matchAll(/<img\b([^>]*)>/gi);
    for (const imgMatch of imgTags) {
      const attrs = imgMatch[1] || '';
      if (/\b(?:width|height)\s*=\s*(['"])1\1/i.test(attrs)) continue;
      const srcMatch =
        attrs.match(/\b(?:data-src|data-lazy-src|src)\s*=\s*(['"])([^'"]+)\1/i);
      if (srcMatch) {
        const candidate = normalizeCandidateUrl(srcMatch[2], itemLink);
        if (candidate) return candidate;
      }
    }
  }

  return null;
}

// Fetch the article webpage and extract og:image or twitter:image when the RSS
// feed lacks an image (e.g. Al Jazeera, Punch, Daily Trust, Arise, Nairametrics)
// or only supplies a tiny thumbnail (Guardian 140px).
export async function fetchPageOgImage(articleUrl) {
  if (!articleUrl || !/^https?:\/\//i.test(articleUrl)) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch(articleUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
      },
      signal: controller.signal
    });
    if (!res.ok) return null;

    // Only read head portion of HTML for speed
    const html = (await res.text()).slice(0, 80000);
    const patterns = [
      /<meta[^>]+(?:property|name)\s*=\s*(['"])(?:og:image:secure_url|og:image|twitter:image:src|twitter:image)\1[^>]+content\s*=\s*(['"])([^'"]+)\2/i,
      /<meta[^>]+content\s*=\s*(['"])([^'"]+)\1[^>]+(?:property|name)\s*=\s*(['"])(?:og:image:secure_url|og:image|twitter:image:src|twitter:image)\3/i
    ];

    for (let i = 0; i < patterns.length; i++) {
      const match = html.match(patterns[i]);
      if (match) {
        const raw = i === 0 ? match[3] : match[2];
        const candidate = normalizeCandidateUrl(raw, articleUrl);
        if (candidate) return candidate;
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

// Extract clean, real body paragraphs from <content:encoded> when present,
// removing HTML boilerplate and WordPress syndication footers.
function extractRealParagraphs(itemXml, description, sourceName) {
  const encodedMatch = itemXml.match(/<content:encoded>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/content:encoded>/i);
  const rawHtml = encodedMatch ? (encodedMatch[1] ?? encodedMatch[2] ?? '') : '';

  const paragraphs = [];
  if (rawHtml) {
    const cleanedHtml = rawHtml
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<figure[\s\S]*?<\/figure>/gi, '');

    const pMatches = cleanedHtml.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi);
    for (const pm of pMatches) {
      const text = decodeEntities(pm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      if (!text || text.length < 30) continue;
      if (/^The post .* appeared first on /i.test(text)) continue;
      if (/^Read More:/i.test(text)) continue;
      if (!paragraphs.includes(text)) paragraphs.push(text);
      if (paragraphs.length >= 6) break;
    }
  }

  const cleanDesc = (description || '')
    .replace(/The post .* appeared first on .*$/i, '')
    .replace(/Read More:\s*https?:\/\/\S+/gi, '')
    .trim();

  if (paragraphs.length === 0 && cleanDesc) {
    paragraphs.push(cleanDesc);
  } else if (cleanDesc && paragraphs[0] && !paragraphs[0].includes(cleanDesc.slice(0, 40))) {
    paragraphs.unshift(cleanDesc);
  }

  return {
    subtitle: cleanDesc ? cleanDesc.slice(0, 220) + (cleanDesc.length > 220 ? '...' : '') : `${sourceName} wire dispatch`,
    paragraphs: paragraphs.slice(0, 6)
  };
}

// Native RSS Parser
function parseRss(xml, defaultCategory, sourceName, authorId, fixedCategory = false) {
  const items = [];
  const itemMatches = xml.matchAll(/<item[\s\S]*?<\/item>/gi);

  for (const match of itemMatches) {
    const itemXml = match[0];
    const titleMatch = itemXml.match(/<title>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/title>/i);
    const descMatch = itemXml.match(/<description>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/description>/i);
    const linkMatch = itemXml.match(/<link>(?:<!\[CDATA\[([\s\S]*?)\]\]>|([\s\S]*?))<\/link>/i);
    const dateMatch = itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);

    const title = matchText(titleMatch);
    const description = matchText(descMatch, true);
    const link = matchText(linkMatch);
    const pubDateStr = dateMatch ? dateMatch[1].trim() : new Date().toUTCString();

    const category = fixedCategory ? defaultCategory : determineCategory(title, description, defaultCategory);
    const imageUrl = extractRssImage(itemXml, link);
    const { subtitle, paragraphs } = extractRealParagraphs(itemXml, description, sourceName);

    if (title && link && paragraphs.length > 0) {
      items.push({
        title,
        description: subtitle,
        paragraphs,
        link,
        pubDateStr,
        imageUrl,
        category,
        sourceName,
        authorId
      });
    }
  }

  return items;
}

// Verified live RSS wires across all ARN editorial beats.
// Every authorId below must exist in the staff table (see db.js) to satisfy the
// articles.author_id foreign key constraint.
const WIRE_FEEDS = [
  // --- Nigeria National Desk ---
  {
    url: 'https://punchng.com/feed/',
    category: 'National',
    sourceName: 'The Punch',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://www.vanguardngr.com/feed/',
    category: 'National',
    sourceName: 'Vanguard Nigeria',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://www.premiumtimesng.com/feed',
    category: 'National',
    sourceName: 'Premium Times',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://www.channelstv.com/feed/',
    category: 'National',
    sourceName: 'Channels Television',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://dailytrust.com/feed/',
    category: 'National',
    sourceName: 'Daily Trust',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://tribuneonlineng.com/feed/',
    category: 'National',
    sourceName: 'Nigerian Tribune',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://thewhistler.ng/feed/',
    category: 'National',
    sourceName: 'The Whistler',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://www.arise.tv/feed/',
    category: 'National',
    sourceName: 'Arise News',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://www.thisdaylive.com/index.php/feed/',
    category: 'National',
    sourceName: 'ThisDay Live',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://www.sunnewsonline.com/feed/',
    category: 'National',
    sourceName: 'The Sun Nigeria',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },
  {
    url: 'https://www.blueprint.ng/feed/',
    category: 'National',
    sourceName: 'Blueprint Nigeria',
    authorId: 'staff-wire-nigeria',
    fixed: true
  },

  // --- Nigeria Business & Economy Desk ---
  {
    url: 'https://nairametrics.com/feed/',
    category: 'Economy',
    sourceName: 'Nairametrics',
    authorId: 'staff-wire-nigeria-biz',
    fixed: true
  },
  {
    url: 'https://businessday.ng/feed/',
    category: 'Economy',
    sourceName: 'BusinessDay Nigeria',
    authorId: 'staff-wire-nigeria-biz',
    fixed: true
  },

  // --- Global World & Geopolitics ---
  {
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    category: 'World',
    sourceName: 'BBC World News',
    authorId: 'staff-wire-bbc'
  },
  {
    url: 'https://www.aljazeera.com/xml/rss/all.xml',
    category: 'World',
    sourceName: 'Al Jazeera Global Wire',
    authorId: 'staff-wire-global'
  },
  {
    url: 'https://www.theguardian.com/world/rss',
    category: 'World',
    sourceName: 'The Guardian World Wire',
    authorId: 'staff-wire-global'
  },
  {
    url: 'https://feeds.skynews.com/feeds/rss/world.xml',
    category: 'World',
    sourceName: 'Sky News International Wire',
    authorId: 'staff-wire-global'
  },
  {
    url: 'https://www.france24.com/en/rss',
    category: 'World',
    sourceName: 'France 24 Global Wire',
    authorId: 'staff-wire-global'
  },
  {
    url: 'https://feeds.npr.org/1004/rss.xml',
    category: 'World',
    sourceName: 'NPR International Wire',
    authorId: 'staff-wire-global'
  },
  {
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
    category: 'World',
    sourceName: 'New York Times World Wire',
    authorId: 'staff-wire-global'
  },
  {
    url: 'https://www.theguardian.com/world/europe-news/rss',
    category: 'Geopolitics',
    sourceName: 'The Guardian Europe Wire',
    authorId: 'staff-wire-global'
  },

  // --- Economy & Markets ---
  {
    url: 'https://feeds.bbci.co.uk/news/business/rss.xml',
    category: 'Economy',
    sourceName: 'BBC Business Wire',
    authorId: 'staff-wire-bbc'
  },
  {
    url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114',
    category: 'Economy',
    sourceName: 'CNBC Global Wire',
    authorId: 'staff-wire-economy'
  },
  {
    url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664',
    category: 'Economy',
    sourceName: 'CNBC Markets Wire',
    authorId: 'staff-wire-economy'
  },
  {
    url: 'https://feeds.marketwatch.com/marketwatch/topstories/',
    category: 'Economy',
    sourceName: 'MarketWatch Wire',
    authorId: 'staff-wire-economy'
  },

  // --- Climate & Tech ---
  {
    url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
    category: 'Climate & Tech',
    sourceName: 'BBC Tech & Science Wire',
    authorId: 'staff-wire-bbc'
  },
  {
    url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml',
    category: 'Climate & Tech',
    sourceName: 'BBC Global Climate Wire',
    authorId: 'staff-wire-bbc'
  },
  {
    url: 'https://www.space.com/feeds/all',
    category: 'Climate & Tech',
    sourceName: 'Space.com Aerospace Wire',
    authorId: 'staff-wire-space'
  },
  {
    url: 'https://www.nasa.gov/rss/dyn/breaking_news.rss',
    category: 'Climate & Tech',
    sourceName: 'NASA Newsroom Wire',
    authorId: 'staff-wire-space'
  },

  // --- Defense & Security ---
  {
    url: 'https://breakingdefense.com/feed/',
    category: 'Defense & Security',
    sourceName: 'Breaking Defense Wire',
    authorId: 'staff-wire-defense'
  },
  {
    url: 'https://www.defensenews.com/arc/outboundfeeds/rss/category/air/',
    category: 'Defense & Security',
    sourceName: 'Defense News Air Wire',
    authorId: 'staff-wire-defense'
  },
  {
    url: 'https://www.twz.com/feed',
    category: 'Defense & Security',
    sourceName: 'The War Zone Wire',
    authorId: 'staff-wire-defense'
  },
  {
    url: 'https://warontherocks.com/feed/',
    category: 'Analysis',
    sourceName: 'War on the Rocks Wire',
    authorId: 'staff-wire-defense'
  },

  // --- Air & Aerospace ---
  {
    url: 'https://simpleflying.com/feed/',
    category: 'Air & Aerospace',
    sourceName: 'Global Aerospace Wire',
    authorId: 'staff-wire-aviation'
  },
  {
    url: 'https://www.flightglobal.com/rss',
    category: 'Air & Aerospace',
    sourceName: 'FlightGlobal Wire',
    authorId: 'staff-wire-aviation'
  }
];

const FEED_TIMEOUT_MS = 10000;
const MAX_ITEMS_PER_FEED = 6;
const MAX_ITEM_AGE_MS = 7 * 24 * 60 * 60 * 1000; // ignore wire items older than 7 days

// Fetch and parse a single wire feed. Never throws — returns [] on failure so a
// single dead source can never take down the whole ingestion cycle.
async function fetchFeedItems(feed) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FEED_TIMEOUT_MS);

  try {
    const res = await fetch(feed.url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AirRealNews/2.0)' },
      signal: controller.signal
    });

    if (!res.ok) {
      console.warn(`[ARN Ingestion] Failed to fetch ${feed.sourceName}: status ${res.status}`);
      return [];
    }

    const xml = await res.text();
    const now = Date.now();
    return parseRss(xml, feed.category, feed.sourceName, feed.authorId, feed.fixed)
      .filter((item) => now - new Date(toIsoDate(item.pubDateStr)).getTime() <= MAX_ITEM_AGE_MS)
      .slice(0, MAX_ITEMS_PER_FEED);
  } catch (err) {
    console.warn(`[ARN Ingestion] Feed fetch error for ${feed.sourceName}:`, err.message);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

// Convert an RSS pubDate (RFC 822) into a valid ISO string, falling back to now.
function toIsoDate(pubDateStr) {
  const parsed = new Date(pubDateStr);
  return isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

// Persist a parsed wire item into both the live desk and the articles table.
// Recency is taken from the feed's real published date so an old story is never
// presented as if it were just published.
async function persistItem(item) {
  const ingestedAt = new Date();
  const publishedAt = toIsoDate(item.pubDateStr);
  const publishedDate = new Date(publishedAt);
  const gmtTime = `${String(publishedDate.getUTCHours()).padStart(2, '0')}:${String(publishedDate.getUTCMinutes()).padStart(2, '0')} GMT`;
  const inserted = { article: false, wire: false };

  // 1. Live Updates Table (Continuous Live Desk)
  const existingWire = await db.prepare('SELECT id FROM live_updates WHERE title = ?').get(item.title);
  if (!existingWire) {
    const wireId = `wire-live-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await db.prepare(`
      INSERT INTO live_updates (id, timestamp, time_ago, title, content, author, is_flash, category, source_url, source_name, published_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      wireId,
      gmtTime,
      'Live',
      item.title,
      item.description.slice(0, 220) + (item.description.length > 220 ? '...' : ''),
      item.sourceName,
      item.category === 'Defense & Security' || item.category === 'Air & Aerospace' ? 1 : 0,
      item.category,
      item.link,
      item.sourceName,
      publishedAt,
      ingestedAt.toISOString()
    );
    inserted.wire = true;
  }

  // 2. Articles Table (if not exists)
  const existingArticle = await db.prepare('SELECT id, image_url FROM articles WHERE title = ? OR source_url = ?').get(item.title, item.link);
  if (!existingArticle) {
    let finalImageUrl = item.imageUrl;
    if (needsOgImageUpgrade(finalImageUrl)) {
      const ogImage = await fetchPageOgImage(item.link);
      if (ogImage) finalImageUrl = ogImage;
    }
    if (!finalImageUrl || isLikelyLogoOrPixel(finalImageUrl)) {
      finalImageUrl = getBeatImage(item.category);
    }

    const artId = `arn-wire-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const wordCount = item.paragraphs.join(' ').split(/\s+/).length;
    const readMinutes = Math.max(2, Math.min(8, Math.ceil(wordCount / 180)));

    await db.prepare(`
      INSERT INTO articles (
        id, title, subtitle, category, image_url, image_caption, published_at,
        read_time, author_id, is_breaking, is_lead, key_takeaways, content,
        audio_duration, comments_count, tags, source_url, source_name, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      artId,
      item.title,
      item.description,
      item.category,
      finalImageUrl,
      `${item.sourceName} photo dispatch`,
      publishedAt,
      `${readMinutes} min read`,
      item.authorId,
      0,
      0,
      JSON.stringify([]),
      JSON.stringify(item.paragraphs),
      `${readMinutes}:00`,
      0,
      JSON.stringify([item.category, item.sourceName]),
      item.link,
      item.sourceName,
      ingestedAt.toISOString()
    );
    inserted.article = true;
  } else if (isFallbackStockImage(existingArticle.image_url) || needsOgImageUpgrade(existingArticle.image_url)) {
    // Opportunistically upgrade existing fallback/low-res images if matched in a live feed
    let upgradedImage = item.imageUrl;
    if (needsOgImageUpgrade(upgradedImage)) {
      upgradedImage = (await fetchPageOgImage(item.link)) || upgradedImage;
    }
    if (upgradedImage && !isFallbackStockImage(upgradedImage) && !isLikelyLogoOrPixel(upgradedImage)) {
      await db.prepare('UPDATE articles SET image_url = ? WHERE id = ?').run(upgradedImage, existingArticle.id);
    }
  }

  return inserted;
}

// Run async tasks with a bounded concurrency.
async function mapWithConcurrency(items, limit, worker) {
  if (!items.length) return [];
  const results = new Array(items.length);
  let nextIndex = 0;

  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await worker(items[current]);
    }
  });

  await Promise.all(runners);
  return results;
}

export async function ingestLiveFeeds() {
  console.log(`[ARN Ingestion] Fetching ${WIRE_FEEDS.length} live wire feeds across all editorial beats...`);

  const settled = await Promise.allSettled(WIRE_FEEDS.map(fetchFeedItems));

  const items = [];
  for (const result of settled) {
    if (result.status === 'fulfilled') items.push(...result.value);
  }

  // Collapse any repeated headlines up front so concurrent writers can't insert
  // the same story twice.
  const seenTitles = new Set();
  const uniqueItems = items.filter((item) => {
    if (seenTitles.has(item.title)) return false;
    seenTitles.add(item.title);
    return true;
  });

  let newArticlesCount = 0;
  let newWireCount = 0;

  const outcomes = await mapWithConcurrency(uniqueItems, 8, persistItem);
  for (const { article, wire } of outcomes) {
    if (article) newArticlesCount++;
    if (wire) newWireCount++;
  }

  console.log(`[ARN Ingestion Complete] ${newArticlesCount} new articles ingested, ${newWireCount} new live wire updates ingested.`);
  return { newArticlesCount, newWireCount };
}
