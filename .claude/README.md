# .claude/ Directory - Project Knowledge Base

This directory contains all the patterns, conventions, and instructions for AI-assisted development of the KOL Finder Chrome extension.

## Directory Structure

```
.claude/
├── README.md (this file)           # Directory overview
├── project_context.md              # Architecture, tech stack, data models
├── code_style.md                   # Code conventions and patterns
├── custom_instructions.md          # Core principles and constraints
├── WORKFLOW.md                     # Complete development workflow
└── skills/
    ├── scraping/SKILL.md           # DOM extraction patterns
    ├── anti-detection/SKILL.md     # Human-like behavior patterns
    └── data-export/SKILL.md        # CSV export patterns
```

## Quick Start for AI Agents

When the user requests a feature or fix:

1. **Read** `AGENTS.md` (root directory) - Workflow overview
2. **Read** relevant `.claude/skills/` - Implementation patterns
3. **Follow** `WORKFLOW.md` - Step-by-step process
4. **Reference** `code_style.md` - Code conventions
5. **Use** `.github/PULL_REQUEST_TEMPLATE.md` - PR description

## File Purposes

### Core Documentation

| File | Purpose | When to Read |
|------|---------|--------------|
| `project_context.md` | Architecture, tech stack, data models, file structure | Every new feature - understand system design |
| `code_style.md` | JavaScript conventions, naming, patterns, Chrome API usage | Every implementation - follow code standards |
| `custom_instructions.md` | Core principles, anti-patterns, tech constraints | Every implementation - understand project philosophy |
| `WORKFLOW.md` | Complete development process from request to merge | Start of every task - understand full workflow |

### Skills (Implementation Patterns)

| Skill | Purpose | When to Read |
|-------|---------|--------------|
| `scraping/SKILL.md` | Platform detection, DOM extraction, selectors, scroll automation | Any scraping feature |
| `anti-detection/SKILL.md` | Random delays, human-like behavior, rate limiting | Any scraping feature (MANDATORY) |
| `data-export/SKILL.md` | CSV formatting, multiple export formats | Any export feature |

## Common Use Cases

### Use Case 1: New Scraping Feature
**Example:** "Add Instagram profile scraping"

**Read order:**
1. `WORKFLOW.md` - Understand process
2. `skills/scraping/SKILL.md` - Platform detection, extraction patterns
3. `skills/anti-detection/SKILL.md` - Rate limits, delays
4. `code_style.md` - JavaScript conventions
5. `project_context.md` - Data models

### Use Case 2: Fix Selector Issues
**Example:** "TikTok usernames not extracting"

**Read order:**
1. `skills/scraping/SKILL.md` - Defensive selector patterns
2. `code_style.md` - Fallback selector conventions

### Use Case 3: Add CSV Export Format
**Example:** "Export with hashtag analysis"

**Read order:**
1. `skills/data-export/SKILL.md` - CSV formatting patterns
2. `code_style.md` - Data processing conventions

### Use Case 4: Performance Optimization
**Example:** "Reduce memory usage during scraping"

**Read order:**
1. `project_context.md` - Performance targets
2. `code_style.md` - Performance tips
3. `skills/scraping/SKILL.md` - Batch extraction patterns

## Integration with AGENTS.md

**AGENTS.md** (root directory) is the entry point. It references this directory for detailed patterns:

```
AGENTS.md (Root)
    ↓
.claude/WORKFLOW.md (Process)
    ↓
.claude/skills/*.md (Patterns)
    ↓
.claude/code_style.md (Standards)
```

## Key Principles (Quick Reference)

### Tech Stack
- **Vanilla JavaScript** (ES6+) - NO frameworks
- **Chrome Extension API** (Manifest V3)
- **NO build process** - Direct development
- **NO npm packages** - Zero dependencies

### Anti-Detection (MANDATORY)
- Random delays with jitter
- Smooth scrolling with easing
- Rate limiting (session + hourly)
- Visibility detection
- Pattern variation

