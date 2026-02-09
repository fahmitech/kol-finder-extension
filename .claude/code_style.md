# KOL Finder Code Style Guide

This document defines code conventions for the KOL Finder Chrome extension. Consistency is critical for maintainability.

## General Principles

1. **Clarity over Cleverness**: Readable code beats clever one-liners
2. **Vanilla JS**: No frameworks - keep it lightweight
3. **Defensive Coding**: DOM selectors can break; always have fallbacks
4. **Human-Like Behavior**: Randomness and delays everywhere
5. **User-Friendly Errors**: Never show technical jargon to users

## JavaScript Style

### File Naming
```
manifest.json          # Extension manifest
popup.html            # Popup UI
popup.js              # Popup logic
content.js            # Content script (DOM extraction)
background.js         # Service worker
styles.css            # CSS for popup
```

### Code Structure

```javascript
// 1. Constants at top
const MAX_PROFILES = 100;
const SCROLL_DELAY_MIN = 2000;
const SCROLL_DELAY_MAX = 4000;

// 2. State/Configuration
const state = {
  isScrapin: false,
  profilesScraped: 0,
  currentPlatform: null
};

// 3. Main functions (grouped by purpose)
async function startScraping() {
  // Implementation
}

function stopScraping() {
  // Implementation
}

// 4. Helper functions
function randomDelay(min, max) {
  // Implementation
}

function detectPlatform() {
  // Implementation
}

// 5. Event listeners at bottom
document.getElementById('startBtn').addEventListener('click', startScraping);
document.getElementById('stopBtn').addEventListener('click', stopScraping);
```

### Naming Conventions

```javascript
// Variables: camelCase
const currentProfile = getProfile();
const isLoading = false;

// Constants: UPPER_SNAKE_CASE (for true constants)
const MAX_RETRIES = 5;
const TIKTOK_BASE_URL = 'https://www.tiktok.com';

// Functions: camelCase, verb-first
function extractProfile() {}
function handleScroll() {}
async function saveToStorage() {}

// DOM elements: suffix with El or Element
const startBtnEl = document.getElementById('startBtn');
const profileContainer = document.querySelector('.profile-list');

// Boolean variables: is/has/can prefix
const isActive = true;
const hasError = false;
const canScrape = checkLimits();

// Arrays: plural names
const profiles = [];
const videos = [];
```

### Modern JavaScript Features

```javascript
// ✅ Use const/let, never var
const username = '@handle';
let counter = 0;

// ✅ Arrow functions for callbacks
profiles.map(p => p.username);
setTimeout(() => console.log('Done'), 1000);

// ✅ Template literals
const message = `Found ${count} profiles`;
const url = `https://tiktok.com/@${username}`;

// ✅ Destructuring
const { username, followers } = profile;
const [first, ...rest] = array;

// ✅ Async/await over .then()
async function loadData() {
  try {
    const data = await chrome.storage.local.get('profiles');
    return data.profiles || [];
  } catch (error) {
    console.error('Failed to load:', error);
    return [];
  }
}

// ✅ Optional chaining and nullish coalescing
const followerCount = profile?.stats?.followers ?? 0;
const username = data.username ?? 'unknown';

// ✅ Array methods
const verified = profiles.filter(p => p.verified);
const usernames = profiles.map(p => p.username);
const total = counts.reduce((sum, n) => sum + n, 0);
```

### Error Handling

```javascript
// ✅ Try-catch for async operations
async function extractProfile(element) {
  try {
    const username = element.querySelector('[data-e2e="user-username"]')?.textContent;
    if (!username) {
      throw new Error('Username not found');
    }
    return { username };
  } catch (error) {
    console.error('Profile extraction failed:', error);
    return null; // Return null, don't crash
  }
}

// ✅ Defensive selector access
const username = element.querySelector('.username')?.textContent?.trim() || 'unknown';

// ✅ User-friendly error messages
function showError(message) {
  document.getElementById('error').textContent = 
    'Could not load profiles. Please refresh the page and try again.';
  // NOT: "querySelector returned null"
}
```

### Chrome Extension Patterns

#### Message Passing
```javascript
// Content script → Background
chrome.runtime.sendMessage({
  action: 'saveProfile',
  data: profileData
}, (response) => {
  if (response.success) {
    console.log('Saved successfully');
  }
});

