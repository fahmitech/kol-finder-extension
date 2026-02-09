# Complete Development Workflow

This document describes the end-to-end workflow for developing features in the KOL Finder Chrome extension.

## Workflow Overview

```
User Request → Beads Issue → Feature Branch → Read Patterns → Implement → Commit → Push → PR → Macroscope Review → Manual Test → Merge → Close Beads
```

## Detailed Step-by-Step Workflow

### Step 1: Receive User Request

**User:** "Add TikTok video scraping support"

**AI Agent Actions:**
- Understand the requirements
- Identify which .claude/ skills apply
- Plan the implementation approach

---

### Step 2: Create Beads Issue

```bash
# Create beads issue to track the work
bd create "Add TikTok video scraping support" --type task --priority 2

# Output: Created issue kol-finder-a3f2dd
# Status: pending
```

**Issue Types:**
- `task` - New feature or implementation work
- `bug` - Fix broken functionality
- `enhancement` - Improvement to existing feature
- `docs` - Documentation updates

**Priority Levels:**
- `1` - Critical (blocks other work)
- `2` - High (should do soon)
- `3` - Medium (nice to have)
- `4` - Low (future consideration)

**Update status when starting:**
```bash
bd update kol-finder-a3f2dd --status in_progress
```

---

### Step 3: Create Feature Branch

```bash
# ALWAYS create a feature branch (never commit to main)
git checkout -b feat/tiktok-video-scraping

# Branch naming conventions:
# feat/[description]    - New features
# fix/[description]     - Bug fixes
# refactor/[description] - Code refactoring
# perf/[description]    - Performance improvements
# docs/[description]    - Documentation updates
```

**Why?**
- Isolates changes from main branch
- Enables code review via PR
- Easy to revert if needed
- Follows Git best practices

---

### Step 4: Read .claude/ Patterns

**ALWAYS read relevant patterns BEFORE implementing:**

```bash
# For scraping features
.claude/skills/scraping/SKILL.md
.claude/skills/anti-detection/SKILL.md

# For export features
.claude/skills/data-export/SKILL.md

# For code style
.claude/code_style.md

# For architecture
.claude/project_context.md

# For full specs
docs/specs.md
```

**Key Questions to Answer:**
- What selectors should I use?
- What anti-detection measures are needed?
- What data structure should I return?
- What error handling is required?
- What edge cases should I consider?

---

### Step 5: Implement Following Patterns

**Core Implementation Principles:**

1. **Defensive Coding**
   ```javascript
   // ✅ GOOD: Defensive selector with fallbacks
   const usernameEl = querySelector(element, {
     primary: '[data-e2e="username"]',
     fallbacks: ['.username', '[class*="username"]']
   });
   
   // ❌ BAD: Direct selector (will break when DOM changes)
   const usernameEl = element.querySelector('[data-e2e="username"]');
   ```

2. **Anti-Detection First**
   ```javascript
   // ✅ GOOD: Human-like behavior
   await sleep(randomDelay(2000, 4000));
   await smoothScroll(300 + Math.random() * 400);
   
   // ❌ BAD: Robotic behavior (will get banned)
   await sleep(1000);
   window.scrollBy(0, 500);
   ```

3. **User-Friendly Errors**
   ```javascript
   // ✅ GOOD: Actionable error message
   showError('Could not find profiles. Please refresh and try again.');
   
   // ❌ BAD: Technical jargon
   throw new Error('querySelector returned null');
   ```

4. **Data Validation**
   ```javascript
   // ✅ GOOD: Validate before saving
   if (isValidProfile(profile)) {
     await saveProfile(profile);
   }
   
   // ❌ BAD: Save without validation
   await saveProfile(profile);
   ```

---

### Step 6: Commit with Conventional Format

```bash
git add content.js popup.js
git commit -m "feat(scraping): add TikTok video scraping from Top/Videos tabs

- Detect Top and Videos tabs on TikTok search pages
- Extract video metadata (likes, comments, views, shares)
- Parse creator info (username, display name, profile URL)
- Extract hashtags from captions
- Add video CSV export with engagement metrics
- Implement rate limiting for video scraping

Anti-Detection:
- Random scroll delays (2-4s with jitter)
- Smooth scrolling with easing
- Occasional reverse scrolls and idle periods
- Session limit: 50 videos per scrape

Follows .claude/skills/scraping/SKILL.md patterns
Follows .claude/skills/anti-detection/SKILL.md for human-like behavior
Follows .claude/skills/data-export/SKILL.md for CSV export"
```

