# KOL Finder Project Context

## Quick Overview
KOL Finder is a Chrome extension that automates discovery and data extraction of Key Opinion Leaders (KOLs) and micro-influencers from TikTok and Instagram. It runs in the browser as a logged-in user, mimics human behavior to avoid detection, and exports structured CSV data for marketing outreach.

## Key Differentiators
1. **Browser-Based**: Runs as Chrome extension → logged-in user → lower ban risk than server scrapers
2. **Human-Like Behavior**: Random delays, scroll patterns, mouse movement simulation
3. **Multi-Tab Support**: TikTok Users tab + Top/Videos tab + Instagram search
4. **Anti-Detection**: Rate limiting, cooldowns, visibility detection, pattern variation
5. **Local & Free**: No subscriptions, runs locally, one-time build

## Current Project Status
- **Phase**: Pre-development (specs complete)
- **Version**: V1 MVP
- **Priority**: Core scraping features, anti-detection, CSV export

## Tech Stack Summary

### Frontend (Chrome Extension)
- **Manifest V3** - Modern Chrome extension API
- **Vanilla JavaScript** - No frameworks (lightweight, fast)
- **Chrome Storage API** - Local data persistence
- **Content Scripts** - DOM manipulation and data extraction
- **Background Service Worker** - Event handling, data coordination

### Key APIs Used
- `chrome.storage.local` - Persist scraped profiles
- `chrome.runtime.sendMessage` - Communication between popup/content/background
- `chrome.tabs` - Detect platform, inject scripts
- `chrome.action` - Popup UI control

### No Backend Required
- Everything runs client-side
- Data stored locally in browser
- CSV export via Blob URLs

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Browser Tab                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  TikTok/Instagram Page (User logged in)              │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Content Script (content.js)                   │  │   │
│  │  │  - Detects platform                            │  │   │
│  │  │  - Auto-scrolls with human-like behavior       │  │   │
│  │  │  - Extracts profile data from DOM              │  │   │
│  │  │  - Sends to background script                  │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕ chrome.runtime.sendMessage
┌─────────────────────────────────────────────────────────────┐
│              Background Service Worker (background.js)       │
│  - Receives extracted profiles                              │
│  - Stores in chrome.storage.local                           │
│  - Tracks rate limits and cooldowns                         │
│  - Coordinates popup communication                          │
└─────────────────────────────────────────────────────────────┘
                            ↕ chrome.storage API