// Background listener
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'saveProfile') {
    saveProfile(message.data)
      .then(() => sendResponse({ success: true }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true; // Async response
  }
});
```

#### Storage Operations
```javascript
// ✅ Save data
async function saveProfiles(profiles) {
  await chrome.storage.local.set({ profiles });
}

// ✅ Load data
async function loadProfiles() {
  const { profiles } = await chrome.storage.local.get('profiles');
  return profiles || [];
}

// ✅ Update data
async function addProfile(newProfile) {
  const profiles = await loadProfiles();
  profiles.push(newProfile);
  await saveProfiles(profiles);
}

// ✅ Clear data
async function clearProfiles() {
  await chrome.storage.local.remove('profiles');
}
```

#### DOM Manipulation
```javascript
// ✅ Safe querySelector with fallback
function getElement(selector, fallbacks = []) {
  let element = document.querySelector(selector);
  
  if (!element) {
    for (const fallback of fallbacks) {
      element = document.querySelector(fallback);
      if (element) break;
    }
  }
  
  return element;
}

// ✅ Extract text safely
function extractText(element, selector) {
  return element.querySelector(selector)?.textContent?.trim() || '';
}

// ✅ Extract number from text
function extractNumber(text) {
  // "1.2K" → 1200, "45.6M" → 45600000
  const match = text.match(/[\d.]+/);
  if (!match) return 0;
  
  const num = parseFloat(match[0]);
  if (text.includes('K')) return Math.floor(num * 1000);
  if (text.includes('M')) return Math.floor(num * 1000000);
  if (text.includes('B')) return Math.floor(num * 1000000000);
  return Math.floor(num);
}
```

### Anti-Detection Patterns

```javascript
// ✅ Random delays
function randomDelay(min, max) {
  const base = Math.random() * (max - min) + min;
  const jitter = (Math.random() - 0.5) * 0.2 * base;
  return base + jitter;
}

await sleep(randomDelay(2000, 4000));

// ✅ Human-like scrolling
async function smoothScroll(distance) {
  const duration = 500 + Math.random() * 500;
  const startTime = Date.now();
  const startPos = window.scrollY;
  
  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }
  
  function scroll() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeInOutQuad(progress);
    
    window.scrollTo(0, startPos + distance * eased);
    
    if (progress < 1) {
      requestAnimationFrame(scroll);
    }
  }
  
  requestAnimationFrame(scroll);
  await sleep(duration);
}

// ✅ Random scroll patterns
async function scrollWithVariation() {
  // Most scrolls go down
  if (Math.random() > 0.1) {
    await smoothScroll(300 + Math.random() * 400);
  } else {
    // Occasionally scroll up (human-like)
    await smoothScroll(-(50 + Math.random() * 100));
  }
  
  // Random idle periods
  if (Math.random() < 0.2) {
    await sleep(randomDelay(3000, 6000));
  }
}

// ✅ Mouse movement simulation
function simulateMouseMovement() {
  const event = new MouseEvent('mousemove', {
    view: window,
    bubbles: true,
    cancelable: true,
    clientX: Math.random() * window.innerWidth,
    clientY: Math.random() * window.innerHeight
  });
  document.dispatchEvent(event);
}
```

### Rate Limiting

```javascript
// ✅ Check rate limits
class RateLimiter {
  constructor(maxPerSession, maxPerHour, cooldown) {
    this.maxPerSession = maxPerSession;
    this.maxPerHour = maxPerHour;
    this.cooldown = cooldown; // ms
    this.sessionCount = 0;
    this.hourlyTimestamps = [];
  }
  