**Commit Message Format:**
```
<type>(<scope>): <short description>

<detailed description>
- Bullet point 1
- Bullet point 2

<anti-detection notes if scraping>

Follows .claude/skills/[relevant-skill].md patterns
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `perf`: Performance improvement
- `refactor`: Code refactoring
- `docs`: Documentation
- `style`: Formatting/style

**Scopes:**
- `scraping`: DOM extraction, scroll logic
- `popup`: Extension popup UI/logic
- `export`: CSV/data export
- `anti-detection`: Rate limiting, human-like behavior
- `storage`: Chrome storage operations

---

### Step 7: Push Feature Branch

```bash
# Push to remote (required for PR)
git push -u origin feat/tiktok-video-scraping

# Verify push succeeded
git status
# Should show: "Your branch is up to date with 'origin/feat/tiktok-video-scraping'"
```

**CRITICAL:**
- Work is NOT complete until push succeeds
- NEVER stop before pushing
- If push fails, resolve and retry

---

### Step 8: Generate PR Description

**AI Agent generates complete PR description using `.github/PULL_REQUEST_TEMPLATE.md`:**

```markdown
# Pull Request

## Type of Change
- [x] `feat`: New feature

## Scope
- [x] `scraping`: DOM extraction, scroll logic
- [x] `export`: CSV/data export functionality
- [x] `anti-detection`: Human-like behavior, rate limiting

## Context

**Problem:**
Users want to analyze TikTok videos from search results, not just profiles. This includes engagement metrics (likes, views, comments) and hashtag data for trend analysis.

**Solution:**
Detect TikTok Top/Videos tabs and extract video-level data including engagement metrics, creator info, and hashtags. Export to CSV for analysis.

## Implementation Details

### Changes Made
- Added TikTok tab detection (Users vs Top vs Videos)
- Implemented video card extraction with engagement metrics
- Added hashtag parsing from video captions
- Created video CSV export format
- Implemented rate limiting for video scraping (50 videos/session)

### Patterns Used
- [x] `.claude/skills/scraping/SKILL.md` - Video extraction patterns
- [x] `.claude/skills/anti-detection/SKILL.md` - Human-like scrolling
- [x] `.claude/skills/data-export/SKILL.md` - Video CSV format

### Files Modified
- content.js (added video extraction logic)
- popup.js (added video export button, video counter)
- popup.html (added video stats display)

## Anti-Detection Compliance
- [x] Random delays with jitter (2-4s between scrolls)
- [x] Smooth scrolling with easing
- [x] Variable scroll patterns (occasional reverse scrolls)
- [x] Rate limiting enforced (50 videos/session)
- [x] Cooldown periods implemented
- [x] Visibility detection
- [x] Defensive selectors with fallbacks

## Testing

### Manual Test Checklist

**Setup:**
- [ ] Load extension: chrome://extensions → Load unpacked
- [ ] Navigate to: https://www.tiktok.com/search?q=studytips
- [ ] Click "Top" or "Videos" tab

**Test Cases:**
- [ ] Click "Start Scraping" in popup
  - Expected: Automatic smooth scrolling begins
  - Verified: ___
- [ ] Check popup shows video count incrementing
  - Expected: "Videos: 15" updates in real-time
  - Verified: ___
- [ ] Stop after 10-20 videos
  - Expected: Scraping stops, final count displayed
  - Verified: ___
- [ ] Click "Export Videos CSV"
  - Expected: CSV file downloads
  - Verified: ___
- [ ] Open CSV in Excel/Sheets
  - Expected: Columns: username, video_url, likes, comments, views, hashtags
  - Verified: ___

**Edge Cases:**
- [ ] Tested with slow network
- [ ] Tested tab switching
- [ ] Tested stop/start functionality

## Screenshots/Videos
[Attach screenshots showing video scraping in action]

