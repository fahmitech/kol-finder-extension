# KOL Scraping Skill

Use this skill when implementing scraping features for TikTok and Instagram.

## Scope

This skill covers:
- Platform detection (TikTok vs Instagram)
- Tab detection (TikTok Users/Top/Videos tabs)
- DOM element selection with fallbacks
- Profile data extraction
- Video data extraction
- Scroll automation
- Data validation and cleaning

## Core Principles

1. **Defensive Extraction**: Always expect selectors to fail
2. **Fallback Chains**: Multiple selectors for each data point
3. **Data Validation**: Verify extracted data before saving
4. **Human-Like Timing**: Never scrape too fast
5. **Graceful Degradation**: Partial data is better than no data

## Platform Detection

### URL-Based Detection

```javascript
/**
 * Detect which platform the current tab is on.
 * @returns {'tiktok'|'instagram'|null}
 */
function detectPlatform() {
  const url = window.location.href;
  if (url.includes('tiktok.com')) return 'tiktok';
  if (url.includes('instagram.com')) return 'instagram';
  return null;
}
```

### TikTok Tab Detection

```javascript
/**
 * Detect which TikTok search tab is active (Users, Top, Videos).
 * @returns {'users'|'top'|'videos'|null}
 */
function detectTikTokTab() {
  const url = window.location.href;
  
  // Check URL params
  const urlParams = new URLSearchParams(window.location.search);
  const searchQuery = urlParams.get('q');
  
  if (!searchQuery) return null;
  
  // Check active tab styling
  const userTab = document.querySelector('[data-e2e="search-user-tab"]');
  const topTab = document.querySelector('[data-e2e="search-top-tab"]');
  const videoTab = document.querySelector('[data-e2e="search-video-tab"]');
  
  if (userTab?.getAttribute('aria-selected') === 'true') return 'users';
  if (topTab?.getAttribute('aria-selected') === 'true') return 'top';
  if (videoTab?.getAttribute('aria-selected') === 'true') return 'videos';
  
  // Fallback: check URL path
  if (url.includes('/search/user')) return 'users';
  if (url.includes('/search/top')) return 'top';
  if (url.includes('/search/video')) return 'videos';
  
  // Default to 'top' if on search page
  return 'top';
}
```

## Selector Configuration (2026)

### TikTok Selectors

```javascript
const TIKTOK_SELECTORS = {
  // Users Tab
  users: {
    container: '[data-e2e="search-user-container"]',
    userCard: '[data-e2e="search-user-item"]',
    username: {
      primary: '[data-e2e="search-user-unique-id"]',
      fallbacks: [
        '.user-unique-id',
        '[class*="unique-id"]',
        'a[href*="/@"]'
      ]
    },
    displayName: {
      primary: '[data-e2e="search-user-name"]',
      fallbacks: [
        '.user-name',
        '[class*="display-name"]'
      ]
    },
    followers: {
      primary: '[data-e2e="search-user-followers"]',
      fallbacks: [
        '.user-followers',
        '[class*="follower"]'
      ]
    },
    bio: {
      primary: '[data-e2e="search-user-bio"]',
      fallbacks: [
        '.user-bio',
        '[class*="signature"]'
      ]
    },
    verified: {
      primary: '[data-e2e="search-user-verified"]',
      fallbacks: [
        'svg[class*="verified"]',
        '[class*="verified-badge"]'
      ]
    }
  },
  
  // Top/Videos Tabs
  videos: {
    container: '[data-e2e="search-video-list"]',
    videoCard: '[data-e2e="search-video-item"]',
    videoLink: 'a[href*="/video/"]',
    caption: '[data-e2e="search-video-caption"]',
    author: '[data-e2e="search-video-author"]',
    authorLink: 'a[href*="/@"]',
    likes: '[data-e2e="video-like-count"]',
    thumbnail: 'img[alt*="video"]'
  }
};
```

### Instagram Selectors

```javascript
const INSTAGRAM_SELECTORS = {
  searchResults: {
    container: 'main',
    postCard: 'article',
    profileLink: 'a[href*="/"]',
    username: {
      primary: 'a[role="link"]',
      fallbacks: [
        'a[class*="Username"]',
        'span[class*="username"]'
      ]
    },
    verified: 'svg[aria-label="Verified"]'
  }
};
```

## Defensive Selector Helper