  async canProceed() {
    // Check session limit
    if (this.sessionCount >= this.maxPerSession) {
      return { allowed: false, reason: 'session_limit' };
    }
    
    // Check hourly limit
    const now = Date.now();
    const oneHourAgo = now - 3600000;
    this.hourlyTimestamps = this.hourlyTimestamps.filter(t => t > oneHourAgo);
    
    if (this.hourlyTimestamps.length >= this.maxPerHour) {
      return { allowed: false, reason: 'hourly_limit' };
    }
    
    // Check cooldown
    const { lastScrapeTime } = await chrome.storage.local.get('lastScrapeTime');
    if (lastScrapeTime && (now - lastScrapeTime) < this.cooldown) {
      const remaining = Math.ceil((this.cooldown - (now - lastScrapeTime)) / 60000);
      return { allowed: false, reason: 'cooldown', minutesRemaining: remaining };
    }
    
    return { allowed: true };
  }
  
  async recordScrape() {
    this.sessionCount++;
    this.hourlyTimestamps.push(Date.now());
    await chrome.storage.local.set({ lastScrapeTime: Date.now() });
  }
}
```

## CSV Export Style

```javascript
// ✅ Clean CSV generation
function exportToCSV(data, filename) {
  // Define headers
  const headers = ['Username', 'Display Name', 'Followers', 'Bio', 'URL', 'Verified'];
  
  // Convert data to rows
  const rows = data.map(profile => [
    escapeCSV(profile.username),
    escapeCSV(profile.display_name),
    profile.followers,
    escapeCSV(profile.bio),
    profile.url,
    profile.verified ? 'Yes' : 'No'
  ]);
  
  // Build CSV
  const csv = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
  
  // Trigger download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// ✅ Escape CSV values
function escapeCSV(value) {
  if (value == null) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
```

## HTML/CSS Style

### Popup HTML Structure

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <!-- Header -->
  <header>
    <h1>KOL Finder</h1>
    <p class="subtitle">TikTok & Instagram Scraper</p>
  </header>
  
  <!-- Status -->
  <section class="status">
    <div class="stat">
      <span class="label">Profiles:</span>
      <span class="value" id="profileCount">0</span>
    </div>
    <div class="stat">
      <span class="label">Videos:</span>
      <span class="value" id="videoCount">0</span>
    </div>
  </section>
  
  <!-- Controls -->
  <section class="controls">
    <button id="startBtn" class="btn btn-primary">Start Scraping</button>
    <button id="stopBtn" class="btn btn-secondary" disabled>Stop</button>
  </section>
  
  <!-- Export -->
  <section class="export">
    <button id="exportProfilesBtn" class="btn">Export Profiles CSV</button>
    <button id="exportVideosBtn" class="btn">Export Videos CSV</button>
  </section>
  
  <!-- Messages -->
  <div id="error" class="message error hidden"></div>
  <div id="success" class="message success hidden"></div>
  
  <script src="popup.js"></script>
</body>
</html>
```

### CSS Conventions

```css
/* Use BEM-like naming */
.btn { }
.btn-primary { }
.btn-secondary { }

/* Mobile-first (popup is small) */
body {
  width: 350px;
  padding: 16px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

/* Utility classes */
.hidden { display: none; }
.disabled { opacity: 0.5; pointer-events: none; }
.text-center { text-align: center; }

/* Consistent spacing */
.section { margin-bottom: 16px; }
.btn { padding: 10px 16px; margin: 4px; }

/* Clear states */
.btn:hover { opacity: 0.9; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.error { color: #d32f2f; background: #ffebee; }
.success { color: #388e3c; background: #e8f5e9; }
```

## Comments

```javascript
// ✅ Good comments: explain WHY, not WHAT
// Use exponential backoff to handle rate limits
await retryWithBackoff(extractProfile);

// TikTok changes selectors frequently - try multiple
const username = getElement('[data-e2e="user-username"]', [
  '.user-username',
  '[class*="username"]'
]);

// ❌ Bad comments: state the obvious
// Set isLoading to true
isLoading = true;

// Loop through profiles
profiles.forEach(profile => {});
```

### JSDoc for Complex Functions

```javascript
/**
 * Extracts profile data from a TikTok user card element.
 * 
 * @param {Element} element - The DOM element containing profile info
 * @param {Object} options - Extraction options
 * @param {boolean} options.includeStats - Whether to extract follower counts
 * @returns {Object|null} Profile object or null if extraction fails
 * 
 * @example
 * const profile = extractProfile(cardElement, { includeStats: true });
 * if (profile) {
 *   await saveProfile(profile);
 * }
 */
function extractProfile(element, options = {}) {
  // Implementation
}
```

## Manifest.json Style

```json
{
  "manifest_version": 3,
  "name": "KOL Finder",
  "version": "1.0.0",
  "description": "Extract TikTok & Instagram KOL profiles for marketing outreach",
  
  "permissions": [
    "storage",
    "activeTab"
  ],
  
  "host_permissions": [
    "https://www.tiktok.com/*",
    "https://www.instagram.com/*"
  ],
  
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "32": "icons/icon32.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  
  "background": {
    "service_worker": "background.js"
  },
  
  "content_scripts": [
    {
      "matches": [
        "https://www.tiktok.com/*",
        "https://www.instagram.com/*"
      ],
      "js": ["content.js"],
      "run_at": "document_idle"
    }
  ]
}
```

## Git Commit Messages

```
feat: add TikTok video scraping from Top tab
fix: handle missing follower count in profile extraction
perf: optimize DOM queries using cached selectors
docs: update README with installation instructions
refactor: extract CSV logic into separate module
style: apply consistent code formatting
```

Format: `<type>: <description>`

Types:
- `feat`: New feature
- `fix`: Bug fix
- `perf`: Performance improvement
- `docs`: Documentation
- `refactor`: Code refactor (no behavior change)
- `style`: Formatting, no code change

## Project-Specific Conventions

### Platform Detection
```javascript
function detectPlatform() {
  const url = window.location.href;
  if (url.includes('tiktok.com')) return 'tiktok';
  if (url.includes('instagram.com')) return 'instagram';
  return null;
}
```

### Selector Versioning
```javascript
// Keep old selectors as fallbacks when updating
const SELECTORS = {
  tiktok: {
    v2: '[data-e2e="user-username"]',  // Current (2026)
    v1: '.user-username'                // Fallback
  }
};
```

### User Feedback
```javascript
// Always show status during long operations
function updateStatus(message) {
  document.getElementById('status').textContent = message;
}

updateStatus('Scrolling...');
await scrollToBottom();
updateStatus('Extracting profiles...');
```

### Data Validation
```javascript
// Validate before saving
function isValidProfile(profile) {
  return profile.username && 
         profile.username.length > 0 &&
         profile.followers >= 0;
}

if (isValidProfile(profile)) {
  await saveProfile(profile);
}
```

## Testing Principles

1. **Manual testing required**: No automated tests for V1 (DOM changes too much)
2. **Test on real platforms**: Use actual TikTok/Instagram pages
3. **Test edge cases**: Missing data, slow network, tab switching
4. **Monitor console**: Check for errors during scraping
5. **Verify CSV output**: Open in Excel/Sheets, check formatting

## Security & Privacy

```javascript
// ✅ Only extract public data
// Don't access:
// - Private messages
// - Email addresses
// - Phone numbers
// - Login credentials

// ✅ Don't send data to external servers
// All data stays local

// ✅ Clear data on request
async function clearAllData() {
  await chrome.storage.local.clear();
  console.log('All data cleared');
}
```

## Performance Tips

```javascript
// ✅ Batch DOM queries
const elements = document.querySelectorAll('.profile-card');
const profiles = Array.from(elements).map(extractProfile);

// ❌ Avoid: Query inside loop
elements.forEach(el => {
  const username = el.querySelector('.username'); // Slow!
});

// ✅ Debounce scroll events
let scrollTimeout;
window.addEventListener('scroll', () => {
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    handleScroll();
  }, 100);
});

// ✅ Use requestAnimationFrame for animations
function smoothScroll() {
  requestAnimationFrame(() => {
    window.scrollBy(0, 100);
  });
}
```

## References

- Chrome Extension Docs: https://developer.chrome.com/docs/extensions/
- Manifest V3: https://developer.chrome.com/docs/extensions/mv3/
- Chrome Storage API: https://developer.chrome.com/docs/extensions/reference/storage/
- JavaScript Best Practices: https://developer.mozilla.org/en-US/docs/Web/JavaScript