## Performance Impact
- Memory usage: +5MB during video scraping
- CSV export time: <1s for 50 videos

## Known Issues / Limitations
- Views count not available in search results (TikTok limitation)
- Video duration only available on some videos

## Follow-up Tasks
- [ ] Add video thumbnail download support
- [ ] Implement engagement rate calculation
- [ ] Add video description full-text search

## Pre-Merge Checklist
- [ ] Code follows `.claude/code_style.md`
- [ ] Defensive selectors used
- [ ] Anti-detection requirements met
- [ ] Manual testing completed
- [ ] No console errors
- [ ] CSV export verified
```

---

### Step 9: Provide Manual Testing Checklist

**AI Agent provides clear testing instructions:**

```markdown
## Manual Testing Checklist

### Setup
1. Load extension in Chrome:
   - Open `chrome://extensions`
   - Enable "Developer mode" (toggle top-right)
   - Click "Load unpacked"
   - Select the `kol-finder` folder

2. Navigate to TikTok search:
   - Go to: https://www.tiktok.com/search?q=studytips
   - Click "Top" or "Videos" tab
   - Ensure you're logged in (for full data access)

### Test Cases

#### 1. Basic Video Scraping
- [ ] Open extension popup
- [ ] Click "Start Scraping"
- [ ] **Expected:** 
  - Smooth automatic scrolling begins
  - No instant jumps (should be smooth easing)
  - Random delays between scrolls (not fixed timing)
- [ ] **Verify:** Check popup shows "Videos: X" incrementing
- [ ] Let it run for 10-20 videos
- [ ] Click "Stop"

#### 2. CSV Export
- [ ] After scraping, click "Export Videos CSV"
- [ ] **Expected:** CSV file downloads
- [ ] Open CSV in Excel or Google Sheets
- [ ] **Verify columns present:**
  - username
  - display_name
  - video_url
  - video_id
  - likes
  - comments
  - views
  - caption
  - hashtags (comma-separated)
  - search_query
  - search_tab
  - scraped_at
- [ ] **Check data quality:**
  - Manually compare 5 videos with actual TikTok data
  - Verify likes/comments match
  - Verify hashtags extracted correctly
  - Check no blank rows or corrupt data

#### 3. Anti-Detection Verification
- [ ] During scraping, observe scrolling behavior:
  - [ ] Scrolling is smooth (not instant jumps)
  - [ ] Delays vary between scrolls (not fixed 1s, 1s, 1s)
  - [ ] Occasional reverse scrolls (scroll up briefly)
  - [ ] Occasional idle periods (pause without scrolling)
- [ ] After scraping:
  - [ ] No CAPTCHA appeared
  - [ ] No "suspicious activity" warnings
  - [ ] Account still works normally

#### 4. Console Error Check
- [ ] Open Chrome DevTools (F12)
- [ ] Go to Console tab
- [ ] Re-run scraping
- [ ] **Verify:** No red errors during scraping
- [ ] **Acceptable:** Yellow warnings about fallback selectors

#### 5. Edge Cases
- [ ] **Tab Switching:**
  - Start scraping
  - Switch to another tab
  - **Expected:** Scraping pauses
  - Switch back
  - **Expected:** Scraping resumes
  
- [ ] **Stop/Start:**
  - Start scraping
  - Stop after 5 videos
  - Start again
  - **Expected:** Continues from where it left off
  
- [ ] **Slow Network:**
  - Open DevTools → Network tab
  - Select "Slow 3G" throttling
  - Start scraping
  - **Expected:** Still works, just slower

### Success Criteria
- ✅ All test cases pass
- ✅ CSV data is accurate (manual verification)
- ✅ No console errors
- ✅ No account warnings/blocks
- ✅ Smooth human-like scrolling observed

### If Tests Fail
- Note which test case failed
- Copy console errors (if any)
- Report back for debugging
```

---

### Step 10: Macroscope Review + User Manual Testing

**User performs testing following the checklist above.**

**Possible Outcomes:**

1. **All tests pass** → User merges PR
2. **Tests fail** → User reports issues, AI agent fixes in same branch
3. **Partial success** → Iterate on failing parts

---

### Step 11: Merge to Main and Close Beads Issue

```bash
# After user approves testing AND Macroscope review passes

