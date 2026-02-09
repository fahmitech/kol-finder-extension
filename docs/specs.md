# KOL Finder Chrome Extension – Product Requirements Document (PRD)

**Version:** 1.0  
**Date:** February 9, 2026  
**Owner:** [Your Name], Founder  
**Status:** Pre-development  

***

## 1. Executive Summary

### 1.1 Product Vision

KOL Finder is a **Chrome extension** that automates the discovery and data extraction of Key Opinion Leaders (KOLs) and micro-influencers on TikTok and Instagram for marketing outreach.

Unlike server-side scrapers or third-party SaaS tools, KOL Finder:

- **Runs in your browser** as a logged-in user → mimics human behavior → lower ban risk.
- **Extracts public data** visible in search results: usernames, follower counts, engagement metrics, bios, hashtags.
- **Exports to CSV** for manual filtering and outreach.
- **Lightweight & affordable:** no subscriptions, runs locally, one-time build.

### 1.2 Success Metrics

- **Extract 100+ qualified KOL profiles** per search session (10-15 mins).
- **<5% error rate** in data extraction (missing fields, incorrect values).
- **Zero account bans** during typical use (50-100 profiles/day with human-like delays).
- **User can go from install → first CSV export in <5 minutes.**

### 1.3 Non-Goals (Out of Scope for V1)

- Automated messaging/DM sending (too risky).
- Real-time analytics or engagement tracking over time.
- Support for YouTube, Twitter/X, Facebook (focus TikTok + IG only).
- Cloud sync or team collaboration (local-only tool).

***

## 2. Problem Statement

### 2.1 User Pain Points

**Target User:** Solo founder / small marketing team building influencer partnerships for Lemas Student.

**Current Problems:**

1. **Manual discovery is slow:**
   - Scrolling TikTok/IG search results manually.
   - Copy-pasting usernames, follower counts, bios into spreadsheet.
   - Takes 2-3 hours to collect 50-100 profiles.

2. **Paid tools are expensive:**
   - Phantombuster, Apify: $60-200/month.
   - Overkill for one-time or occasional use.

3. **Server-side scrapers get banned:**
   - TikTok/IG detect non-browser traffic.
   - Requires proxies, rotating IPs, constant maintenance.

### 2.2 Solution

Chrome extension that:

- Auto-scrolls search results (TikTok "Users" tab, IG hashtag/search pages).
- Extracts visible profile data using DOM selectors.
- Adds human-like delays to avoid detection.
- Exports clean CSV with filterable columns.

***

## 3. User Personas

### Primary Persona: Solo Founder (You)

- **Role:** Founder building Lemas Student B2C.
- **Goal:** Find 50-100 student/teacher KOLs on TikTok/IG for initial outreach.
- **Behavior:**
  - Searches keywords like "studytips indonesia", "belajar UTBK", "guru bahasa indonesia".
  - Needs to extract username, followers, bio quickly.
  - Filters manually in Google Sheets (by follower range, engagement, content fit).
  - Reaches out personally via DM with customized messages.
- **Technical skill:** Can install Chrome extension, comfortable with CSV/spreadsheets.

### Secondary Persona: Marketing Intern/VA

- **Role:** Helps with KOL research part-time.
- **Goal:** Build database of 200+ potential creators across multiple niches.
- **Behavior:**
  - Runs extension on multiple keywords daily.
  - Consolidates CSVs into master sheet.
  - Tags profiles (priority, contacted, responded, etc.).
- **Technical skill:** Basic; needs simple UI, clear instructions.

***

## 4. Core Features (V1)

### 4.1 User Journey Overview

```
[Install Extension] → [Navigate to TikTok/IG Search] 
→ [Click "Start Scraping"] → [Auto-scroll & Extract Data] 
→ [Click "Stop" or Auto-stop at limit] → [Download CSV] 
→ [Import to Google Sheets] → [Filter & Reach Out]
```

***

### 4.2 Feature Breakdown

#### F1 – Installation & Setup

**User Story:**  
As a user, I want to install the extension easily and start scraping immediately without complex configuration.

**Requirements:**

- **Distribution:**
  - V1: Manual installation (developer mode).
    - User downloads ZIP or clones from GitHub.
    - Loads unpacked extension in Chrome.
  - Future V2: Publish to Chrome Web Store (requires $5 fee + review process).

- **Permissions requested:**
  - `activeTab` – access to current tab (TikTok/IG).
  - `storage` – save scraped data locally in extension storage.
  - No broad permissions like "all websites" (minimizes privacy concerns).

- **First-run experience:**
  - Simple welcome popup:
    - "Welcome to KOL Finder!"
    - "Supported: TikTok & Instagram"
    - "Go to TikTok/IG search, click extension icon, start scraping."
  - Optional: link to 1-min video tutorial.

**Acceptance Criteria:**

- User can install extension in <2 minutes.
- Extension icon appears in Chrome toolbar.
- No errors on fresh install.

***

#### F2 – Platform Detection

**User Story:**  
As a user, I want the extension to automatically detect if I'm on TikTok or Instagram so I don't have to configure anything.

**Requirements:**

- **URL pattern matching:**
  - TikTok: `*://www.tiktok.com/*`
  - Instagram: `*://www.instagram.com/*`

- **Content script injection:**
  - Content script (`content.js`) only runs on TikTok/IG domains.
  - Detects specific page type:
    - TikTok: search results page with "Users" tab active.
    - Instagram: hashtag page, Explore search results, or account search.

- **UI feedback:**
  - If user opens extension on unsupported page:
    - Popup shows: "Please navigate to TikTok or Instagram search results first."
  - If on correct page:
    - Popup shows: "Ready to scrape TikTok Users" or "Ready to scrape Instagram."

**Acceptance Criteria:**

- Extension correctly identifies TikTok vs IG.
- Extension only activates scraping on relevant pages (search results).
- Clear error message if wrong page.

***

#### F3 – Scraping Control (Start/Stop/Limits)

**User Story:**  
As a user, I want simple start/stop controls and safety limits so I don't accidentally scrape thousands of profiles or get flagged.

**Requirements:**

- **Popup UI (`popup.html`):**
  - Title: "KOL Finder"
  - Platform indicator: "TikTok" or "Instagram" badge (color-coded).
  - Status display: "Ready" | "Scraping..." | "Paused" | "Complete"
  - Profile count: "Found: 0 profiles"
  - Buttons:
    - **"Start Scraping"** (green, prominent)
    - **"Stop"** (red, enabled during scraping)
    - **"Download CSV"** (blue, enabled when data available)
  - Settings section (collapsible):
    - Max profiles: input field (default: 100)
    - Scroll delay: slider (2-5 seconds, default: 3s)
    - Randomize delays: checkbox (default: ON)

- **Safety limits (hard-coded):**
  - Max profiles per session: 200 (prevents runaway scraping).
  - Max scroll iterations: 50 (even if profile count not reached).
  - Auto-stop if no new profiles detected after 10 scrolls (reached end of results).

- **Pause/Resume (optional V1, priority V2):**
  - Allow user to pause mid-scrape and resume later.

**Acceptance Criteria:**

- User can start/stop scraping with one click.
- Profile count updates in real-time.
- Scraping auto-stops at limits with clear notification.

***

#### F4 – Auto-Scroll with Human-Like Behavior (Anti-Detection)

**User Story:**  
As a user, I want the extension to scroll automatically and naturally so platforms don't detect it as a bot.

**Requirements:**

- **Scroll logic (`content.js`):**
  - Scroll down by 0.6-0.8 viewport height per iteration (randomized).
  - Wait for content to load (observe DOM changes, typical: 500-1000ms).
  - Add random delay between scrolls: 2-5 seconds (user-configurable).
  - Occasionally scroll up slightly (5% chance) to mimic human correction.