```javascript
/**
 * Try multiple selectors until one works.
 * @param {Element} element - Parent element to search within
 * @param {Object} selectorConfig - Config with primary and fallbacks
 * @returns {Element|null}
 */
function querySelector(element, selectorConfig) {
  if (typeof selectorConfig === 'string') {
    return element.querySelector(selectorConfig);
  }
  
  // Try primary
  let found = element.querySelector(selectorConfig.primary);
  if (found) return found;
  
  // Try fallbacks
  if (selectorConfig.fallbacks) {
    for (const selector of selectorConfig.fallbacks) {
      found = element.querySelector(selector);
      if (found) {
        console.warn(`Using fallback selector: ${selector}`);
        return found;
      }
    }
  }
  
  return null;
}

/**
 * Safely extract text from element using selector config.
 * @param {Element} element - Parent element
 * @param {Object} selectorConfig - Selector configuration
 * @returns {string}
 */
function extractText(element, selectorConfig) {
  const el = querySelector(element, selectorConfig);
  return el?.textContent?.trim() || '';
}
```

## TikTok Profile Extraction (Users Tab)

```javascript
/**
 * Extract profile data from TikTok user card.
 * @param {Element} userCard - User card element
 * @returns {Object|null} Profile object or null if extraction fails
 */
function extractTikTokProfile(userCard) {
  try {
    const selectors = TIKTOK_SELECTORS.users;
    
    // Extract username
    const usernameText = extractText(userCard, selectors.username);
    if (!usernameText) {
      console.warn('Username not found, skipping profile');
      return null;
    }
    
    // Clean username (remove @ if present)
    const username = usernameText.startsWith('@') 
      ? usernameText 
      : `@${usernameText}`;
    
    // Extract other fields
    const displayName = extractText(userCard, selectors.displayName);
    const followersText = extractText(userCard, selectors.followers);
    const bio = extractText(userCard, selectors.bio);
    
    // Extract profile URL
    const profileLink = userCard.querySelector('a[href*="/@"]');
    const url = profileLink ? profileLink.href : `https://www.tiktok.com/${username}`;
    
    // Check verified status
    const verifiedEl = querySelector(userCard, selectors.verified);
    const verified = verifiedEl !== null;
    
    // Parse follower count
    const followers = parseFollowerCount(followersText);
    
    // Validate required fields
    if (!username) {
      console.warn('Missing required field: username');
      return null;
    }
    
    return {
      type: 'profile',
      platform: 'tiktok',
      username,
      display_name: displayName || username,
      followers,
      bio: bio || '',
      url,
      verified,
      scraped_at: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Profile extraction failed:', error);
    return null;
  }
}
```

## TikTok Video Extraction (Top/Videos Tabs)

```javascript
/**
 * Extract video data from TikTok video card.
 * @param {Element} videoCard - Video card element
 * @param {number} position - Position in search results
 * @param {string} searchQuery - Current search query
 * @param {string} searchTab - Current tab ('top' or 'videos')
 * @returns {Object|null} Video object or null if extraction fails
 */
