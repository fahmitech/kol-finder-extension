# KOL Finder - Claude Custom Instructions

## Project Overview
KOL Finder is a Chrome extension that automates discovery and data extraction of Key Opinion Leaders (KOLs) and micro-influencers from TikTok and Instagram. It runs in the browser as a logged-in user, mimics human behavior to avoid detection, and exports structured CSV data for marketing outreach.

## Writing Style
- Use minimal emojis in code, documentation, and comments
- Keep technical writing professional and clear
- Emojis only when explicitly requested by the user

## Core Technical Principles

### 1. Browser-Based Architecture
- ALL code runs client-side in Chrome extension
- No backend server required
- Chrome Storage API for local data persistence
- Manifest V3 (latest Chrome extension standard)

### 2. Anti-Detection First
- Human-like behavior in EVERY interaction
- Random delays with jitter (never fixed timing)
- Smooth scrolling with easing (never instant jumps)
- Rate limiting (session and hourly)
- Respect platform limits (100-200 profiles/day max)

### 3. Tech Stack Constraints

#### MUST USE
- Vanilla JavaScript (ES6+) - NO frameworks
- Chrome Extension API (Manifest V3)
- Chrome Storage API - For data persistence
- Content Scripts - For DOM manipulation
- Background Service Worker - For coordination

#### DO NOT USE
- ❌ React, Vue, or any framework (too heavy)
- ❌ npm packages (no build process)
- ❌ jQuery or utility libraries
- ❌ TypeScript (vanilla JS only for simplicity)
- ❌ External APIs or servers

### 4. Code Style Requirements

#### JavaScript
- Modern ES6+ syntax (const/let, arrow functions, async/await)
- Defensive programming (always check if elements exist)
- Fallback selectors (DOM can change anytime)
- User-friendly error messages (no technical jargon)
- Extensive comments explaining WHY not WHAT

#### Chrome Extension Patterns
- Message passing for communication (popup ↔ content ↔ background)
- Storage API for data persistence
- Async/await for all storage operations
- Service worker for background coordination

### 5. Anti-Patterns (DO NOT USE)
- ❌ Fixed delays (use randomDelay with jitter)
- ❌ Instant scrolling (use smoothScroll with easing)
- ❌ While loops without exit conditions
- ❌ Synchronous storage access
- ❌ Technical error messages to users
- ❌ Scraping without rate limiting
- ❌ Hardcoded selectors without fallbacks

## File Structure

```
kol-finder/
├── manifest.json           # Extension manifest (V3)
├── popup.html              # Extension popup UI
├── popup.js                # Popup logic
├── content.js              # Content script (scraping)
├── background.js           # Service worker
├── styles.css              # Popup styling
├── icons/                  # Extension icons
├── docs/
│   └── specs.md            # Full PRD
├── .claude/
│   ├── project_context.md
│   ├── code_style.md
│   ├── custom_instructions.md (this file)
│   └── skills/
│       ├── kol-scraping.md
│       ├── kol-anti-detection.md
│       └── kol-data-export.md
├── AGENTS.md               # AI agent workflow
└── README.md               # User installation guide
```

## Key Data Structures

### Profile Object
```javascript
{
  type: 'profile',
  platform: 'tiktok' | 'instagram',
  username: '@handle',
  display_name: 'Display Name',
  followers: 123456,
  bio: 'Profile bio text',
  url: 'https://...',
  verified: true,
  scraped_at: '2026-02-09T10:30:00Z'
}
```

### Video Object
```javascript
{
  type: 'video',
  platform: 'tiktok',
  username: '@handle',
  display_name: 'Display Name',
  video_url: 'https://...',
  video_id: '7123456789',
  likes: 45000,
  comments: 1200,
  views: 1500000,
  caption: 'Video caption',
  hashtags: ['study', 'education'],
  search_query: 'studytips',
  search_tab: 'top' | 'videos',
  scraped_at: '2026-02-09T10:30:00Z'
}
```

## Development Workflow

