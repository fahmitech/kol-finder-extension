# Integration Guide: .claude + .beads + Macroscope Workflow

## Overview

This project uses the **complete Power Trio workflow** for AI-assisted development:

```
.claude/      →  Patterns and constraints (how to build)
.beads/       →  Issue tracking (what to build)
Macroscope    →  Code review (quality gate)
Git           →  Version control with feature branches
```

**This is a Chrome extension** with NO build process, NO automated tests (V1), and NO backend - but we STILL use the full workflow for quality and tracking.

---

## Why Use Full Workflow for a Chrome Extension?

### Issue Tracking (.beads)
**Benefits:**
- ✅ Track all work systematically (even small tasks)
- ✅ Link commits to issues automatically
- ✅ Historical record of what was built and why
- ✅ Easy to see what's pending/in-progress/done
- ✅ Sync with git for traceability

**Why it's worth it:**
Even though this is a smaller project, beads provides zero-overhead issue tracking that integrates seamlessly with git.

### Code Review (Macroscope)
**Benefits:**
- ✅ Automated anti-detection compliance checks
- ✅ Enforces defensive selector patterns
- ✅ Validates .claude/ skills adherence
- ✅ Catches common mistakes automatically
- ✅ Ensures commit message quality

**Why it's worth it:**
Anti-detection is CRITICAL for web scraping. Macroscope catches mistakes that could lead to account bans.

### Patterns (.claude/)
**Benefits:**
- ✅ Consistent code style across features
- ✅ AI agents know exactly how to implement
- ✅ Defensive coding patterns documented
- ✅ Anti-detection requirements clear
- ✅ Single source of truth

---

## Complete Workflow in Action

### User Request → Beads Issue
```
User: "Add TikTok video scraping support"

AI Agent:
$ bd create "Add TikTok video scraping support" --type task --priority 2
✓ Created issue kol-finder-a3f2dd
```

### Beads Issue → Feature Branch
```bash
$ bd update kol-finder-a3f2dd --status in_progress
$ git checkout -b feat/tiktok-video-scraping
```

### Feature Branch → Implementation
```bash
# Read patterns
- .claude/skills/scraping/SKILL.md
- .claude/skills/anti-detection/SKILL.md
- .claude/code_style.md

# Implement with defensive selectors, anti-detection, etc.
```

### Implementation → Commit
```bash
$ git add content.js popup.js
$ git commit -m "feat(scraping): add TikTok video scraping

Implements beads issue #kol-finder-a3f2dd
Follows .claude/skills/scraping/SKILL.md"
```

### Commit → Push → PR
```bash
$ git push -u origin feat/tiktok-video-scraping
# Open PR with .github/PULL_REQUEST_TEMPLATE.md
```

### PR → Macroscope Review
```yaml
# macroscope.yml automatically checks:
✓ No fixed delays (must use randomDelay)
✓ No instant scrolling (must use smoothScroll)
✓ Fallback selectors present
✓ Rate limiting enforced
✓ User-friendly error messages
✓ Beads issue referenced in commit
✓ .claude/ skills referenced
```

### Macroscope → Manual Test → Merge
```bash
# After Macroscope passes and user tests manually
$ bd update kol-finder-a3f2dd --status done
$ git checkout main
$ git merge feat/tiktok-video-scraping
$ git push
$ bd sync
```

---

## File Structure

```
kol-finder/
├── AGENTS.md                          # AI agent instructions
├── README.md                          # User guide
├── docs/specs.md                      # Product specs
│
├── .claude/                           # Patterns
│   ├── README.md                      
│   ├── WORKFLOW.md                    # Complete workflow
│   ├── INTEGRATION_GUIDE.md           # This file
│   ├── project_context.md             
│   ├── code_style.md                  
│   ├── custom_instructions.md         
│   └── skills/
│       ├── scraping/SKILL.md
│       ├── anti-detection/SKILL.md
│       └── data-export/SKILL.md
│
├── .beads/                            # Issue tracking
│   └── beads.db                       # SQLite database
│
├── macroscope.yml                     # Code review rules
│
├── .github/
│   └── PULL_REQUEST_TEMPLATE.md       
│
├── manifest.json                      # Chrome extension manifest
├── popup.html / popup.js              # Extension UI
├── content.js                         # Scraping logic
└── background.js                      # Service worker
```

---

## Workflow Adaptations for Chrome Extension

### What's Different?

1. **No Build Process**
   - Vanilla JS (no transpilation)
   - No npm packages
   - Direct file editing

2. **Manual Testing Only**
   - DOM changes too frequently
   - Anti-detection needs human observation
   - CSV verification requires manual inspection

3. **Simple Deployment**
   - Load unpacked extension
   - Test in real browser
   - No CI/CD pipeline (V1)

### What's the Same?

1. **Feature Branches**
   - Always use feature branches
   - Never commit to main
   - PR before merge

2. **Issue Tracking**
   - Track all work in .beads
   - Link commits to issues
   - Close issues when done

3. **Code Review**
   - Macroscope checks automatically
   - Manual review by team
   - Anti-detection compliance enforced

4. **Pattern Following**
   - Read .claude/ skills before implementing
   - Follow defensive coding patterns
   - Reference skills in commits

---

## Beads Commands for Chrome Extension

### Creating Issues

```bash
# New scraping feature
bd create "Add Instagram hashtag scraping" --type task --priority 2

# Selector broke (platform updated)
bd create "Fix TikTok username selector" --type bug --priority 1

# Improve existing feature
bd create "Add video duration parsing" --type enhancement --priority 3

# Documentation
bd create "Update README with rate limits" --type docs --priority 3
```