- **Anti-Detection Techniques (Based on 2026 Best Practices):**
  - **Mouse Movement Simulation:** Generate random mouse movements during scrolling to simulate human behavior
  - **Timing Randomization:** Add jitter to all delays (±20-30%) to avoid predictable patterns
  - **Scroll Acceleration:** Start slow, accelerate slightly, then decelerate (mimics natural mouse wheel)
  - **Idle Periods:** Random 10-30 second pauses every 15-20 scrolls (simulates reading/distraction)
  - **Tab Focus Simulation:** Check `document.hasFocus()` and pause if tab is backgrounded
  - **Avoid WebDriver Detection:** 
    - Extension runs as authenticated user (not headless)
    - No `navigator.webdriver` flag (Chrome extensions don't set this)
    - Uses real browser fingerprint from user's session
  
  **References:**
  - [Web Scraping Without Blocking - ScrapFly](https://scrapfly.io/blog/posts/web-scraping-without-blocking-using-undetected-chromedriver)
  - [Bypass Bot Detection Methods 2026 - ZenRows](https://www.zenrows.com/blog/bypass-bot-detection)

- **Detection of end-of-feed:**
  - If no new profiles appear after 5-10 consecutive scrolls → assume end reached → auto-stop.
  - Detect platform-specific "end of results" messages

- **Progress indicators:**
  - Update popup: "Scrolling... (iteration 12/50)"
  - Optional: highlight extracted profiles briefly (border flash) so user sees it working.

**Acceptance Criteria:**

- Scroll speed feels natural (not instant jumps).
- No missed profiles due to fast scrolling (content loads fully).
- Graceful stop when reaching end of available results.
- Behavior indistinguishable from human browsing in platform analytics.

***

#### F5 – Data Extraction (TikTok Users Tab)

**User Story:**  
As a user, I want to extract key profile data from TikTok search results "Users" tab so I can evaluate KOLs for outreach.

**Requirements:**

- **Target page:** TikTok search results, "Users" tab.
  - Example URL: `https://www.tiktok.com/search/user?q=studytips%20indonesia`

- **Data points to extract per profile:**
  - **Username** (unique ID, e.g., `@vanessa.belajar`)
  - **Display name** (e.g., "Vanessa | Study Tips")
  - **Follower count** (e.g., "257.2K")
  - **Bio/Description** (first 150 chars)
  - **Profile URL** (constructed: `https://www.tiktok.com/@{username}`)
  - **Verified badge** (boolean: yes/no)
  - **Timestamp** (when scraped, for tracking freshness)

- **DOM selectors (2026 Current Best Practices):**
  - TikTok's DOM structure changes frequently (every 2-4 weeks); use robust selectors:
    - **Primary Method:** Look for `data-e2e` attributes (TikTok's internal tracking - most stable)
    - **Secondary Method:** Extract from hidden JSON in `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__">` tags
    - **Current Selectors (as of Feb 2026 - verify during development):**
      - User post items: `[data-e2e="user-post-item"] a`
      - Username: `[data-e2e="search-user-unique-id"]`
      - Follower count: `[data-e2e="search-user-follower-count"]`
      - Bio: `[data-e2e="search-user-bio"]`
    - **Fallback Strategy:** Parse structured JSON from script tags (XPath: `//script[@id='__UNIVERSAL_DATA_FOR_REHYDRATION__']/text()`)
  
  **Important Notes:**
  - TikTok regularly updates DOM structure to break scrapers - plan for monthly selector maintenance
  - Include selector health check on extension startup
  - Reference: [How to Scrape TikTok 2026 - ScrapFly](https://scrapfly.io/blog/posts/how-to-scrape-tiktok-python-json)

- **Deduplication:**
  - Check if username already exists in scraped list before adding.
  - Prevents duplicates during scrolling.

**Acceptance Criteria:**

- Extracts at least 95% of visible profiles per scroll.
- No duplicate entries.
- All key fields populated (username, followers, bio).

***

#### F5B – Data Extraction (TikTok Top/Videos Tab) **[NEW - EXTENDED FLOW]**

**User Story:**  
As a user, I want to extract detailed video and creator data from TikTok search results "Top" and "Videos" tabs so I can analyze content performance and discover KOLs through their viral content.

**Requirements:**

- **Target pages:** 
  - TikTok search "Top" tab (default): `https://www.tiktok.com/search?q=studytips%20indonesia&t=1770609369547`
  - TikTok search "Videos" tab: `https://www.tiktok.com/search/video?q=studytips%20indonesia`

- **Data points to extract per video card:**
  
  **Creator Information:**
  - **Username** (e.g., `je...`, `ethan.pela...`, `sha...`) - may be truncated in search results
  - **Full username** (extracted from video link or profile link)
  - **Display name/Caption author** (visible on card)
  - **Profile picture URL** (for later enrichment)
  - **Verified badge** (blue checkmark icon)
  - **Profile URL** (e.g., `https://www.tiktok.com/@username`)
  
  **Video Metrics:**
  - **Likes count** (e.g., `411.8K`, `28.7K`, `2013`, `15.4K`)
  - **Comments count** (if visible)
  - **Shares count** (if visible)
  - **Views count** (if visible)
  - **Video URL** (direct link to video, e.g., `https://www.tiktok.com/@username/video/1234567890`)
  
  **Content Information:**
  - **Video caption/title** (e.g., "Ada anak SMA belo...", "GAK BISA BELAJAR?", "3 Tips belajar efekti...")
  - **Hashtags** (extracted from caption or video metadata)
  - **Upload date** (e.g., "2024-11-17", "1-23", "2025-8-28") - varies in format
  - **Video thumbnail URL** (for preview)
  - **Video duration** (if visible)
  
  **Metadata:**
  - **Search query** (e.g., "studytips indonesia") - for context
  - **Search tab** ("top" or "videos")
  - **Scraped timestamp** (ISO 8601)
  - **Position in results** (1st, 2nd, 3rd... for ranking analysis)

- **DOM selectors (2026 Current Structure - based on screenshot):**
  
  **Video Card Container:**
  - Primary: `div[data-e2e="search_top-item"]` or `div[data-e2e="search-video-item"]`
  - Fallback: Look for repeating grid items with video thumbnails
  
  **Creator Selectors:**
  - Username: `a[data-e2e="search-card-user-link"]` or extract from `href` attribute
  - Display name: `span[data-e2e="search-card-user-name"]`
  - Verified badge: `svg[data-e2e="search-card-user-verified"]`
  - Profile picture: `img[data-e2e="search-card-user-avatar"]`
  
  **Video Metrics:**
  - Likes: `strong[data-e2e="search-card-like-count"]` or look for heart icon + number
  - Video link: `a[data-e2e="search-card-video-link"]` (extract full URL)
  
  **Content:**
  - Caption: `div[data-e2e="search-card-desc"]` or video title element
  - Upload date: `span[data-e2e="search-card-video-date"]`
  - Hashtags: Extract from caption text (regex: `#\w+`)
  
  **JSON Extraction (Primary Method):**
  ```javascript
  // Extract from __UNIVERSAL_DATA_FOR_REHYDRATION__ script tag
  const script = document.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__');
  const data = JSON.parse(script.textContent);
  // Navigate to: data.SEO.searchVideos or data.ItemModule
  // Contains full video metadata, not truncated
  ```

- **Bidirectional scrolling support:**
  - Scroll **down** to load more videos (default behavior)
  - Scroll **up** to return to previous results (5-8% chance during normal operation)
  - Detect when scrolling up reveals already-scraped content (skip duplicates)

- **Enhanced deduplication:**
  - Check video URL (unique identifier)
  - If video URL not available, use username + caption + upload date combination
  - Store scraped video IDs in Set for O(1) lookup

- **Data enrichment strategy:**
  - Phase 1: Extract basic data from video cards (fast, during scrolling)
  - Phase 2: Optional - Visit creator profiles for full follower count (slower, post-scraping)
  
**Acceptance Criteria:**

- Extracts at least 90% of visible video cards per scroll (some may have incomplete data)
- Correctly identifies and extracts all visible metrics (likes, dates, captions)
- Deduplicates videos when scrolling up/down
- Handles truncated usernames gracefully (flags for enrichment or extracts full username from video link)
- Extracts hashtags from captions with >95% accuracy
- CSV export includes all video data fields for content analysis

***

#### F6 – Data Extraction (Instagram)

**User Story:**  
As a user, I want to extract key profile data from Instagram search/hashtag pages so I can find KOLs across both platforms.

**Requirements:**

- **Target pages:**
  - Hashtag page: `https://www.instagram.com/explore/tags/{hashtag}/`
  - Search results: `https://www.instagram.com/explore/search/keyword/?q={keyword}`
  - Note: IG search is more limited; may primarily work on hashtag pages where profiles are tagged.

- **Data points to extract per profile:**
  - **Username** (e.g., `@chloe.study`)
  - **Display name**
  - **Follower count** (may not be visible in all search contexts; extract when available)
  - **Bio** (often not shown in search; extract only if present)
  - **Profile URL** (constructed: `https://www.instagram.com/{username}`)
  - **Verified badge** (blue checkmark)
  - **Post count** (if visible)
  - **Timestamp**

- **DOM selectors (2026 Current Best Practices):**
  - Instagram's structure is React-heavy and changes often (weekly updates to blocking systems)
  - **Primary Method:** Extract from Instagram's internal GraphQL/REST API responses
    - Monitor Network tab: `/api/v1/users/web_profile_info/` for profiles
    - GraphQL queries for posts, comments, paginated data
    - **Key Challenge:** Instagram updates `doc_ids` every 2-4 weeks
  
  - **Secondary Method (DOM Scraping):**
    - Username links: `a[href^="/{username}/"]` or `a.notranslate`
    - Profile links: `a[href^="/"][href$="/"]`
    - Verified badge: `svg[aria-label="Verified"]`
    - Follower counts: `span[title*="followers"]` (often only on profile page, not search)
  
  - **Best Practice:** Inspect Network DevTools (F12) to discover current API endpoints
    - Instagram backend APIs return structured JSON (more reliable than HTML parsing)
    - Example: Profile endpoint returns clean JSON with followers, bio, verified status
  
  **Important Notes:**
  - Instagram has multi-layered bot detection: IP quality, TLS fingerprinting, rate limiting, behavioral analysis
  - DOM selectors break frequently - prefer API extraction when possible
  - JavaScript heavily modifies DOM tree - initial HTML differs from rendered content
  - References: 
    - [How to Scrape Instagram 2026 - ScrapFly](https://scrapfly.io/blog/posts/how-to-scrape-instagram)
    - [Instagram Graph API 2026 Guide](https://getlate.dev/blog/instagram-graph-api)

- **Challenge:**
  - IG hashtag pages show posts, not always profile lists.
  - May need to extract usernames from post authors, then deduplicate.
  - Instagram reduced API limits by 96% (from 5,000 to 200 calls/hour) in 2024-2025
  - Public scraping of web interface is primary approach for V1

**Acceptance Criteria:**

- Extracts usernames and available data from IG hashtag/search pages.
- Handles cases where follower count not visible (leave blank or "N/A").
- Deduplicates usernames across posts.

***

#### F7 – Local Data Storage

**User Story:**  
As a user, I want my scraped data to persist even if I close the popup, so I don't lose progress.

**Requirements:**

- **Storage mechanism:**
  - Use Chrome's `chrome.storage.local` API.
  - Store scraped profiles as JSON array:
    ```json
    {
      "profiles": [
        {
          "platform": "tiktok",
          "username": "vanessa.belajar",
          "display_name": "Vanessa | Study Tips",
          "followers": "257.2K",
          "bio": "Helping students ace exams...",
          "url": "https://www.tiktok.com/@vanessa.belajar",
          "verified": false,
          "scraped_at": "2026-02-09T11:05:00Z"
        },
        ...
      ]
    }
    ```

- **Storage limits:**
  - Chrome local storage: ~5-10MB limit.
  - For 200 profiles × ~500 bytes each ≈ 100KB (well within limits).

- **Clear data option:**
  - Button in popup: "Clear All Data" (with confirmation).
  - Resets profile list and counter.

**Acceptance Criteria:**

- Data persists across popup close/reopen.
- User can clear data manually.
- No data corruption or loss during normal use.

***

#### F8 – CSV Export (Multi-Format)

**User Story:**  
As a user, I want to download scraped data as a clean CSV so I can import it into Google Sheets and filter/sort for outreach and content analysis.

**Requirements:**

- **CSV structure (Profiles - Users Tab):**
  - Columns: Type, Platform, Username, Display Name, Followers, Bio, Profile URL, Verified, Scraped Date
  - UTF-8 encoding (supports Indonesian characters).
  - Proper escaping of commas, quotes in bio text.

- **CSV structure (Videos - Top/Videos Tab):**
  - Columns: Type, Platform, Username, Username Display, Display Name, Profile URL, Verified, Video URL, Video ID, Likes, Comments, Shares, Views, Caption, Hashtags, Upload Date, Thumbnail URL, Duration, Search Query, Search Tab, Position, Scraped Date
  - Hashtags joined with semicolon (e.g., "#studytips;#belajar;#indonesia")
  - UTF-8 encoding for captions and hashtags

- **Export options in popup UI:**
  - **"Download Profiles CSV"** - exports only profile data
  - **"Download Videos CSV"** - exports only video data
  - **"Download All (Combined CSV)"** - exports both with type column
  - Smart button enabling: only show buttons for available data types

- **File naming:**
  - Profiles: `kol_finder_profiles_{platform}_{date}_{time}.csv`
  - Videos: `kol_finder_videos_{platform}_{tab}_{date}_{time}.csv`
  - Combined: `kol_finder_all_{date}_{time}.csv`
  - Example: `kol_finder_videos_tiktok_top_2026-02-09_1105.csv`

- **Download trigger:**
  - Click appropriate CSV download button in popup.
  - Browser downloads file to default Downloads folder.
  - Show success message with filename

- **Empty state:**
  - If no profiles scraped and user clicks "Download Profiles CSV": "No profile data to export. Scrape from Users tab first."
  - If no videos scraped and user clicks "Download Videos CSV": "No video data to export. Scrape from Top/Videos tab first."

**Acceptance Criteria:**

- CSV opens cleanly in Excel/Google Sheets.
- All columns properly formatted.
- UTF-8 characters (Indonesian, emojis, hashtags) display correctly.
- Hashtags are parseable (semicolon-separated).
- Video URLs are clickable (proper URL encoding).
- Type column allows easy filtering in spreadsheet.

***

#### F9 – Error Handling & User Feedback

**User Story:**  
As a user, I want clear feedback if something goes wrong so I know what to do.

**Requirements:**

- **Common error scenarios:**
  - Wrong page: "Please navigate to TikTok/IG search results."
  - Login required: "Please log in to TikTok/Instagram first."
  - Network error: "Network error. Check connection and try again."
  - Rate limiting detected: "Scraping paused. Too many requests detected. Wait 5 minutes."
  - Selector mismatch: "Unable to extract data. TikTok/IG may have changed layout. Please report issue."

- **Error logging:**
  - Console logs (for developer debugging).
  - Optional: "Report Issue" button that copies error log to clipboard.

- **Graceful degradation:**
  - If some fields can't be extracted (e.g., bio missing), still save profile with "N/A" in that field.

**Acceptance Criteria:**

- Every error shows user-friendly message.
- Extension doesn't crash; user can retry.

***

#### F10 – Rate Limiting & Safety

**User Story:**  
As a user, I want the extension to protect my account from being flagged or banned.

**Requirements:**

- **Built-in safety mechanisms:**
  - Default max: 100 profiles per session (user can adjust to 200 max).
  - Scroll delays: 2-5 seconds (randomized).
  - Occasional upward scroll to mimic human behavior.
  - Auto-stop after 50 scroll iterations even if target not reached.

- **Warning messages:**
  - If user sets max profiles >150:
    - "Warning: Scraping >150 profiles increases ban risk. Recommended: 50-100 per session."
  - If scraping multiple sessions within short time:
    - "You've scraped recently. Consider waiting 30+ mins to avoid detection."

- **Session tracking:**
  - Store last scrape timestamp.
  - If <30 mins since last session, show caution message.

**Acceptance Criteria:**

- Default settings are safe for typical use.
- User receives warnings before risky actions.

***

## 5. Technical Architecture

### 5.1 Tech Stack

**Extension Structure:**

```
kol-finder/
├── manifest.json          # Extension config (Manifest V3)
├── popup.html             # UI (control panel)
├── popup.js               # UI logic
├── content.js             # Scraping logic (runs on TikTok/IG pages)
├── background.js          # Service worker for state management
├── styles.css             # Popup styling
├── utils/
│   ├── antiDetection.js   # Anti-bot detection techniques
│   └── humanBehavior.js   # Human-like behavior simulation
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

**Languages:**

- JavaScript (vanilla, no framework needed for V1).
- HTML/CSS for popup UI.

**APIs used:**

- Chrome Extension APIs:
  - `chrome.storage.local` – data persistence
  - `chrome.tabs` – communicate with active tab
  - `chrome.runtime` – messaging between popup ↔ content script

**Platform Documentation References (2026):**

- **TikTok Official API:** [https://developers.tiktok.com/doc/overview](https://developers.tiktok.com/doc/overview)
  - Display API: [https://developers.tiktok.com/doc/display-api-overview](https://developers.tiktok.com/doc/display-api-overview)
  - Note: Official API limited to approved apps; extension uses DOM scraping for flexibility
  
- **Instagram Graph API:** [https://developers.meta.com](https://developers.meta.com)
  - Graph API Guide: [Instagram Graph API 2026](https://getlate.dev/blog/instagram-graph-api)
  - Note: API restricted to business accounts; extension scrapes public web data
  
- **Anti-Detection Resources:**
  - Undetected ChromeDriver techniques: [ScrapFly Guide](https://scrapfly.io/blog/posts/web-scraping-without-blocking-using-undetected-chromedriver)
  - Bypass bot detection 2026: [ZenRows Guide](https://www.zenrows.com/blog/bypass-bot-detection)
  - Social media scraping best practices: [ScrapFly 2026](https://scrapfly.io/blog/posts/social-media-scraping)

### 5.2 Key Workflows

#### Workflow 1: Scraping Flow

```
1. User clicks "Start Scraping" in popup
2. popup.js sends message to content.js: {action: 'start', maxProfiles: 100, delay: 3000}
3. content.js initializes:
   - scrollCount = 0
   - profiles = []
   - isRunning = true
4. Loop:
   a. Extract visible profiles from current viewport
   b. Add to profiles array (deduplicate)
   c. Send update to popup: {action: 'update', count: profiles.length}
   d. Scroll page (0.6-0.8vh, randomized)
   e. Wait (delay + random jitter)
   f. Increment scrollCount
   g. Check stop conditions:
      - profiles.length >= maxProfiles
      - scrollCount >= 50
      - No new profiles in last 10 scrolls
   h. If stop condition met: break loop
5. Save profiles to chrome.storage.local
6. Send completion message to popup: {action: 'complete', profiles: profiles}
7. Popup shows "Complete! Found X profiles. Download CSV."
```

#### Workflow 2: CSV Export

```
1. User clicks "Download CSV" in popup
2. popup.js retrieves profiles from chrome.storage.local
3. Convert JSON array to CSV string:
   - Header row
   - Data rows (escape quotes, commas)
4. Create Blob from CSV string
5. Generate download link (data URL)
6. Programmatically click link (triggers download)
7. File saved to user's Downloads folder
```

### 5.3 Data Model

**Profile Object (JavaScript) - for Users Tab:**

```javascript
{
  type: 'profile',           // Distinguishes from video data
  platform: 'tiktok' | 'instagram',
  username: string,          // @handle
  display_name: string,      // Full name
  followers: string,         // e.g., "25.7K", "1.2M" (stored as string)
  bio: string,               // First 150 chars
  url: string,               // Full profile URL
  verified: boolean,
  scraped_at: string         // ISO 8601 timestamp
}
```

**Video Object (JavaScript) - for Top/Videos Tab:**

```javascript
{
  type: 'video',             // Distinguishes from profile data
  platform: 'tiktok',        // Only TikTok for now
  
  // Creator info
  username: string,          // Full @handle (extracted from link)
  username_display: string,  // Truncated version shown on card (e.g., "je...")
  display_name: string,      // Creator name
  profile_url: string,       // Profile link
  profile_picture: string,   // Avatar URL
  verified: boolean,         // Creator verified status
  
  // Video metrics
  video_url: string,         // Direct video link (unique ID)
  video_id: string,          // Extracted from URL (e.g., "1234567890")
  likes: string,             // e.g., "411.8K", "2013"
  comments: string,          // If available
  shares: string,            // If available
  views: string,             // If available
  
  // Content
  caption: string,           // Video title/description
  hashtags: string[],        // Extracted hashtags
  upload_date: string,       // As shown (varies format)
  upload_date_parsed: string,// Normalized ISO 8601 (best effort)
  thumbnail_url: string,     // Video thumbnail
  duration: string,          // Video length (if visible)
  
  // Metadata
  search_query: string,      // Original search term
  search_tab: 'top' | 'videos',
  position: number,          // Ranking in results (1-indexed)
  scraped_at: string         // ISO 8601 timestamp
}
```

**Storage Structure:**

```javascript
{
  profiles: Profile[],       // From Users tab scraping
  videos: Video[],           // From Top/Videos tab scraping
  metadata: {
    lastScrapeTime: number,
    totalProfiles: number,
    totalVideos: number,
    lastSearchQuery: string,
    lastSearchTab: string
  }
}
```

### 5.4 DOM Selector Strategy (2026 Best Practices)

**Challenge:** TikTok and Instagram frequently change their HTML structure to combat scrapers.
- TikTok: Updates every 2-4 weeks
- Instagram: Weekly blocking system updates, doc_ids change every 2-4 weeks

**Multi-Layered Extraction Strategy:**

1. **Primary: Extract from Hidden JSON Data** (most reliable):
   - TikTok: `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__">` contains structured post/profile data
   - Instagram: Intercept `/api/v1/users/web_profile_info/` GraphQL/REST responses
   - Benefits: Structured data, less affected by CSS changes, more stable
   - Reference: [Social Media Scraping 2026 - ScrapFly](https://scrapfly.io/blog/posts/social-media-scraping)

2. **Secondary: Use `data-*` attributes** (moderately stable):
   - TikTok uses `data-e2e` for internal testing → updated less frequently
   - Look for semantic attribute names that indicate purpose

3. **Tertiary: Fallback to CSS/class selectors** (less stable):
   - Use specific, unique class combinations
   - Avoid generic classes like `.container`, `.item`

4. **Last Resort: XPath selectors**:
   - More powerful for complex DOM traversal
   - Most brittle, breaks easily with structure changes

**Anti-Detection in Selector Usage:**

- **Randomize extraction timing:** Don't extract all data instantly
- **Vary extraction order:** Don't always traverse DOM top-to-bottom
- **Add realistic delays:** Pause between field extractions (50-200ms)
- **Handle missing data gracefully:** Platforms may hide fields for suspected bots

**Maintenance Plan:**

- **Automated health checks:** Test selectors on extension startup
- **Graceful degradation:** If primary method fails, try secondary, then tertiary
- **User notification:** "Selectors may be outdated. Checking for updates..."
- **Modular config:** Keep selectors in `config/selectors.js` for easy updates:
  ```javascript
  // config/selectors.js - Easy to update without touching core logic
  export const TIKTOK_SELECTORS_V1 = {
    version: "2026-02-09",
    primaryMethod: "json", // or "dom"
    jsonPath: "//script[@id='__UNIVERSAL_DATA_FOR_REHYDRATION__']/text()",
    fallbackSelectors: {
      username: "[data-e2e='search-user-unique-id']",
      // ...
    }
  };
  ```
- **Version tracking:** Log selector version with each scrape for debugging
- **Community updates:** GitHub issues for users to report broken selectors
- **Future V2:** Auto-update mechanism from remote config file

***

## 6. Non-Functional Requirements

### 6.1 Performance

- **Scraping speed:** 50-100 profiles in 10-15 minutes (depends on scroll delays).
- **Popup responsiveness:** UI updates <100ms after content script message.
- **Memory footprint:** <50MB RAM usage during scraping.

### 6.2 Security & Privacy

- **Minimal permissions:** Only `activeTab` and `storage` (no broad access).
- **Local-only data:** No data sent to external servers.
- **User data:** Only public profile info extracted (visible without login).
- **No credential storage:** Extension never stores TikTok/IG passwords.

### 6.3 Compatibility

- **Chrome version:** 88+ (Manifest V3).
- **Edge compatibility:** Yes (Chromium-based).
- **Platform:** TikTok web (desktop view), Instagram web.
  - Note: TikTok mobile web has different structure; not supported V1.

### 6.4 Maintainability

- **Code structure:** Modular (separate concerns: UI, scraping, export).
- **Comments:** Key sections documented.
- **Version control:** GitHub repo with clear README.
- **Update mechanism:** Manual (user re-downloads updated version V1).
  - Future V2: Auto-update via Chrome Web Store.

***

## 7. User Experience (UX)

### 7.1 Popup UI Design (Wireframe Description)

**Version 2 - Enhanced with Video Scraping:**

```
┌──────────────────────────────────────┐
│  KOL Finder       [TikTok 🎵 | Top]  │  ← Platform + Tab badge
├──────────────────────────────────────┤
│  Auto-detected: Top/Videos Tab       │
│  Search: "studytips indonesia"       │  ← Extracted from URL
├──────────────────────────────────────┤
│  Status: Ready                        │
│  Profiles: 0 | Videos: 0             │  ← Dual counter
├──────────────────────────────────────┤
│  [  Start Scraping  ]  (Green)       │  ← Primary CTA
│  [      Stop       ]  (Red)          │
├──────────────────────────────────────┤
│  Export:                              │
│  [📄 Profiles CSV] [🎬 Videos CSV]   │  ← Smart enabled
│  [📦 Download All]                   │
├──────────────────────────────────────┤
│  ▼ Settings                           │
│    Scrape mode: ● Profiles ○ Videos  │  ← Auto-detect or manual
│    Max items:   [100]                 │
│    Scroll delay: [3s] ━━●━━━━━       │  ← Slider
│    ☑ Randomize delays                 │
│    ☑ Extract hashtags (videos only)   │
│    [ Clear Profiles ] [ Clear Videos ]│
└──────────────────────────────────────┘
```

**Tab-Specific Behavior:**

- **On TikTok Users Tab:**
  - Shows "Ready to scrape TikTok Profiles"
  - Counter shows only "Profiles: 0"
  - Export shows only "Download Profiles CSV"

- **On TikTok Top/Videos Tab:**
  - Shows "Ready to scrape TikTok Videos"
  - Counter shows only "Videos: 0"
  - Export shows only "Download Videos CSV"
  - Extra option: "☑ Extract hashtags" visible

- **After scraping both:**
  - Shows both counters
  - All three export buttons enabled

### 7.2 Visual Feedback During Scraping

- **Status text updates:**
  - "Scraping... (15 profiles found)"
  - "Scrolling... (iteration 8/50)"
- **Progress bar (optional V1, nice-to-have):**
  - Shows scroll progress or profile count progress.
- **Highlight effect (optional):**
  - Briefly flash border around extracted profiles in main page.

### 7.3 First-Time User Onboarding

**On first install:**

- Popup shows welcome message:
  - "Welcome to KOL Finder!"
  - "1. Go to TikTok or Instagram search"
  - "2. Search for keywords (e.g., 'studytips indonesia')"
  - "3. Click 'Start Scraping'"
  - "4. Download CSV when done"
  - [ Don't show again ]

***

## 8. Testing & Quality Assurance

### 8.1 Test Scenarios

| Test Case | Expected Result |
|-----------|-----------------|
| Install extension | Installs without errors, icon appears |
| Open popup on TikTok Users tab | Shows "Ready to scrape TikTok Profiles", mode: Profiles |
| Open popup on TikTok Top/Videos tab | Shows "Ready to scrape TikTok Videos", mode: Videos, hashtag option visible |
| Open popup on Instagram hashtag | Shows "Ready to scrape Instagram" |
| Open popup on unsupported page | Shows "Please navigate to TikTok/IG search" |
| **Profile Scraping Tests** | |
| Start scraping profiles (Users tab) | Begins scrolling, extracts profiles, updates "Profiles: X" counter |
| Stop profile scraping mid-session | Stops immediately, saves profile data so far |
| Scrape until max profiles reached | Auto-stops, shows completion message |
| Download Profiles CSV with 50 profiles | Downloads valid CSV, opens in Sheets cleanly, all fields populated |
| **Video Scraping Tests** | |
| Start scraping videos (Top tab) | Begins scrolling, extracts videos with likes/captions, updates "Videos: X" counter |
| Extract video with truncated username | Successfully extracts full username from video URL |
| Extract hashtags from caption | Correctly parses all hashtags (e.g., #studytips, #belajar) |
| Scrape video with 411.8K likes | Correctly stores "411.8K" format (no parsing errors) |
| Scroll up/down on videos | Detects and skips duplicate videos (by video URL) |
| Download Videos CSV with 30 videos | Downloads valid CSV with all video fields, hashtags semicolon-separated |
| **Combined Tests** | |
| Scrape profiles then videos | Both datasets stored separately, both counters update |
| Download All (combined CSV) | Single CSV with type column, both profiles and videos included |
| Clear profiles only | Clears profiles, keeps videos intact |
| Clear videos only | Clears videos, keeps profiles intact |
| **Edge Cases** | |
| Scrape with no results | Handles gracefully, shows "No items found" |
| Scrape when not logged in | Shows error: "Please log in first" |
| Selectors break (simulated) | Shows error, doesn't crash, suggests checking for updates |
| Video with no hashtags | Stores empty hashtags field, doesn't error |
| Video with emoji in caption | UTF-8 encodes correctly, displays in CSV |

### 8.2 Browser Testing

- **Chrome:** Primary target.
- **Edge:** Secondary (Chromium-based, should work identically).
- **Brave:** Tertiary (test if time allows).

### 8.3 Platform Testing

- **TikTok:**
  - Desktop web, logged in.
  - Multiple search queries (English, Indonesian).
  - Different result set sizes (10 results, 100+ results).

- **Instagram:**
  - Hashtag pages.
  - Search results pages.
  - Edge case: private accounts (should skip or mark accordingly).

***

## 9. Risks & Mitigations (2026 Updated)

| Risk | Impact | Likelihood | Mitigation | 2026 Notes |
|------|--------|-----------|------------|------------|
| Platform changes DOM structure | High (extension breaks) | **Very High** | Multi-method extraction (JSON → data attrs → DOM); health checks on startup; modular selector config; community reporting | **TikTok:** Every 2-4 weeks. **Instagram:** Weekly blocking updates, doc_ids every 2-4 weeks |
| Account ban from scraping | High (lose account) | Medium (higher for IG) | Enforce conservative defaults (50/session IG, 100 TikTok); human-like behavior; 30min cooldowns; rate limiting; warning messages | Instagram has **multi-layered detection**: IP quality, TLS fingerprinting, behavioral analysis. Use stricter settings for IG. |
| Bot detection flags extension | Medium (rate limited) | Medium-High | Anti-detection techniques: mouse simulation, timing jitter, idle periods, tab focus checks; no webdriver flags (extensions don't set this) | Reference anti-detection guides; randomize all timing ±20-30% |
| API endpoint changes (Instagram) | Medium (IG extraction breaks) | High | Monitor Network tab for new endpoints; fallback to DOM; log endpoint versions; check scraping communities for updates | Instagram `doc_ids` change every 2-4 weeks; API limits reduced 96% (5K→200 calls/hour) |
| Extension rejected from Chrome Store | Medium (manual distribution only) | Medium | V1 = manual install; prepare clear privacy policy; don't mention "scraping" (use "profile viewer"); comply with store policies | Use terms like "productivity tool" or "research assistant" |
| Performance issues on slow connections | Low (user frustration) | Medium | Detect load times; adjust delays dynamically; show loading indicators; allow manual speed adjustment | Test on 3G/4G connections |
| User error (wrong page, impatience) | Low (support burden) | High | Clear onboarding; platform detection; helpful error messages; visual feedback during scraping | Add "Getting Started" tutorial video |
| Selector breakage unnoticed | Medium (silent failures) | Medium | Automated health checks; log extraction success rate; alert if <80% success; user feedback button | Track metrics: profiles found vs scrolls executed |

**New Risks for 2026:**

| Risk | Impact | Likelihood | Mitigation |
|------|--------|-----------|------------|
| Instagram's enhanced behavioral analysis | High (faster bans) | Medium | Use stricter timing (3-6s delays), lower limits (50/session), longer cooldowns (30min), more idle periods |
| TikTok's hidden JSON structure changes | Medium (JSON extraction fails) | Medium | Always maintain DOM fallback; version JSON parsers; test both methods regularly |
| User shares extension causing mass flagging | High (all users banned) | Low | Warn against running on multiple accounts simultaneously; add usage guidelines; rate limit globally |

***

## 10. Development Roadmap

### Phase 1 – MVP Core (Week 1-2)

- [ ] Basic extension structure (manifest, popup, content script)
- [ ] Platform detection (TikTok Users/Top/Videos tabs, Instagram)
- [ ] TikTok Users tab scraping (profiles only)
- [ ] Basic CSV export (profiles)
- [ ] Manual installation instructions
- [ ] Basic error handling
- [ ] README with usage guide

**Deliverable:** Working extension for TikTok Users tab profile scraping.

### Phase 2 – Video Scraping & Enhanced Data (Week 3)

- [ ] Auto-detect TikTok tab (Users vs Top/Videos)
- [ ] Video scraping from Top/Videos tabs
- [ ] Extract video metrics (likes, caption, upload date)
- [ ] Hashtag extraction from captions
- [ ] Bidirectional scroll support (up/down)
- [ ] Enhanced deduplication (by video URL)
- [ ] Dual data model (profiles + videos)
- [ ] Multi-format CSV export (Profiles/Videos/All)
- [ ] Updated UI with dual counters and smart export buttons

**Deliverable:** Extension scrapes both profiles and videos from TikTok with rich metadata.

### Phase 3 – Instagram Support (Week 4)

- [ ] Instagram scraping (hashtag pages)
- [ ] Instagram API interception for profile data
- [ ] Unified data storage for TikTok + Instagram
- [ ] Platform-specific settings (stricter for IG)
- [ ] Settings UI (max items, delays, platform toggles)

**Deliverable:** Extension works on both TikTok and Instagram platforms.

### Phase 4 – Polish & Safety (Week 5)

- [ ] Enhanced human-like behavior (random scrolls, jitter, mouse simulation)
- [ ] Rate limiting warnings with cooldown timers
- [ ] Session tracking and health monitoring
- [ ] Better error messages and recovery
- [ ] Visual feedback (progress indicators, extraction highlights)
- [ ] Automated selector health checks

**Deliverable:** Production-ready extension with anti-detection measures.

### Phase 4 – Distribution (Week 5+)

- [ ] Clean up code, add comments
- [ ] Privacy policy document
- [ ] Submit to Chrome Web Store (optional)
- [ ] Create demo video
- [ ] GitHub repo (public or private)

**Deliverable:** Extension distributed to team/VAs or publicly available.

***

## 11. Success Criteria & KPIs

### 11.1 Launch Success (First 2 weeks)

- Extension successfully scrapes 100+ TikTok profiles in one session.
- CSV exports cleanly and imports to Google Sheets without issues.
- Zero account bans during testing (5-10 sessions).
- User (you) can find 50 qualified KOLs in <1 hour total time.

### 11.2 Ongoing Success (First 3 months)

- Extension used 10+ times to build KOL database of 500+ profiles.
- Selectors remain stable (or updated quickly when broken).
- Extension enables reaching out to 100+ KOLs for Lemas Student launch.
- ROI: Extension saves ~10-15 hours of manual work vs. no tool.

***

## 12. Anti-Detection Strategy (2026 Comprehensive Guide)

### 12.1 Why Chrome Extensions Have Lower Detection Risk

**Advantages over traditional scrapers:**

1. **No WebDriver flags:** Unlike Selenium/Puppeteer, Chrome extensions run as regular user sessions
   - `navigator.webdriver` is `undefined` (not `true`)
   - No CDP (Chrome DevTools Protocol) signatures
   
2. **Real browser fingerprint:** Uses user's actual browser configuration
   - Canvas fingerprint matches legitimate user
   - WebGL, fonts, plugins all authentic
   - TLS fingerprint is standard Chrome (not automated tools)
   
3. **Logged-in session:** Extension operates within user's authenticated context
   - Cookies, localStorage, session tokens all valid
   - No need to bypass login detection
   - IP address is user's normal connection
   
4. **Human interaction context:** User manually navigates to pages
   - Referrer headers are natural
   - User-initiated scrolling appears legitimate
   - Mix of automated + manual actions

**Reference:** [Undetected ChromeDriver Guide - ScrapFly](https://scrapfly.io/blog/posts/web-scraping-without-blocking-using-undetected-chromedriver)

### 12.2 Multi-Layered Anti-Detection Implementation

**Layer 1: Timing Randomization**

```javascript
// utils/humanBehavior.js
export function randomDelay(min, max, jitter = 0.25) {
  const base = min + Math.random() * (max - min);
  const jitterAmount = base * jitter * (Math.random() * 2 - 1); // ±jitter%
  return Math.max(0, base + jitterAmount);
}

// Example usage
await sleep(randomDelay(2000, 5000, 0.25)); // 2-5s ±25%
```

**Layer 2: Mouse Movement Simulation**

```javascript
// utils/humanBehavior.js
export function simulateMouseMovement() {
  const event = new MouseEvent('mousemove', {
    view: window,
    bubbles: true,
    cancelable: true,
    clientX: Math.random() * window.innerWidth,
    clientY: Math.random() * window.innerHeight
  });
  document.dispatchEvent(event);
}

// Call randomly during scrolling
if (Math.random() < 0.3) { // 30% chance per scroll
  simulateMouseMovement();
}
```

**Layer 3: Scroll Behavior Patterns**

```javascript
// utils/humanBehavior.js
export class HumanScroller {
  constructor(config) {
    this.config = config;
    this.scrollCount = 0;
  }
  
  async scroll() {
    // Vary scroll distance
    const distance = window.innerHeight * randomDelay(
      this.config.distance.min,
      this.config.distance.max,
      0.15
    );
    
    // Smooth scroll with acceleration curve
    await this.smoothScroll(distance);
    
    // Random upward correction (5-8% chance)
    if (Math.random() < this.config.reverseScrollChance) {
      await sleep(randomDelay(300, 800));
      window.scrollBy(0, -randomDelay(50, 200));
    }
    
    // Idle periods (simulate distraction/reading)
    this.scrollCount++;
    if (this.scrollCount % this.config.idlePeriod.every === 0) {
      const idleTime = randomDelay(
        this.config.idlePeriod.min,
        this.config.idlePeriod.max
      );
      console.log(`Idle period: ${idleTime}ms`);
      await sleep(idleTime);
    }
    
    // Regular delay
    await sleep(randomDelay(
      this.config.delay.min,
      this.config.delay.max,
      this.config.jitter
    ));
  }
  
  async smoothScroll(distance) {
    const startTime = Date.now();
    const duration = randomDelay(800, 1500); // Scroll duration
    const startPos = window.scrollY;
    
    const easeInOutQuad = (t) => {
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    };
    
    return new Promise(resolve => {
      const scroll = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeInOutQuad(progress);
        
        window.scrollTo(0, startPos + distance * eased);
        
        if (progress < 1) {
          requestAnimationFrame(scroll);
        } else {
          resolve();
        }
      };
      scroll();
    });
  }
}
```

**Layer 4: Tab Focus & Visibility Detection**

```javascript
// utils/antiDetection.js
export class VisibilityManager {
  constructor() {
    this.isVisible = !document.hidden;
    this.hasFocus = document.hasFocus();
    
    document.addEventListener('visibilitychange', () => {
      this.isVisible = !document.hidden;
    });
    
    window.addEventListener('focus', () => this.hasFocus = true);
    window.addEventListener('blur', () => this.hasFocus = false);
  }
  
  shouldPause() {
    // Pause if tab is hidden or unfocused
    return !this.isVisible || !this.hasFocus;
  }
  
  async waitUntilVisible() {
    while (this.shouldPause()) {
      console.log('Tab hidden/unfocused, pausing...');
      await sleep(1000);
    }
  }
}
```

**Layer 5: Rate Limiting & Session Management**

```javascript
// utils/antiDetection.js
export class RateLimiter {
  constructor(platform) {
    this.platform = platform;
    this.limits = {
      tiktok: {
        maxPerSession: 100,
        maxPerHour: 150,
        cooldown: 1800000 // 30 minutes
      },
      instagram: {
        maxPerSession: 50,
        maxPerHour: 100,
        cooldown: 1800000 // 30 minutes
      }
    };
  }
  
  async checkCooldown() {
    const lastScrape = await chrome.storage.local.get('lastScrapeTime');
    if (!lastScrape.lastScrapeTime) return true;
    
    const elapsed = Date.now() - lastScrape.lastScrapeTime;
    const cooldown = this.limits[this.platform].cooldown;
    
    if (elapsed < cooldown) {
      const remaining = Math.ceil((cooldown - elapsed) / 60000);
      throw new Error(
        `Please wait ${remaining} minutes since last scrape to avoid detection`
      );
    }
    return true;
  }
  
  async recordScrape() {
    await chrome.storage.local.set({
      lastScrapeTime: Date.now()
    });
  }
}
```

**Layer 6: Extraction Timing**

```javascript
// content.js
async function extractProfile(element) {
  const profile = {};
  
  // Don't extract all fields instantly - add micro-delays
  profile.username = element.querySelector(selectors.username)?.textContent;
  await sleep(randomDelay(50, 150));
  
  profile.displayName = element.querySelector(selectors.displayName)?.textContent;
  await sleep(randomDelay(50, 150));
  
  profile.followers = element.querySelector(selectors.followerCount)?.textContent;
  await sleep(randomDelay(50, 150));
  
  // Randomize field extraction order occasionally
  if (Math.random() < 0.2) {
    // Extract in different order 20% of the time
    profile.bio = element.querySelector(selectors.bio)?.textContent;
    await sleep(randomDelay(50, 150));
    profile.verified = !!element.querySelector(selectors.verifiedBadge);
  } else {
    profile.verified = !!element.querySelector(selectors.verifiedBadge);
    await sleep(randomDelay(50, 150));
    profile.bio = element.querySelector(selectors.bio)?.textContent;
  }
  
  return profile;
}
```

### 12.3 Detection Indicators to Monitor

**Signs your extension might be detected:**

1. **Sudden "Please log in" prompts** - Session invalidated
2. **Captcha challenges** - Suspicious activity flagged
3. **Empty results or missing fields** - Platform hiding data from suspected bots
4. **Slow/throttled responses** - Rate limited
5. **Account restrictions** - Temporary action block

**Monitoring implementation:**

```javascript
// utils/antiDetection.js
export class DetectionMonitor {
  constructor() {
    this.successRate = [];
    this.lastResults = [];
  }
  
  recordExtraction(success, profilesFound) {
    this.successRate.push(success ? 1 : 0);
    this.lastResults.push(profilesFound);
    
    // Keep last 10 attempts
    if (this.successRate.length > 10) {
      this.successRate.shift();
      this.lastResults.shift();
    }
  }
  
  checkHealth() {
    if (this.successRate.length < 3) return { healthy: true };
    
    const recentSuccess = this.successRate.slice(-5).reduce((a, b) => a + b, 0) / 5;
    
    if (recentSuccess < 0.6) {
      return {
        healthy: false,
        message: 'Low extraction success rate. Platform may have changed structure or detected scraping.',
        recommendation: 'Stop scraping and check for updates.'
      };
    }
    
    // Check if consistently getting 0 results
    const recentZeros = this.lastResults.slice(-3).filter(r => r === 0).length;
    if (recentZeros === 3) {
      return {
        healthy: false,
        message: 'No profiles found in last 3 scrolls. May have reached end or been rate limited.',
        recommendation: 'Stop and wait 30 minutes before resuming.'
      };
    }
    
    return { healthy: true };
  }
}
```

### 12.4 Platform-Specific Detection Systems

**TikTok (2026):**
- Moderately aggressive bot detection
- Focuses on automated login attempts (extension avoids this)
- Monitors scroll patterns and timing
- Less likely to ban logged-in web users vs API scrapers
- **Recommended settings:** 2-5s delays, 100 profiles/session, 30min cooldown

**Instagram (2026):**
- **Highly aggressive** multi-layered detection:
  - IP quality scoring
  - TLS fingerprint analysis
  - Behavioral pattern recognition
  - Request timing analysis
  - Mouse/touch interaction tracking
- Updates blocking systems **weekly**
- **Recommended settings:** 3-6s delays, 50 profiles/session, 30-60min cooldown

**Reference:** [Bypass Bot Detection 2026 - ZenRows](https://www.zenrows.com/blog/bypass-bot-detection)

### 12.5 Best Practices Summary

✅ **DO:**
- Use conservative limits (50-100 profiles/session)
- Add 30min+ cooldown between sessions
- Randomize ALL timing (±20-30%)
- Simulate mouse movements
- Add idle periods (10-30s every 12-15 scrolls)
- Monitor extraction success rates
- Stop immediately if detected
- Extract from JSON/API when possible (more stable)

❌ **DON'T:**
- Run extension on multiple accounts simultaneously
- Scrape continuously for hours
- Use fixed/predictable timing
- Ignore error messages or captchas
- Extract data instantly without delays
- Share extension widely (mass usage = mass detection)
- Scrape right after login (suspicious)

**Golden Rule:** The extension should be indistinguishable from a human spending 10-15 minutes browsing search results and casually copying some usernames.

***

## 13. Appendix

### 12.1 Example CSV Output

**Profiles CSV (from Users tab):**

```csv
Type,Platform,Username,Display Name,Followers,Bio,Profile URL,Verified,Scraped Date
profile,tiktok,vanessa.belajar,Vanessa | Study Tips,257.2K,"Helping students ace exams and stay organized",https://www.tiktok.com/@vanessa.belajar,false,2026-02-09T11:05:00Z
profile,tiktok,chloe.pelajarin.ai,Chloe | Pelajarin AI,89.6K,"Study hard with pelajarin.ai #studyhacks",https://www.tiktok.com/@chloe.pelajarin.ai,false,2026-02-09T11:06:23Z
profile,instagram,study.withme,Study With Me Daily,43.2K,"Daily study motivation for students",https://www.instagram.com/study.withme,false,2026-02-09T11:07:45Z
```

**Videos CSV (from Top/Videos tab):**

```csv
Type,Platform,Username,Username Display,Display Name,Profile URL,Verified,Video URL,Video ID,Likes,Comments,Shares,Views,Caption,Hashtags,Upload Date,Thumbnail URL,Duration,Search Query,Search Tab,Position,Scraped Date
video,tiktok,icebreaking,je...,IceBreaking,https://www.tiktok.com/@icebreaking,false,https://www.tiktok.com/@icebreaking/video/7434567890,7434567890,411.8K,,,,"Ada anak SMA belo...","#studytips;#sma;#belajar",2024-11-17,https://p16-sign-sg.tiktokcdn.com/...,0:45,studytips indonesia,top,1,2026-02-09T11:15:00Z
video,tiktok,ethan.pelajar,ethan.pela...,Ethan Pelajar,https://www.tiktok.com/@ethan.pelajar,true,https://www.tiktok.com/@ethan.pelajar/video/7423456789,7423456789,28.7K,,,,"GAK BISA BELAJAR?","#belajar;#studytips;#motivasi",1-23,https://p16-sign-sg.tiktokcdn.com/...,1:12,studytips indonesia,top,2,2026-02-09T11:15:02Z
video,tiktok,sharingtips,sha...,Sharing Study Tips,https://www.tiktok.com/@sharingtips,false,https://www.tiktok.com/@sharingtips/video/7567890123,7567890123,2013,,,,"3 Tips belajar efekti...","#studytips;#belajarefektif;#indonesia",2025-8-28,https://p16-sign-sg.tiktokcdn.com/...,0:38,studytips indonesia,top,3,2026-02-09T11:15:05Z
```

**Use Cases for Video Data:**
- Analyze which content types get most engagement (likes, caption analysis)
- Identify trending hashtags in your niche
- Find creators through their viral videos (even if they have few followers)
- Track upload timing patterns (when top content is posted)
- Build outreach list prioritized by video performance (likes/position)

### 12.2 Sample DOM Selectors (2026 Updated - Verify During Development)

**TikTok - Multi-Method Approach:**

```javascript
// config/selectors.js
const TIKTOK_CONFIG = {
  version: "2026-02-09",
  changeFrequency: "Every 2-4 weeks",
  
  // Method 1: Extract from hidden JSON (PREFERRED)
  jsonExtraction: {
    scriptId: "__UNIVERSAL_DATA_FOR_REHYDRATION__",
    xpath: "//script[@id='__UNIVERSAL_DATA_FOR_REHYDRATION__']/text()",
    dataPath: "SEO.metaParams", // Adjust based on actual structure
  },
  
  // Method 2: DOM selectors (FALLBACK)
  domSelectors: {
    userPostItem: '[data-e2e="user-post-item"] a',
    userCard: '[data-e2e="search-user-item"]',
    username: '[data-e2e="search-user-unique-id"]',
    displayName: '[data-e2e="search-user-title"]',
    followerCount: '[data-e2e="search-user-follower-count"]',
    bio: '[data-e2e="search-user-bio"]',
    verifiedBadge: '[data-e2e="search-user-verify-icon"]'
  },
  
  // Anti-detection settings
  extractionDelay: { min: 50, max: 200 }, // ms between field extractions
  scrollBehavior: {
    distance: { min: 0.6, max: 0.8 }, // viewport heights
    delay: { min: 2000, max: 5000 }, // ms between scrolls
    jitter: 0.25, // ±25% randomization
    reverseScrollChance: 0.05, // 5% chance to scroll up slightly
    idlePeriod: { min: 10000, max: 30000, every: 15 } // pause every 15 scrolls
  }
};

// Usage example
function extractFromJSON() {
  const script = document.getElementById(TIKTOK_CONFIG.jsonExtraction.scriptId);
  if (!script) return null;
  
  try {
    const data = JSON.parse(script.textContent);
    // Navigate to data path and extract user info
    return parseUserData(data);
  } catch (e) {
    console.warn('JSON extraction failed, falling back to DOM selectors');
    return extractFromDOM();
  }
}
```

**Instagram - API-First Approach:**

```javascript
// config/selectors.js
const INSTAGRAM_CONFIG = {
  version: "2026-02-09",
  changeFrequency: "Weekly blocking updates, doc_ids every 2-4 weeks",
  
  // Method 1: Intercept API responses (PREFERRED)
  apiEndpoints: {
    profile: "/api/v1/users/web_profile_info/",
    graphQL: "/graphql/query/", // doc_id changes frequently
    search: "/api/v1/web/search/topsearch/"
  },
  
  // Method 2: DOM selectors (FALLBACK)
  domSelectors: {
    postCard: 'article',
    username: 'a.notranslate',
    usernameAlt: 'a[href^="/"][href$="/"]',
    profileLink: 'a[role="link"]',
    followerCount: 'span[title*="followers"]', // Usually only on profile page
    verifiedBadge: 'svg[aria-label="Verified"]',
    postAuthor: 'article a[role="link"]' // For hashtag pages
  },
  
  // Anti-detection settings (stricter than TikTok)
  extractionDelay: { min: 100, max: 300 }, // Longer delays
  scrollBehavior: {
    distance: { min: 0.5, max: 0.7 }, // Slower scrolls
    delay: { min: 3000, max: 6000 }, // Longer pauses
    jitter: 0.3, // ±30% randomization
    reverseScrollChance: 0.08, // 8% chance
    idlePeriod: { min: 15000, max: 45000, every: 12 } // More frequent pauses
  },
  
  // Instagram-specific protection
  rateLimiting: {
    maxRequestsPerHour: 180, // Under API limit of 200
    maxProfilesPerSession: 50, // Conservative for IG
    cooldownBetweenSessions: 1800000 // 30 minutes
  }
};

// Usage: Intercept fetch/XHR to capture API responses
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  const response = await originalFetch(...args);
  const url = args[0];
  
  if (url.includes('/api/v1/users/web_profile_info/')) {
    const clone = response.clone();
    const data = await clone.json();
    // Extract user info from structured API response
    storeUserData(data.data.user);
  }
  
  return response;
};
```

**Key Differences for Anti-Detection:**

| Aspect | TikTok | Instagram | Reason |
|--------|--------|-----------|--------|
| Scroll delay | 2-5s | 3-6s | IG has stricter monitoring |
| Max profiles/session | 100 | 50 | IG bans more aggressively |
| Idle periods | Every 15 scrolls | Every 12 scrolls | Mimic distraction more often |
| Extraction delay | 50-200ms | 100-300ms | IG tracks micro-behaviors |
| Preferred method | JSON extraction | API interception | IG's GraphQL is more stable |

**References:**
- [TikTok Scraping 2026 - ScrapFly](https://scrapfly.io/blog/posts/how-to-scrape-tiktok-python-json)
- [Instagram Scraping 2026 - ScrapFly](https://scrapfly.io/blog/posts/how-to-scrape-instagram)
- [Bypass Bot Detection 2026 - ZenRows](https://www.zenrows.com/blog/bypass-bot-detection)

### 12.3 Video Scraping Implementation Example

**Extracting Video Data from TikTok Top/Videos Tab:**

```javascript
// content.js - Video extraction logic
async function extractVideoCard(element, position) {
  const video = {
    type: 'video',
    platform: 'tiktok',
    position: position
  };
  
  // Extract creator info
  const profileLink = element.querySelector('a[data-e2e="search-card-user-link"]');
  if (profileLink) {
    video.profile_url = profileLink.href;
    // Extract full username from URL: https://www.tiktok.com/@username
    video.username = profileLink.href.match(/@([^/?]+)/)?.[1] || '';
  }
  
  video.username_display = element.querySelector('[data-e2e="search-card-user-name"]')?.textContent?.trim();
  video.display_name = video.username_display; // May be same or different
  video.verified = !!element.querySelector('[data-e2e="search-card-user-verified"]');
  
  // Extract video URL and ID
  const videoLink = element.querySelector('a[data-e2e="search-card-video-link"]');
  if (videoLink) {
    video.video_url = videoLink.href;
    // Extract video ID from URL: /video/1234567890
    video.video_id = videoLink.href.match(/video\/(\d+)/)?.[1] || '';
  }
  
  // Extract metrics
  const likesEl = element.querySelector('[data-e2e="search-card-like-count"]');
  video.likes = likesEl?.textContent?.trim() || '0';
  
  // Extract content
  const captionEl = element.querySelector('[data-e2e="search-card-desc"]');
  video.caption = captionEl?.textContent?.trim() || '';
  
  // Extract hashtags from caption
  video.hashtags = extractHashtags(video.caption);
  
  // Extract upload date
  const dateEl = element.querySelector('[data-e2e="search-card-video-date"]');
  video.upload_date = dateEl?.textContent?.trim() || '';
  
  // Extract thumbnail
  const thumbnailEl = element.querySelector('img[data-e2e="search-card-video-thumbnail"]');
  video.thumbnail_url = thumbnailEl?.src || '';
  
  // Get search context from URL
  const urlParams = new URLSearchParams(window.location.search);
  video.search_query = urlParams.get('q') || '';
  video.search_tab = window.location.pathname.includes('/search/video') ? 'videos' : 'top';
  
  video.scraped_at = new Date().toISOString();
  
  return video;
}

function extractHashtags(text) {
  if (!text) return [];
  const hashtagRegex = /#[\w\u0080-\uFFFF]+/g;
  const matches = text.match(hashtagRegex);
  return matches ? matches.map(tag => tag.toLowerCase()) : [];
}

// Main scraping loop for videos
async function scrapeVideos(maxVideos = 100) {
  const scrapedVideos = new Set(); // Track by video_url
  const videos = [];
  let position = 1;
  let scrollCount = 0;
  
  while (videos.length < maxVideos && scrollCount < 50) {
    // Find all video cards on current viewport
    const videoCards = document.querySelectorAll('[data-e2e="search_top-item"], [data-e2e="search-video-item"]');
    
    for (const card of videoCards) {
      const video = await extractVideoCard(card, position);
      
      // Deduplicate by video URL
      if (!scrapedVideos.has(video.video_url)) {
        scrapedVideos.add(video.video_url);
        videos.push(video);
        position++;
        
        // Send update to popup
        chrome.runtime.sendMessage({
          action: 'updateCount',
          type: 'videos',
          count: videos.length
        });
      }
      
      if (videos.length >= maxVideos) break;
    }
    
    // Scroll down to load more
    await humanScroller.scroll(); // Uses anti-detection scrolling
    scrollCount++;
    
    // Wait for new content to load
    await sleep(randomDelay(1000, 2000));
  }
  
  return videos;
}

// CSV export for videos
function exportVideosToCSV(videos) {
  const headers = [
    'Type', 'Platform', 'Username', 'Username Display', 'Display Name',
    'Profile URL', 'Verified', 'Video URL', 'Video ID', 'Likes',
    'Comments', 'Shares', 'Views', 'Caption', 'Hashtags', 'Upload Date',
    'Thumbnail URL', 'Duration', 'Search Query', 'Search Tab', 'Position', 'Scraped Date'
  ];
  
  const rows = videos.map(v => [
    v.type,
    v.platform,
    v.username,
    v.username_display,
    v.display_name,
    v.profile_url,
    v.verified,
    v.video_url,
    v.video_id,
    v.likes,
    v.comments || '',
    v.shares || '',
    v.views || '',
    escapeCSV(v.caption),
    v.hashtags.join(';'), // Semicolon-separated
    v.upload_date,
    v.thumbnail_url,
    v.duration || '',
    v.search_query,
    v.search_tab,
    v.position,
    v.scraped_at
  ]);
  
  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
  
  return csv;
}

function escapeCSV(str) {
  return str ? str.replace(/"/g, '""') : '';
}
```

**Tab Detection Logic:**

```javascript
// Detect which TikTok tab is active
function detectTikTokTab() {
  const url = window.location.href;
  
  if (url.includes('/search/user')) {
    return 'users';
  } else if (url.includes('/search/video')) {
    return 'videos';
  } else if (url.includes('/search?q=')) {
    // Default search goes to "Top" tab
    return 'top';
  }
  
  return null;
}

// Update popup UI based on tab
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'detectTab') {
    const tab = detectTikTokTab();
    sendResponse({
      tab: tab,
      scrapeMode: (tab === 'users') ? 'profiles' : 'videos',
      showHashtagOption: (tab === 'top' || tab === 'videos')
    });
  }
});
```

### 12.4 Installation Guide (For Users)

**Manual Installation (Developer Mode):**

1. Download extension ZIP or clone from GitHub
2. Unzip to folder (e.g., `kol-finder/`)
3. Open Chrome → `chrome://extensions/`
4. Enable "Developer mode" (toggle top-right)
5. Click "Load unpacked"
6. Select `kol-finder/` folder
7. Extension icon appears in toolbar
8. Pin extension for easy access

**Usage:**

1. Go to TikTok.com, search "studytips indonesia"
2. Click "Users" tab
3. Click KOL Finder extension icon
4. Click "Start Scraping"
5. Wait 5-10 mins (watch counter)
6. Click "Download CSV"
7. Open CSV in Google Sheets
8. Filter and reach out!

***

## 14. Next Steps (2026 Implementation Guide)

### Phase 1: Research & Inspection (Day 1)

1. **TikTok DOM Inspection (2 hours):**
   - Open DevTools (F12) on TikTok search: `https://www.tiktok.com/search/user?q=studytips`
   - **Primary:** Look for `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__">` - copy JSON structure
   - **Secondary:** Note current `data-e2e` attributes for fallback
   - Test on multiple search queries to verify consistency
   - Reference: [How to Scrape TikTok 2026](https://scrapfly.io/blog/posts/how-to-scrape-tiktok-python-json)

2. **Instagram API Inspection (2 hours):**
   - Open DevTools Network tab on Instagram hashtag page
   - Search for `/api/v1/users/web_profile_info/` or `/graphql/query/` requests
   - Copy response structure and current `doc_id` values
   - Note DOM selectors as fallback: `a.notranslate`, `article`, etc.
   - Reference: [How to Scrape Instagram 2026](https://scrapfly.io/blog/posts/how-to-scrape-instagram)

### Phase 2: Core Development (Days 2-4)

3. **Build MVP (TikTok only first):**
   ```
   Day 2: manifest.json + basic popup + platform detection
   Day 3: Content script with JSON extraction + human-like scrolling
   Day 4: CSV export + error handling + storage
   ```

4. **Implement Anti-Detection from Day 1:**
   - Create `utils/humanBehavior.js` and `utils/antiDetection.js`
   - Build in randomization, mouse simulation, rate limiting from start
   - Don't retrofit later - harder to test
   - Reference: [Bypass Bot Detection 2026](https://www.zenrows.com/blog/bypass-bot-detection)

### Phase 3: Testing & Validation (Days 5-6)

5. **Safe Testing Protocol:**
   - **Test account first** (not your main account!)
   - Start with 10 profiles, then 25, then 50, then 100
   - Wait 30+ minutes between test sessions
   - Monitor for detection signs: captchas, empty results, "please log in"
   - Track extraction success rate (should be >90%)

6. **Multi-Platform Testing:**
   - Different search queries (English, Indonesian)
   - Different result sizes (small, medium, large)
   - Different times of day
   - Different network conditions (WiFi, mobile hotspot)

### Phase 4: Instagram Integration (Days 7-8)

7. **Add Instagram Support:**
   - Implement API interception method first (more stable)
   - Use stricter timing (3-6s delays, 50 max profiles)
   - Test cautiously - IG bans more aggressively
   - Consider making IG "beta" feature with extra warnings

### Phase 5: Polish & Distribution (Days 9-10)

8. **Documentation & Packaging:**
   - Write clear README with installation steps
   - Create `USAGE_GUIDELINES.md` with safety recommendations:
     - Max 50-100 profiles/session
     - Wait 30min between sessions
     - Don't share extension with others (mass use = detection)
   - Add LICENSE file
   - Prepare demo video (optional)

9. **Maintenance Planning:**
   - Set calendar reminder for monthly selector checks
   - Join scraping communities for breaking change alerts
   - Create GitHub issues template for "Selectors broken" reports
   - Plan for selector update releases

### Critical Success Factors

✅ **Must Have:**
- Multi-method extraction (JSON → data-attrs → DOM)
- Comprehensive anti-detection (timing, mouse, scrolling, rate limiting)
- Health monitoring (extraction success tracking)
- Conservative defaults (50-100 profiles, 30min cooldowns)
- Clear error messages and user guidance

⚠️ **Common Pitfalls to Avoid:**
- Testing on your main account (use throwaway first)
- Skipping randomization ("I'll add it later" = never happens)
- Fixed timing patterns (instant bot detection)
- Ignoring platform differences (IG needs stricter settings)
- No selector fallback strategy (extension breaks immediately)

### Resources Reference Sheet

**Official Documentation:**
- TikTok Developer Portal: [https://developers.tiktok.com/doc/overview](https://developers.tiktok.com/doc/overview)
- Instagram/Meta Developers: [https://developers.meta.com](https://developers.meta.com)

**2026 Scraping Guides:**
- TikTok Scraping: [ScrapFly TikTok Guide](https://scrapfly.io/blog/posts/how-to-scrape-tiktok-python-json)
- Instagram Scraping: [ScrapFly Instagram Guide](https://scrapfly.io/blog/posts/how-to-scrape-instagram)
- Social Media Scraping Overview: [ScrapFly Social Media](https://scrapfly.io/blog/posts/social-media-scraping)

**Anti-Detection:**
- Undetected ChromeDriver: [ScrapFly Guide](https://scrapfly.io/blog/posts/web-scraping-without-blocking-using-undetected-chromedriver)
- Bypass Bot Detection: [ZenRows Methods](https://www.zenrows.com/blog/bypass-bot-detection)
- Advanced Anti-Detection: [Kameleo Guide](https://kameleo.io/blog/advanced-web-scraping-with-undetected-chromedriver)

**Community:**
- r/webscraping on Reddit
- GitHub discussions for scraping tools
- Stack Overflow tags: `web-scraping`, `chrome-extension`

***

## 15. Document Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2026-02-09 | Initial PRD with 2026 documentation links, anti-detection strategies, platform-specific selectors | Development Team |

***

**End of PRD**

**Ready to build?** This updated spec includes:
✅ Latest 2026 documentation links for TikTok & Instagram  
✅ Undetected scraping techniques with code examples  
✅ Platform-specific anti-detection strategies  
✅ Multi-method extraction (JSON → API → DOM)  
✅ Comprehensive implementation guide  

**Next:** Inspect TikTok/Instagram DOM with DevTools, then start building the extension using the anti-detection patterns documented above.