function extractTikTokVideo(videoCard, position, searchQuery, searchTab) {
  try {
    const selectors = TIKTOK_SELECTORS.videos;
    
    // Extract video URL
    const videoLink = videoCard.querySelector(selectors.videoLink);
    if (!videoLink) {
      console.warn('Video link not found, skipping');
      return null;
    }
    
    const videoUrl = videoLink.href;
    const videoId = extractVideoId(videoUrl);
    
    // Extract creator info
    const authorLink = videoCard.querySelector(selectors.authorLink);
    const username = authorLink?.pathname?.replace('/', '') || '';
    const displayName = extractText(videoCard, selectors.author);
    
    // Extract engagement metrics
    const likesText = extractText(videoCard, selectors.likes);
    const likes = parseEngagementCount(likesText);
    
    // Extract caption and hashtags
    const caption = extractText(videoCard, selectors.caption);
    const hashtags = extractHashtags(caption);
    
    // Extract thumbnail
    const thumbnailEl = videoCard.querySelector(selectors.thumbnail);
    const thumbnailUrl = thumbnailEl?.src || '';
    
    return {
      type: 'video',
      platform: 'tiktok',
      
      // Creator
      username,
      display_name: displayName,
      profile_url: authorLink?.href || `https://www.tiktok.com/${username}`,
      
      // Video
      video_url: videoUrl,
      video_id: videoId,
      likes,
      comments: 0, // Not available in search results
      shares: 0,   // Not available in search results
      views: 0,    // Not available in search results
      
      // Content
      caption,
      hashtags,
      thumbnail_url: thumbnailUrl,
      
      // Metadata
      search_query: searchQuery,
      search_tab: searchTab,
      position,
      scraped_at: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Video extraction failed:', error);
    return null;
  }
}
```

## Instagram Profile Extraction

```javascript
/**
 * Extract profile data from Instagram post card.
 * @param {Element} postCard - Post card element
 * @returns {Object|null} Profile object or null if extraction fails
 */
function extractInstagramProfile(postCard) {
  try {
    const selectors = INSTAGRAM_SELECTORS.searchResults;
    
    // Extract username from profile link
    const profileLink = postCard.querySelector(selectors.profileLink);
    if (!profileLink) {
      console.warn('Profile link not found, skipping');
      return null;
    }
    
    // Extract username from URL
    const username = extractUsernameFromUrl(profileLink.href);
    if (!username) {
      console.warn('Could not extract username from URL');
      return null;
    }
    
    // Extract display name
    const displayNameEl = querySelector(postCard, selectors.username);
    const displayName = displayNameEl?.textContent?.trim() || username;
    
    // Check verified status
    const verifiedEl = postCard.querySelector(selectors.verified);
    const verified = verifiedEl !== null;
    
    return {
      type: 'profile',
      platform: 'instagram',
      username: `@${username}`,
      display_name: displayName,
      followers: 0, // Not available in search results
      bio: '',      // Not available in search results
      url: `https://www.instagram.com/${username}/`,
      verified,
      scraped_at: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Instagram profile extraction failed:', error);
    return null;
  }
}
```

## Data Parsing Helpers

```javascript
/**
 * Parse follower count from text (handles K, M, B suffixes).
 * @param {string} text - Follower count text (e.g., "1.2K", "45.6M")
 * @returns {number} Numeric follower count
 */
function parseFollowerCount(text) {
  if (!text) return 0;
  
  // Remove non-numeric characters except . K M B
  const cleaned = text.replace(/[^0-9.KMB]/gi, '');
  const match = cleaned.match(/([\d.]+)([KMB])?/i);
  
  if (!match) return 0;
  
  const num = parseFloat(match[1]);
  const suffix = match[2]?.toUpperCase();
  
  if (suffix === 'K') return Math.floor(num * 1000);
  if (suffix === 'M') return Math.floor(num * 1000000);
  if (suffix === 'B') return Math.floor(num * 1000000000);
  
  return Math.floor(num);
}

/**
 * Parse engagement count (likes, comments, etc.).
 * Same logic as parseFollowerCount.
 */
function parseEngagementCount(text) {
  return parseFollowerCount(text);
}

/**
 * Extract hashtags from caption text.
 * @param {string} caption - Caption text
 * @returns {string[]} Array of hashtags (without #)
 */
function extractHashtags(caption) {
  if (!caption) return [];
  
  const hashtagRegex = /#(\w+)/g;
  const matches = caption.matchAll(hashtagRegex);
  
  return Array.from(matches, m => m[1]);
}

/**
 * Extract video ID from TikTok video URL.
 * @param {string} url - Video URL
 * @returns {string} Video ID
 */
function extractVideoId(url) {
  const match = url.match(/\/video\/(\d+)/);
  return match ? match[1] : '';
}

/**
 * Extract username from Instagram URL.
 * @param {string} url - Profile or post URL
 * @returns {string} Username
 */
function extractUsernameFromUrl(url) {
  const match = url.match(/instagram\.com\/([^/]+)/);
  return match ? match[1] : '';
}
```

## Auto-Scroll Logic

```javascript
/**
 * Scroll to bottom of page with human-like behavior.
 * @param {Object} options - Scroll options
 * @param {number} options.maxScrolls - Maximum scroll iterations
 * @param {Function} options.onScroll - Callback after each scroll
 * @returns {Promise<number>} Number of scrolls performed
 */
async function autoScroll({ maxScrolls = 50, onScroll = null } = {}) {
  let scrollCount = 0;
  let previousHeight = document.body.scrollHeight;
  let noChangeCount = 0;
  
  while (scrollCount < maxScrolls) {
    // Scroll down with variation
    const distance = 300 + Math.random() * 400;
    await smoothScroll(distance);
    
    // Random delay
    await sleep(randomDelay(2000, 4000));
    
    // Occasional reverse scroll (human-like)
    if (Math.random() < 0.1) {
      await smoothScroll(-(50 + Math.random() * 100));
      await sleep(randomDelay(500, 1000));
    }
    
    // Occasional idle period
    if (Math.random() < 0.2) {
      await sleep(randomDelay(3000, 6000));
    }
    
    scrollCount++;
    
    // Callback after scroll
    if (onScroll) {
      await onScroll(scrollCount);
    }
    
    // Check if we reached bottom (no new content loaded)
    const currentHeight = document.body.scrollHeight;
    if (currentHeight === previousHeight) {
      noChangeCount++;
      if (noChangeCount >= 3) {
        console.log('Reached bottom of page');
        break;
      }
    } else {
      noChangeCount = 0;
    }
    previousHeight = currentHeight;
  }
  
  return scrollCount;
}

/**
 * Smooth scroll with easing animation.
 * @param {number} distance - Distance to scroll (pixels)
 * @returns {Promise<void>}
 */
async function smoothScroll(distance) {
  const duration = 500 + Math.random() * 500;
  const startTime = Date.now();
  const startPos = window.scrollY;
  
  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }
  
  return new Promise(resolve => {
    function scroll() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeInOutQuad(progress);
      
      window.scrollTo(0, startPos + distance * eased);
      
      if (progress < 1) {
        requestAnimationFrame(scroll);
      } else {
        resolve();
      }
    }
    
    requestAnimationFrame(scroll);
  });
}
```

## Data Validation

```javascript
/**
 * Validate profile data before saving.
 * @param {Object} profile - Profile object
 * @returns {boolean} True if valid
 */