### When Creating New Features
1. **Read specs.md** - Understand requirements (Section 4 for features)
2. **Read relevant .claude/skills/** - Follow established patterns
3. **Implement defensively** - Selectors WILL break
4. **Add human-like behavior** - Random delays, smooth scrolling
5. **Test on real platforms** - TikTok/Instagram, not localhost
6. **Verify CSV export** - Open in Excel/Sheets
7. **Check console for errors** - F12 in Chrome

### When Modifying Scraping Logic
1. **Update selectors** - Add to fallback chain, don't replace
2. **Test extraction** - Verify all fields extracted correctly
3. **Add validation** - Check for missing/invalid data
4. **Update CSV format** - If adding new fields
5. **Test anti-detection** - Delays still random and human-like

### Testing Workflow (Manual Only)
```
1. Load extension in Chrome:
   - chrome://extensions
   - Enable "Developer mode"
   - "Load unpacked" → select project folder

2. Navigate to test page:
   - TikTok: https://www.tiktok.com/search?q=test
   - Instagram: https://www.instagram.com/explore/tags/test

3. Open extension popup:
   - Click extension icon
   - Click "Start Scraping"

4. Monitor behavior:
   - Check smooth scrolling
   - Verify random delays
   - Watch profile count increment
   - Look for console errors (F12)

5. Export and verify:
   - Click "Export Profiles CSV"
   - Open in Excel/Google Sheets
   - Check data accuracy (sample 10 profiles)
   - Verify no missing fields
```

## Common Patterns

### Platform Detection
```javascript
function detectPlatform() {
  const url = window.location.href;
  if (url.includes('tiktok.com')) return 'tiktok';
  if (url.includes('instagram.com')) return 'instagram';
  return null;
}
```

### Random Delays
```javascript
function randomDelay(min, max) {
  const base = Math.random() * (max - min) + min;
  const jitter = (Math.random() - 0.5) * 0.2 * base;
  return base + jitter;
}

await sleep(randomDelay(2000, 4000));
```

### Smooth Scrolling
```javascript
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

### Defensive Selectors
```javascript
function querySelector(element, selectorConfig) {
  // Try primary selector
  let found = element.querySelector(selectorConfig.primary);
  if (found) return found;
  
  // Try fallbacks
  for (const selector of selectorConfig.fallbacks) {
    found = element.querySelector(selector);
    if (found) {
      console.warn(`Using fallback: ${selector}`);
      return found;
    }
  }
  
  return null;
}
```

### Message Passing
```javascript
// Content script → Background
chrome.runtime.sendMessage({
  action: 'saveProfile',
  data: profileData
});

// Background listener
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'saveProfile') {
    saveProfile(message.data);
    sendResponse({ success: true });
  }
  return true; // Async response
});
```

### Storage Operations
```javascript
// Save
await chrome.storage.local.set({ profiles: profilesArray });

// Load
const { profiles } = await chrome.storage.local.get('profiles');

// Update
const existing = await chrome.storage.local.get('profiles');
existing.profiles.push(newProfile);
await chrome.storage.local.set({ profiles: existing.profiles });
```

## Anti-Detection Rules

### MANDATORY for Every Scraping Feature
1. **Random delays**: Never use fixed setTimeout values
2. **Smooth scrolling**: Use easing functions, not instant scrollTo
3. **Variable patterns**: Occasional reverse scrolls, idle periods
4. **Rate limiting**: Enforce session and hourly limits
5. **Cooldown periods**: 30-45 min between sessions
6. **Visibility detection**: Pause when tab hidden

### Platform-Specific Limits

**TikTok:**
- Max 100 profiles per session
- Max 200 profiles per hour
- Scroll delay: 2-4 seconds with jitter
- Cooldown: 30 minutes

**Instagram:**
- Max 75 profiles per session
- Max 150 profiles per hour
- Scroll delay: 3-5 seconds with jitter
- Cooldown: 45 minutes

### Detection Warning Signs
- Success rate <70% (selectors changed or blocked)
- Missing follower counts (platform hiding data)
- CAPTCHA appears (immediate stop required)
- Redirect to login despite being logged in

## Security & Privacy Rules
- **ONLY extract PUBLIC data** visible in search results
- **NO access to**: Private messages, emails, phone numbers, login credentials
- **ALL data stays local** (chrome.storage.local)
- **NO external servers** - no data sent anywhere
- **Clear data on request** - provide clear all function

## Performance Guidelines
- Extension popup: <100ms load time
- CSV export: <1s for 500 profiles
- Memory usage: <50MB during scraping
- Storage: ~2MB per 1000 profiles

## CSV Export Standards
- UTF-8 with BOM (Excel compatibility)
- Proper escaping (quotes, commas, newlines)
- Clean headers (user-friendly column names)
- No duplicates (deduplicate before export)
- Multiple formats:
  - Profiles CSV (username, followers, bio, etc.)
  - Videos CSV (video URL, likes, views, hashtags)
  - Hashtag analysis CSV (hashtag, count, avg engagement)

## Questions to Ask Before Coding
1. **Anti-Detection**: Does this look human-like or robotic?
2. **Defensive**: What if the selector doesn't exist?
3. **User Feedback**: Does the user know what's happening?
4. **Data Quality**: Are we extracting clean, accurate data?
5. **Privacy**: Are we only collecting public data?
6. **Performance**: Is this fast enough for user patience?
7. **Testing**: How do we verify this on real platforms?

## When to Use Skills

For focused work in specific domains:
- `kol-scraping` - DOM extraction, scroll logic, data parsing
- `kol-anti-detection` - Human-like behavior, rate limiting, detection monitoring
- `kol-data-export` - CSV formatting, multi-format export, data cleaning

## Error Handling Standards

### User-Facing Errors
```javascript
// ❌ BAD: Technical jargon
throw new Error('querySelector returned null');

// ✅ GOOD: User-friendly
showError('Could not find profiles. Please refresh and try again.');
```

### Console Logging
```javascript
// For debugging (users can see in F12)
console.log('Extracting profiles...');
console.warn('Using fallback selector');
console.error('Extraction failed:', error);
```

## Commit Message Format
```
feat: add TikTok video scraping
fix: handle missing follower count
perf: optimize DOM queries
docs: update installation instructions
refactor: extract CSV logic
```

Types: `feat`, `fix`, `perf`, `docs`, `refactor`, `style`

## References
- Full specs: `/docs/specs.md`
- Agent workflow: `/AGENTS.md`
- Chrome Extension Docs: https://developer.chrome.com/docs/extensions/
- Manifest V3: https://developer.chrome.com/docs/extensions/mv3/

## Critical Success Factors
- **Zero account bans** - Human-like behavior is non-negotiable
- **<5% error rate** - Data extraction must be reliable
- **100+ profiles in 10-15 min** - Performance target
- **User can install → export in <5 min** - Simplicity target