### Code Quality
- Defensive selectors (fallback chains)
- User-friendly errors (no jargon)
- Async/await (no callbacks)
- Comments explain WHY not WHAT

### Testing
- Manual testing only (V1)
- Test on real platforms
- Browser DevTools console
- CSV verification in Excel/Sheets

## Git Workflow

```bash
# 1. Feature branch
git checkout -b feat/feature-name

# 2. Implement (read .claude/ patterns)

# 3. Commit
git commit -m "feat(scope): description"

# 4. Push
git push -u origin feat/feature-name

# 5. PR (use .github/PULL_REQUEST_TEMPLATE.md)

# 6. Manual test

# 7. Merge
```

## Success Criteria

Before marking work complete:

**Code Quality:**
- [ ] Follows `.claude/code_style.md`
- [ ] Defensive selectors with fallbacks
- [ ] Anti-detection measures (if scraping)
- [ ] User-friendly errors

**Testing:**
- [ ] Manual test checklist provided
- [ ] Tested on real platforms
- [ ] No console errors
- [ ] CSV verified

**Git:**
- [ ] Feature branch created
- [ ] Conventional commits
- [ ] Pushed to remote
- [ ] PR description complete

## Common Patterns (Quick Copy-Paste)

### Platform Detection
```javascript
function detectPlatform() {
  const url = window.location.href;
  if (url.includes('tiktok.com')) return 'tiktok';
  if (url.includes('instagram.com')) return 'instagram';
  return null;
}
```

### Random Delay
```javascript
function randomDelay(min, max) {
  const base = Math.random() * (max - min) + min;
  const jitter = (Math.random() - 0.5) * 0.2 * base;
  return base + jitter;
}
await sleep(randomDelay(2000, 4000));
```

### Defensive Selector
```javascript
function querySelector(element, config) {
  let found = element.querySelector(config.primary);
  if (found) return found;
  
  for (const selector of config.fallbacks) {
    found = element.querySelector(selector);
    if (found) {
      console.warn(`Using fallback: ${selector}`);
      return found;
    }
  }
  return null;
}
```

### Smooth Scroll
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

## External References

- **Chrome Extension Docs:** https://developer.chrome.com/docs/extensions/
- **Manifest V3:** https://developer.chrome.com/docs/extensions/mv3/
- **Chrome Storage API:** https://developer.chrome.com/docs/extensions/reference/storage/
- **Product Specs:** `/docs/specs.md`
- **User Guide:** `/README.md`

## Updating This Directory

When patterns evolve:

1. **Update relevant skill** in `skills/`
2. **Update code examples** in `code_style.md`
3. **Update workflow** in `WORKFLOW.md` if process changes
4. **Keep PR template** in sync with new requirements

## Questions This Directory Answers

| Question | File to Check |
|----------|---------------|
| What tech stack do we use? | `custom_instructions.md` |
| How do I structure code? | `code_style.md` |
| How do I extract TikTok profiles? | `skills/scraping/SKILL.md` |
| What anti-detection measures are required? | `skills/anti-detection/SKILL.md` |
| How do I format CSV exports? | `skills/data-export/SKILL.md` |
| What's the data model for profiles? | `project_context.md` |
| What's the complete workflow? | `WORKFLOW.md` |
| How do I write commit messages? | `WORKFLOW.md` or `code_style.md` |
| What should I test manually? | `WORKFLOW.md` |

## For Human Developers

This directory is optimized for AI agents but also useful for human developers:

- **Onboarding:** Read `project_context.md` → `code_style.md`
- **Contributing:** Follow `WORKFLOW.md`
- **Debugging:** Check `skills/scraping/SKILL.md` for selector patterns
- **Performance:** Reference `project_context.md` for targets

## Maintenance

This directory should be updated when:
- New patterns emerge
- Selectors change (update `skills/scraping/SKILL.md`)
- Workflow improves (update `WORKFLOW.md`)
- New skills needed (add to `skills/`)

Keep it DRY - don't duplicate information across files.