function isValidProfile(profile) {
  if (!profile) return false;
  if (!profile.username) return false;
  if (!profile.platform) return false;
  if (typeof profile.followers !== 'number') return false;
  if (profile.followers < 0) return false;
  
  return true;
}

/**
 * Validate video data before saving.
 * @param {Object} video - Video object
 * @returns {boolean} True if valid
 */
function isValidVideo(video) {
  if (!video) return false;
  if (!video.video_url) return false;
  if (!video.platform) return false;
  if (!video.username) return false;
  
  return true;
}
```

## Batch Extraction

```javascript
/**
 * Extract all profiles from current page.
 * @param {string} platform - 'tiktok' or 'instagram'
 * @returns {Object[]} Array of profile objects
 */
function extractAllProfiles(platform) {
  const profiles = [];
  
  if (platform === 'tiktok') {
    const userCards = document.querySelectorAll(TIKTOK_SELECTORS.users.userCard);
    
    for (const card of userCards) {
      const profile = extractTikTokProfile(card);
      if (isValidProfile(profile)) {
        profiles.push(profile);
      }
    }
  } else if (platform === 'instagram') {
    const postCards = document.querySelectorAll(INSTAGRAM_SELECTORS.searchResults.postCard);
    
    for (const card of postCards) {
      const profile = extractInstagramProfile(card);
      if (isValidProfile(profile)) {
        profiles.push(profile);
      }
    }
  }
  
  return profiles;
}

/**
 * Extract all videos from current page.
 * @param {string} searchQuery - Current search query
 * @param {string} searchTab - Current tab ('top' or 'videos')
 * @returns {Object[]} Array of video objects
 */
function extractAllVideos(searchQuery, searchTab) {
  const videos = [];
  const videoCards = document.querySelectorAll(TIKTOK_SELECTORS.videos.videoCard);
  
  videoCards.forEach((card, index) => {
    const video = extractTikTokVideo(card, index + 1, searchQuery, searchTab);
    if (isValidVideo(video)) {
      videos.push(video);
    }
  });
  
  return videos;
}
```

## Error Recovery

```javascript
/**
 * Retry extraction with exponential backoff.
 * @param {Function} extractFn - Extraction function
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise<any>}
 */
async function retryExtraction(extractFn, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await extractFn();
      if (result) return result;
    } catch (error) {
      console.error(`Extraction attempt ${attempt} failed:`, error);
      
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        await sleep(delay);
      }
    }
  }
  
  return null;
}
```

## Usage Example

```javascript
// Main scraping flow
async function scrapeProfiles() {
  // Detect platform and tab
  const platform = detectPlatform();
  if (!platform) {
    throw new Error('Unsupported platform');
  }
  
  const tab = platform === 'tiktok' ? detectTikTokTab() : 'search';
  
  // Auto-scroll and extract
  await autoScroll({
    maxScrolls: 50,
    onScroll: async (scrollCount) => {
      // Extract profiles after each scroll
      const profiles = extractAllProfiles(platform);
      
      // Send to background script
      chrome.runtime.sendMessage({
        action: 'saveProfiles',
        data: profiles
      });
      
      console.log(`Scroll ${scrollCount}: Found ${profiles.length} profiles`);
    }
  });
}
```

## Testing Checklist

When implementing scraping features:

- [ ] Test selector fallback chain (simulate selector changes)
- [ ] Test with missing data (profiles without bios, follower counts)
- [ ] Test scroll behavior (smooth, random, human-like)
- [ ] Test rate limiting (stop at limits)
- [ ] Test platform detection (TikTok vs Instagram)
- [ ] Test tab detection (Users vs Top vs Videos)
- [ ] Verify data validation (reject invalid profiles)
- [ ] Check console for errors during extraction
- [ ] Verify CSV export data accuracy (sample 10 profiles)