# Close beads issue
bd update kol-finder-a3f2dd --status done

# Merge to main
git checkout main
git merge feat/tiktok-video-scraping
git push origin main

# Sync beads with git
bd sync

# Optional: Delete feature branch
git branch -d feat/tiktok-video-scraping
git push origin --delete feat/tiktok-video-scraping
```

**Macroscope Review:**
- Macroscope automatically checks PR against `macroscope.yml` rules
- Verifies anti-detection compliance
- Validates .claude/ skills adherence
- Checks commit message format
- Ensures required patterns present

---

## Session Completion Checklist

**Before ending a coding session, AI agent MUST:**

1. **Update beads issues**
   ```bash
   # Complete finished work
   bd update kol-finder-a3f2dd --status done
   
   # Create issues for remaining work
   bd create "Add video thumbnail download" --type enhancement --priority 3
   
   # Sync with git
   bd sync
   ```

2. **Push all commits**
   ```bash
   git push
   git status  # Verify "up to date with origin"
   ```

3. **Document remaining work**
   - List TODOs in code comments
   - Update project notes
   - Beads issues created for follow-up

4. **Provide session summary**
   ```markdown
   ## Session Summary
   
   **Completed:**
   - Added TikTok video scraping
   - Implemented CSV export for videos
   - Added rate limiting
   
   **Beads Issue:** #kol-finder-a3f2dd (status: done)
   **Branch:** feat/tiktok-video-scraping
   **Status:** Pushed to remote, ready for PR and Macroscope review
   
   **Next Steps:**
   1. User performs manual testing (see checklist above)
   2. If tests pass: merge to main
   3. If tests fail: address issues in same branch
   
   **TODO for next session:**
   - [ ] Add video thumbnail download
   - [ ] Implement engagement rate calculation
   
   **Notes:**
   - TikTok views count not available in search results (API limitation)
   - Fallback selectors added for username and likes
   ```

---

## Best Practices Summary

### DO
✅ Always create feature branches  
✅ Read .claude/ patterns before implementing  
✅ Use defensive coding (fallback selectors)  
✅ Implement anti-detection measures  
✅ Write user-friendly error messages  
✅ Commit with conventional format  
✅ Push before ending session  
✅ Provide detailed test checklists  
✅ Document edge cases and limitations  

### DON'T
❌ Never commit directly to main  
❌ Don't hardcode selectors without fallbacks  
❌ Don't use fixed delays (use randomDelay)  
❌ Don't use instant scrolling (use smoothScroll)  
❌ Don't show technical errors to users  
❌ Don't skip manual testing  
❌ Don't leave work unpushed  
❌ Don't batch multiple features in one PR  

---

## Quick Command Reference

```bash
# Start new feature
git checkout -b feat/feature-name

# Stage changes
git add .

# Commit
git commit -m "type(scope): description"

# Push
git push -u origin feat/feature-name

# Check status
git status

# View commit history
git log --oneline -5

# Return to main
git checkout main

# Merge feature
git merge feat/feature-name

# Delete merged branch
git branch -d feat/feature-name
```

---

## Troubleshooting

### Git Push Fails

```bash
# If remote has changes
git pull --rebase origin feat/feature-name
git push

# If merge conflicts
# 1. Resolve conflicts in files
# 2. git add .
# 3. git rebase --continue
# 4. git push
```

### Testing Fails

1. Check console for errors (F12 → Console)
2. Verify selectors still valid (inspect DOM)
3. Check anti-detection delays are working
4. Try on different test URL
5. Clear extension data and retry

### Selectors Not Working

```javascript
// Add more fallbacks
const config = {
  primary: '[data-e2e="username"]',
  fallbacks: [
    '.username',
    '[class*="username"]',
    '[class*="Username"]',
    'a[href*="/@"]'
  ]
};
```

---

## Resources

- **AGENTS.md** - Full workflow instructions
- **.claude/skills/** - Implementation patterns
- **.claude/code_style.md** - Code conventions
- **.github/PULL_REQUEST_TEMPLATE.md** - PR template
- **docs/specs.md** - Product specifications
- **README.md** - User installation guide
