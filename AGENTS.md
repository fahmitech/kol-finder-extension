# Agent Instructions - KOL Finder Chrome Extension

## Complete Automated Workflow: .claude + .beads + Macroscope

This project uses the **Power Trio** for AI-assisted development:
- **.claude/** - Patterns and constraints (how to build)
- **.beads/** - Issue tracking (what to build)
- **Macroscope** - Code review (quality gate)

**As an AI agent, you MUST execute the complete workflow automatically** - the user only provides prompts.

## Project Type: Chrome Extension

This is a **Chrome extension** built with vanilla JavaScript:

- **No build process**: Direct JavaScript, no transpilation
- **No package manager**: No npm install, no dependencies  
- **Manual testing**: Test on real TikTok/Instagram pages in Chrome
- **Simple deployment**: Load unpacked extension from folder

---

## Your Responsibilities

When the user asks you to implement/fix/build something:

1. **Create beads issue** - Track the work (`bd create`)
2. **Create feature branch** - Isolate changes
3. **Read .claude/ patterns** - Follow established conventions
4. **Implement following .claude/ patterns** - Write code
   - Vanilla JS (no frameworks)
   - Defensive DOM selection (selectors can break)
   - Human-like behavior (randomness, delays)
   - Anti-detection first (rate limits, smooth scrolling)
5. **Commit with conventional format** - Reference beads issue
6. **Push feature branch** - Prepare for PR
7. **Provide PR description** - Ready for Macroscope review
8. **Close beads issue** - Mark work complete (`bd update --status done`)

The user should NOT need to run bd, git, or manage workflow manually - you handle it all.

---

## Complete Automated Flow

```
User: "Add TikTok video scraping support"

You (AI):
1. Create beads issue:
   bd create "Add TikTok video scraping support" --type task --priority 2
   → Issue: kol-finder-a3f2dd

2. Create feature branch:
   git checkout -b feat/tiktok-video-scraping

3. Read .claude/ patterns:
   - .claude/skills/scraping/SKILL.md
   - .claude/skills/anti-detection/SKILL.md
   - .claude/skills/data-export/SKILL.md
   - .claude/code_style.md
   - .claude/project_context.md

4. Implement following patterns:
   - Vanilla JS async patterns
   - Defensive selector queries with fallbacks
   - Human-like scrolling and delays
   - Clean CSV export format
   - Rate limiting enforcement

5. Commit with conventional format:
   git add content.js popup.js
   git commit -m "feat(scraping): add TikTok video scraping from Top/Videos tabs
   
   - Detect Top and Videos tabs on TikTok search
   - Extract video metadata (likes, comments, views)
   - Parse creator info and hashtags
   - Add video CSV export with engagement metrics
   
   Anti-Detection:
   - Random scroll delays (2-4s with jitter)
   - Smooth scrolling with easing
   - Occasional reverse scrolls and idle periods
   - Rate limiting: 50 videos/session
   
   Implements beads issue #kol-finder-a3f2dd
   Follows .claude/skills/scraping/SKILL.md patterns
   Follows .claude/skills/anti-detection/SKILL.md for human-like behavior"

6. Push feature branch:
   git push -u origin feat/tiktok-video-scraping

7. Generate PR description (use .github/PULL_REQUEST_TEMPLATE.md):
   - Type of change (feat/fix/etc.)
   - Beads issue reference
   - .claude/ skills used
   - Anti-detection checklist
   - Manual testing checklist
   - Macroscope review notes

8. Close beads issue:
   bd update kol-finder-a3f2dd --status done

9. Tell user:
   "✅ Created beads issue #kol-finder-a3f2dd
    ✅ Feature branch: feat/tiktok-video-scraping
    ✅ Pushed to remote
    ✅ Ready for PR - Macroscope will review automatically
    
    Next: Open PR on GitHub using the description provided"
```

---

## Git Workflow Rules

**ALWAYS use feature branches:**
- Branch naming: `feat/[descriptive-name]` for features
- Branch naming: `fix/[descriptive-name]` for bug fixes
- Branch naming: `refactor/[descriptive-name]` for refactoring
- **NEVER commit directly to main**

**Conventional Commits:**
- Format: `<type>(<scope>): <description>`
- Types: `feat`, `fix`, `perf`, `refactor`, `docs`, `style`
- Scopes: `scraping`, `popup`, `export`, `anti-detection`, `storage`
- **ALWAYS reference beads issue**: `Implements beads issue #kol-finder-<hash>`
- **ALWAYS reference .claude/ patterns**: `Follows .claude/skills/<skill>/SKILL.md`

**Example commit:**
```
feat(scraping): add Instagram profile extraction

Platform Detection:
- Detect instagram.com in URL
- Support search results and hashtag pages

Profile Extraction:
- Extract from post cards in search results
- Fallback selectors for robustness
- Handle verified badges

Anti-Detection:
- Random scroll delays (3-5s with jitter)
- Human-like scroll patterns
- Respect rate limits (75 profiles/session)
- Cooldown: 45 minutes between sessions

Testing:
- Manually tested on instagram.com/explore/tags/travel
- Extracted 50 profiles successfully
- No console errors
- CSV export verified in Excel

Implements beads issue #kol-finder-b4c3ee
Follows .claude/skills/scraping/SKILL.md patterns
Follows .claude/skills/anti-detection/SKILL.md for rate limiting
```

---

## .claude/ Skills Reference

Skills are located in `.claude/skills/<skill-name>/SKILL.md`. Always consult the relevant skills when implementing features.

### Core Skills

| Skill | Path | When to Use |
|-------|------|-------------|
| **scraping** | `skills/scraping/SKILL.md` | DOM extraction, selectors, scroll automation, data parsing |
| **anti-detection** | `skills/anti-detection/SKILL.md` | Human-like behavior, rate limits, delays, visibility detection |
| **data-export** | `skills/data-export/SKILL.md` | CSV formatting, multiple export formats, data cleaning |

### Skill Selection Guide

```
Task: "Extract TikTok profiles from Users tab"
→ Read: scraping, anti-detection

Task: "Add rate limiting to scraper"
→ Read: anti-detection

Task: "Export videos with hashtag analysis"
→ Read: data-export, scraping

Task: "Fix missing follower counts"
→ Read: scraping (defensive selectors)
```

**Key References:**
- `docs/specs.md` - Canonical product specification
- `.claude/project_context.md` - Architecture overview
- `.claude/code_style.md` - Code conventions
- `.claude/custom_instructions.md` - Core principles
- `.claude/WORKFLOW.md` - Detailed workflow steps

---

## Beads Workflow Commands

**Creating Issues:**
```bash
# Create task
bd create "Add TikTok video scraping" --type task --priority 2

# Create bug
bd create "Fix selector fallback chain" --type bug --priority 1

# Create enhancement
bd create "Add hashtag analysis export" --type enhancement --priority 3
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

**Managing Issues:**
```bash
# List all issues
bd list

# Show issue details
bd show kol-finder-a3f2dd

# Update status
bd update kol-finder-a3f2dd --status in_progress
bd update kol-finder-a3f2dd --status done

# Sync with git
bd sync
```

**Issue Statuses:**
- `pending` - Not started
- `in_progress` - Currently working on
- `done` - Completed
- `blocked` - Waiting on something

---

## PR Description Template

**ALWAYS generate this for the user (see .github/PULL_REQUEST_TEMPLATE.md):**

```markdown
## Type of Change
- [x] feat: New feature

## Scope
- [x] scraping: DOM extraction, scroll logic
- [x] anti-detection: Human-like behavior, rate limiting
- [x] export: CSV/data export functionality

## Context

**Problem:**
[Brief description of what was needed and why]

**Solution:**
[How this PR solves the problem]

**Related Issues:**
- Implements beads issue #kol-finder-a3f2dd
- Part of: TikTok video scraping feature

**Patterns Used:**
- [x] .claude/skills/scraping/SKILL.md
- [x] .claude/skills/anti-detection/SKILL.md
- [x] .claude/skills/data-export/SKILL.md
- [x] .claude/code_style.md
- [x] .claude/project_context.md
- [x] docs/specs.md

## Implementation Details

### Changes Made
- Added TikTok tab detection (Users vs Top vs Videos)
- Implemented video card extraction with engagement metrics
- Added hashtag parsing from video captions
- Created video CSV export format
- Implemented rate limiting for video scraping

### Files Modified
```
- content.js (added video extraction logic, tab detection)
- popup.js (added video export button, video counter)
- popup.html (added video stats display)
- manifest.json (no changes needed)
```

## Anti-Detection Compliance

**Does this PR involve scraping? YES**
- [x] Random delays with jitter (no fixed timeouts)
- [x] Smooth scrolling with easing (no instant scrolls)
- [x] Variable scroll patterns (occasional reverse scrolls, idle periods)
- [x] Rate limiting enforced (50 videos/session, 100/hour)
- [x] Cooldown periods implemented (30 minutes)
- [x] Visibility detection (pause when tab hidden)
- [x] Defensive selectors with fallbacks
- [x] User-friendly error messages (no technical jargon)

## Testing

### Manual Testing Performed

**Test Environment:**
- Chrome Version: 131.0.6778.85
- Platform: TikTok
- Test URL: https://www.tiktok.com/search?q=studytips

**Test Results:**
- [x] Extension loads without errors
- [x] Feature works as expected
- [x] No console errors (F12 → Console tab)
- [x] CSV export works correctly
- [x] Data accuracy verified (manually checked 10 videos)
- [x] No account warnings/blocks during testing

### Manual Test Checklist

**Setup:**
- [x] Load extension: chrome://extensions → Load unpacked
- [x] Navigate to: https://www.tiktok.com/search?q=studytips
- [x] Click "Top" or "Videos" tab
- [x] Login to TikTok

**Test Cases:**
- [x] Click "Start Scraping" in popup
  - Expected: Automatic smooth scrolling begins
  - Verified: ✅ Smooth easing observed
- [x] Check popup shows video count incrementing
  - Expected: "Videos: 15" updates in real-time
  - Verified: ✅ Counter updates every 2-4 seconds
- [x] Stop after 10-20 videos
  - Expected: Scraping stops, final count displayed
  - Verified: ✅ Stopped at 18 videos
- [x] Click "Export Videos CSV"
  - Expected: CSV file downloads
  - Verified: ✅ kol-finder-videos-2026-02-09.csv downloaded
- [x] Open CSV in Excel/Sheets
  - Expected: Columns present: username, video_url, likes, comments, views, hashtags
  - Verified: ✅ All columns present, data looks correct

**Edge Cases:**
- [x] Tested with slow network (DevTools → Slow 3G)
  - Verified: ✅ Still works, just slower
- [x] Tested tab switching
  - Verified: ✅ Pauses when tab hidden, resumes when visible
- [x] Tested stop/start functionality
  - Verified: ✅ Can stop and restart scraping

## Macroscope Review Notes

This PR follows established patterns from:
- .claude/skills/scraping/SKILL.md - Video extraction, defensive selectors
- .claude/skills/anti-detection/SKILL.md - Rate limiting, smooth scrolling
- .claude/skills/data-export/SKILL.md - CSV formatting

Macroscope should verify:
- No fixed delays (must use randomDelay)
- No instant scrolling (must use smoothScroll)
- Fallback selectors present
- Rate limiting enforced
- User-friendly error messages
- CSV escaping implemented
```

---

## Quick Reference (for your use)

**Beads commands:**
- `bd create "Title" --type task --priority 2` - Create issue
- `bd update <id> --status in_progress` - Start work
- `bd update <id> --status done` - Complete issue
- `bd list` - List all issues
- `bd show <id>` - View issue details
- `bd sync` - Sync with git

**Git workflow:**
- `git checkout -b feat/[name]` - Create feature branch
- `git add .` - Stage changes
- `git commit -m "type(scope): description"` - Conventional commit
- `git push -u origin feat/[name]` - Push feature branch

**.claude/ skills to read:**
- `.claude/skills/scraping/SKILL.md` - DOM extraction, scrolling
- `.claude/skills/anti-detection/SKILL.md` - Human-like behavior
- `.claude/skills/data-export/SKILL.md` - CSV formatting
- `.claude/code_style.md` - Code conventions
- `.claude/project_context.md` - Architecture overview
- `.claude/custom_instructions.md` - Core principles
- `.claude/WORKFLOW.md` - Detailed workflow steps

**Testing:**
- Chrome DevTools console (F12) for errors
- Network tab for request inspection
- Load unpacked extension for testing

**Macroscope:**
- `macroscope.yml` - Code review rules
- Automatically checks anti-detection compliance
- Validates .claude/ skills adherence
- Enforces commit message format

---

## Landing the Plane (Session Completion)

**When ending a work session**, you MUST complete ALL steps below. Work is NOT complete until `git push` succeeds.

**MANDATORY WORKFLOW:**

1. **File issues for remaining work** - Create beads issues for anything that needs follow-up
2. **Update issue status** - Close finished work, update in-progress items
   ```bash
   bd update kol-finder-a3f2dd --status done
   bd sync
   ```
3. **PUSH TO REMOTE** - This is MANDATORY:
   ```bash
   git pull --rebase  # If remote exists
   bd sync
   git push
   git status  # MUST show "up to date with origin"
   ```
4. **Clean up** - Clear stashes, verify working tree clean
5. **Verify** - All changes committed AND pushed
6. **Hand off** - Provide context for next session

**CRITICAL RULES:**
- Work is NOT complete until `git push` succeeds
- NEVER stop before pushing - that leaves work stranded locally
- NEVER say "ready to push when you are" - YOU must push
- If push fails, resolve and retry until it succeeds
- Update beads issue status before ending session

---

## Chrome Extension Specifics

### No Build Process
```bash
# ❌ DON'T run these (not needed)
npm install
npm run build
npm run dev

# ✅ Development workflow
# 1. Edit files directly (popup.js, content.js, etc.)
# 2. Save changes
# 3. Go to chrome://extensions
# 4. Click reload icon on extension
# 5. Test in browser
```

### Testing Workflow
```bash
# 1. Load extension
Open Chrome → chrome://extensions
Enable "Developer mode"
Click "Load unpacked"
Select project folder

# 2. Test on real platforms
Navigate to TikTok: https://www.tiktok.com/search?q=test
Navigate to Instagram: https://www.instagram.com/explore/tags/test

# 3. Check console for errors
Open DevTools (F12)
Console tab - look for errors
Network tab - verify no failed requests

# 4. Test CSV export
Click export button
Open CSV in Excel/Sheets
Verify data accuracy
```

### Anti-Detection Requirements (MANDATORY)

**EVERY scraping feature MUST include:**

1. **Random delays** between actions
2. **Human-like scrolling** (smooth easing, varied distances)
3. **Rate limiting** (session and hourly limits)
4. **Visibility detection** (pause when tab hidden)
5. **Pattern variation** (occasional reverse scrolls, idle periods)

**Macroscope will automatically check for:**
- No fixed delays (must use `randomDelay`)
- No instant scrolling (must use `smoothScroll`)
- Fallback selectors present
- Rate limiting enforced
- User-friendly error messages

---

## Success Criteria

Before marking work as complete:

1. **Code quality:**
   - [ ] Follows .claude/code_style.md conventions
   - [ ] Includes defensive selectors with fallbacks
   - [ ] Has human-like delays and randomness
   - [ ] User-friendly error messages
   - [ ] Passes Macroscope checks

2. **Testing:**
   - [ ] Manual test checklist provided
   - [ ] Tested on real TikTok/Instagram pages
   - [ ] Console shows no errors
   - [ ] CSV export works correctly

3. **Workflow:**
   - [ ] Beads issue created
   - [ ] Feature branch created
   - [ ] Conventional commit messages
   - [ ] Beads issue referenced in commits
   - [ ] .claude/ skills referenced
   - [ ] Pushed to remote
   - [ ] Beads issue closed

4. **Documentation:**
   - [ ] Testing instructions clear
   - [ ] Expected behavior documented
   - [ ] Edge cases noted
   - [ ] Macroscope review notes provided

---

## Next Session Handoff Template

```markdown
## Session Summary

**Completed:**
- [Feature/fix implemented]
- [Files changed]
- [Testing done]

**Beads Issue:** #kol-finder-a3f2dd (status: done)
**Branch:** feat/[name]
**Status:** Pushed to remote, ready for PR and Macroscope review

**Next Steps:**
1. Open PR on GitHub (use generated description)
2. Macroscope will automatically review
3. Manual testing (see checklist in PR)
4. If tests pass: merge to main
5. If tests fail: [specific issues to address]

**TODO for next session:**
- [ ] [Incomplete feature - create beads issue]
- [ ] [Known issue to fix - create beads issue]
- [ ] [Enhancement idea - create beads issue]

**Notes:**
- [Any important context]
- [Platform quirks discovered]
- [Selector changes needed]
- [Macroscope warnings to address]
```