### Managing Issues

```bash
# List all issues
bd list

# Show specific issue
bd show kol-finder-a3f2dd

# Start working
bd update kol-finder-a3f2dd --status in_progress

# Complete work
bd update kol-finder-a3f2dd --status done

# Sync with git
bd sync
```

### Issue Workflow

```
pending → in_progress → done
  ↓           ↓           ↓
created   feature    merged
          branch     to main
```

---

## Macroscope Checks for Chrome Extension

### Anti-Detection Checks (CRITICAL)

| Check | Severity | What It Does |
|-------|----------|--------------|
| No fixed delays | error | Ensures randomDelay() is used |
| No instant scrolling | warning | Ensures smoothScroll() is used |
| Rate limiting present | info | Confirms RateLimiter class |
| Fallback selectors | info | Confirms defensive patterns |

### Code Quality Checks

| Check | Severity | What It Does |
|-------|----------|--------------|
| User-friendly errors | error | No technical jargon to users |
| Try-catch for async | warning | Error handling present |
| CSV escaping | info | CSV export implemented correctly |
| Prefer const over let | info | Modern JS conventions |

### Skills Adherence Checks

| Check | What It Validates |
|-------|-------------------|
| Scraping skill | detectPlatform, querySelector with fallbacks |
| Anti-detection skill | randomDelay, smoothScroll, RateLimiter |
| Data export skill | escapeCSV, exportToCSV |

### Commit Message Validation

```
✓ Format: type(scope): description
✓ References beads issue
✓ References .claude/ skills
✓ Min 50 chars description
✓ Has detailed body
```

---

## Chrome Extension Testing Flow

### 1. Load Extension
```bash
chrome://extensions
→ Developer mode ON
→ Load unpacked
→ Select kol-finder/
```

### 2. Test on Real Platform
```bash
# TikTok
https://www.tiktok.com/search?q=test

# Instagram
https://www.instagram.com/explore/tags/test
```

### 3. Monitor Behavior
```bash
# Open DevTools (F12)
→ Console tab (check errors)
→ Network tab (check requests)
→ Observe scrolling (smooth? random?)
```

### 4. Verify CSV Export
```bash
→ Click "Export Profiles CSV"
→ Open in Excel/Sheets
→ Check data accuracy (compare 5-10 manually)
→ Verify no duplicates/missing data
```

---

## When Macroscope Fails

### Example: Fixed Delay Detected

**Macroscope Output:**
```
❌ ERROR: No fixed delays allowed
   File: content.js:45
   Pattern: sleep(1000)
   Message: Fixed delays detected. Use randomDelay(min, max) instead.
```

**Fix:**
```javascript
// ❌ Before
await sleep(1000);

// ✅ After
await sleep(randomDelay(2000, 4000));
```

### Example: Missing Fallback Selectors

**Macroscope Output:**
```
⚠️  WARNING: Direct querySelector usage
   File: content.js:120
   Message: Consider defensive selector pattern with fallbacks.
```

**Fix:**
```javascript
// ❌ Before
const username = element.querySelector('[data-e2e="username"]');

// ✅ After
const username = querySelector(element, {
  primary: '[data-e2e="username"]',
  fallbacks: ['.username', '[class*="username"]']
});
```

---

## Benefits of Full Workflow

### For AI Agents
- ✅ Clear process to follow
- ✅ Automatic issue tracking
- ✅ Immediate feedback from Macroscope
- ✅ Pattern compliance enforced

### For Developers
- ✅ Historical record of all work
- ✅ Easy to find what changed and why
- ✅ Consistent code quality
- ✅ Fewer account bans (anti-detection checks)

### For the Project
- ✅ Maintainable codebase
- ✅ Easy onboarding (patterns documented)
- ✅ Quality gates prevent mistakes
- ✅ Traceability (commits → issues)

---

## Key Takeaways

1. **This project DOES use .beads + Macroscope**
   - Even though it's a Chrome extension
   - Even though there's no build process
   - Even though testing is manual

2. **Workflow is adapted, not skipped**
   - Same issue tracking
   - Same code review
   - Same pattern following
   - Different testing approach

3. **Quality matters more than convenience**
   - Macroscope catches anti-detection violations
   - Beads provides traceability
   - .claude/ ensures consistency

4. **The workflow scales**
   - Start with full workflow from day 1
   - No "we'll add it later" debt
   - Already set up for team growth

---

## Quick Command Reference

```bash
# Start new work
bd create "Task description" --type task --priority 2
bd update <issue-id> --status in_progress
git checkout -b feat/description

# Read patterns
cat .claude/skills/scraping/SKILL.md
cat .claude/skills/anti-detection/SKILL.md

# Commit
git add .
git commit -m "feat(scope): description

Implements beads issue #<issue-id>
Follows .claude/skills/<skill>/SKILL.md"

# Push
git push -u origin feat/description

# After PR and testing
bd update <issue-id> --status done
git checkout main && git merge feat/description
git push && bd sync
```

---

## Summary

This Chrome extension uses the **complete .claude + .beads + Macroscope workflow** because:

- ✅ Issue tracking is valuable even for small projects
- ✅ Automated code review catches critical anti-detection mistakes
- ✅ Pattern following ensures consistency
- ✅ Workflow scales as project/team grows
- ✅ Quality gates prevent account bans

**The workflow is NOT overkill** - it's appropriate for the anti-detection requirements and future scalability.