┌─────────────────────────────────────────────────────────────┐
│                   Popup UI (popup.html/js)                   │
│  - Start/Stop scraping controls                             │
│  - Real-time stats (profiles scraped, videos found)         │
│  - Export CSV buttons (profiles/videos)                     │
│  - Rate limit warnings                                      │
└─────────────────────────────────────────────────────────────┘
```

## Core Data Models

### Profile Data Structure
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

### Video Data Structure (TikTok Top/Videos Tab)
```javascript
{
  type: 'video',
  platform: 'tiktok',
  
  // Creator info
  username: '@handle',
  username_display: 'Display Name',
  display_name: 'Full Name',
  profile_url: 'https://...',
  profile_picture: 'https://...',
  verified: true,
  
  // Video info
  video_url: 'https://...',
  video_id: '7123456789',
  likes: 45000,
  comments: 1200,
  shares: 500,
  views: 1500000,
  
  // Content
  caption: 'Video caption with #hashtags',
  hashtags: ['studytips', 'belajar', 'utbk'],
  upload_date: '2024-01-15',
  upload_date_parsed: '2024-01-15T00:00:00Z',
  thumbnail_url: 'https://...',
  duration: '00:45',
  
  // Metadata
  search_query: 'studytips indonesia',
  search_tab: 'top' | 'videos',
  position: 1,
  scraped_at: '2026-02-09T10:30:00Z'
}
```

### Storage Structure
```javascript
{
  profiles: [/* array of profile objects */],
  videos: [/* array of video objects */],
  stats: {
    lastScrapeTime: '2026-02-09T10:30:00Z',
    totalProfiles: 150,
    totalVideos: 85,
    lastSearchQuery: 'studytips indonesia',
    lastSearchTab: 'videos'
  }
}
```

## File Structure

```
kol-finder/
├── manifest.json           # Extension manifest (V3)
├── popup.html              # Extension popup UI
├── popup.js                # Popup logic (controls, export)
├── content.js              # Content script (scraping, DOM extraction)
├── background.js           # Service worker (storage, coordination)
├── styles.css              # Popup styling
├── icons/                  # Extension icons (16, 32, 48, 128)
├── docs/
│   └── specs.md            # Full product specs (PRD)
├── .claude/
│   ├── project_context.md  # This file
│   ├── code_style.md       # Code conventions
│   ├── custom_instructions.md
│   └── skills/
│       ├── kol-scraping.md        # Scraping patterns
│       ├── kol-anti-detection.md  # Anti-detection strategies
│       └── kol-data-export.md     # CSV export logic
├── AGENTS.md               # AI agent workflow instructions
└── README.md               # User installation guide
```

## Key Design Decisions

### Why Chrome Extension over Server Scraper?
- **Lower detection risk**: Runs as logged-in user in real browser
- **No proxy costs**: Uses user's own session
- **Simpler auth**: No cookie/token management
- **Fast development**: No backend infrastructure needed

### Why Vanilla JS over React/Vue?
- **Bundle size**: <50KB total vs 500KB+ with framework
- **Fast load**: Extension popup opens instantly
- **No build step**: Direct development, easier debugging
- **Lower complexity**: Simpler for solo dev maintenance

### Why Manifest V3?
- **Required by Chrome**: V2 deprecated in 2024
- **Better security**: Service workers vs background pages
- **Future-proof**: All new extensions must use V3

### Why Local Storage over Cloud?
- **Privacy**: User data stays on their machine
- **No backend costs**: Zero infrastructure
- **Offline capable**: Works without internet after scraping
- **Simple architecture**: No sync complexity

### Why Multi-Format CSV Export?
- **User flexibility**: Different workflows need different data
- **Profile CSV**: For broad discovery and outreach lists
- **Video CSV**: For content analysis and engagement tracking
- **Hashtag extraction**: For trend analysis

## Anti-Detection Strategy

### Multi-Layered Approach

1. **Random Delays**: Variable timing between actions
2. **Human Scrolling**: Smooth easing, random distances, occasional reverse scrolls
3. **Mouse Simulation**: Fake mouse movement events during scrolling
4. **Rate Limiting**: Max profiles/hour, session limits, cooldown periods
5. **Visibility Detection**: Pause when tab hidden, resume when visible
6. **Pattern Variation**: Randomize scroll patterns, idle periods

### Platform-Specific Limits (V1)

**TikTok:**
- Max 100 profiles per session
- Max 200 profiles per hour
- 30-minute cooldown between sessions

**Instagram:**
- Max 75 profiles per session
- Max 150 profiles per hour
- 45-minute cooldown between sessions

### Detection Monitoring

Track health indicators:
- Success rate (profiles extracted vs attempted)
- Zero-follower rate (indicates blocked data)
- Scraping speed (too fast = red flag)

## User Personas

### Primary: Solo Founder
- **Goal**: Find 50-100 student/teacher KOLs for Lemas Student B2C
- **Behavior**: Searches keywords, exports CSV, filters in sheets, reaches out via DM
- **Technical skill**: Can install extension, comfortable with spreadsheets

### Secondary: Marketing Intern/VA
- **Goal**: Build database of 200+ creators across niches
- **Behavior**: Runs on multiple keywords daily, consolidates CSVs
- **Technical skill**: Basic; needs simple UI, clear instructions

## Performance Targets

| Metric | Target | Max |
|--------|--------|-----|
| Extension load time | <100ms | 200ms |
| Scraping speed | 30-60 profiles in 10min | N/A |
| CSV export | <1s for 500 profiles | 2s |
| Memory usage | <50MB | 100MB |
| Storage per 1000 profiles | ~2MB | 5MB |

## Development Roadmap

### Phase 1: MVP Core (Week 1-2) - CURRENT
- [x] Basic manifest and popup UI
- [ ] TikTok Users tab scraping
- [ ] Human-like scrolling
- [ ] Profile CSV export
- [ ] Basic error handling

### Phase 2: Video Scraping (Week 3)
- [ ] TikTok Top/Videos tab detection
- [ ] Video data extraction
- [ ] Hashtag parsing
- [ ] Video CSV export with engagement metrics

### Phase 3: Instagram Support (Week 4)
- [ ] Instagram platform detection
- [ ] Search results scraping
- [ ] Profile data extraction
- [ ] Unified CSV format

### Phase 4: Polish & Safety (Week 5)
- [ ] Advanced rate limiting
- [ ] Detection monitoring
- [ ] User onboarding flow
- [ ] Error recovery mechanisms

### Phase 5: Distribution (Week 5+)
- [ ] Chrome Web Store packaging
- [ ] Privacy policy
- [ ] User documentation
- [ ] Submit for review

## Success Criteria

### Technical Success
- Extract 100+ profiles in 10-15 minutes
- <5% error rate in data extraction
- Zero account bans during typical use (50-100 profiles/day)
- User can install → export CSV in <5 minutes

### User Success
- Successfully identify qualified KOLs for outreach
- CSV data is clean and filterable
- Extension is reliable and doesn't break workflows
- Clear feedback during scraping process

## Common Patterns

### Message Passing Pattern
```javascript
// Content script → Background
chrome.runtime.sendMessage({
  action: 'saveProfile',
  data: profileData
});

// Background → Popup
chrome.runtime.sendMessage({
  action: 'updateStats',
  stats: { totalProfiles: 150 }
});
```

### Storage Pattern
```javascript
// Save
await chrome.storage.local.set({ profiles: profilesArray });

// Load
const { profiles } = await chrome.storage.local.get('profiles');
```

### CSV Export Pattern
```javascript
function exportCSV(data, filename) {
  const csv = convertToCSV(data);
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
}
```

## Resources

### Documentation
- Full specs: `/docs/specs.md`
- Agent instructions: `/AGENTS.md`
- Custom instructions: `/.claude/custom_instructions.md`

### External Docs
- Chrome Extension API: https://developer.chrome.com/docs/extensions/
- Manifest V3: https://developer.chrome.com/docs/extensions/mv3/
- Chrome Storage API: https://developer.chrome.com/docs/extensions/reference/storage/

### Key References
- DOM Selectors: Defined in specs.md Section 12.2
- Anti-Detection: Specs.md Section 12
- Video Scraping: Specs.md Section 12.3

## Questions to Ask When Building

1. **Anti-Detection**: Does this look human-like or robotic?
2. **Error Handling**: What happens if the DOM changes?
3. **User Feedback**: Does the user know what's happening?
4. **Data Quality**: Are we extracting clean, accurate data?
5. **Privacy**: Are we only collecting public data?
6. **Performance**: Is this fast enough for user patience?
7. **Reliability**: Does this handle edge cases gracefully?
8. **Testing**: How do we verify this on real platforms?

## When to Use Skills

For focused work in specific domains:
- `kol-scraping` - DOM extraction, scroll logic, data parsing
- `kol-anti-detection` - Human-like behavior, rate limiting, detection monitoring
- `kol-data-export` - CSV formatting, multi-format export, data cleaning
