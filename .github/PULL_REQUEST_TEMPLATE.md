# Pull Request

## Type of Change
<!-- Mark the relevant option with an 'x' -->
- [ ] `feat`: New feature
- [ ] `fix`: Bug fix
- [ ] `perf`: Performance improvement
- [ ] `refactor`: Code refactoring (no behavior change)
- [ ] `docs`: Documentation update
- [ ] `style`: Code formatting/style changes

## Scope
<!-- Mark all that apply -->
- [ ] `scraping`: DOM extraction, scroll logic
- [ ] `popup`: Extension popup UI/logic
- [ ] `export`: CSV/data export functionality
- [ ] `anti-detection`: Human-like behavior, rate limiting
- [ ] `storage`: Chrome storage operations
- [ ] Other: _____________

## Context
<!-- Brief description of what was built and why -->

**Problem:**
<!-- What problem does this solve? What was the original issue? -->

**Solution:**
<!-- How does this PR solve the problem? -->

## Implementation Details

### Changes Made
<!-- List key changes made in this PR -->
- 
- 
- 

### Patterns Used
<!-- Mark which .claude/ skills were followed -->
- [ ] `.claude/skills/scraping/SKILL.md` - DOM extraction patterns
- [ ] `.claude/skills/anti-detection/SKILL.md` - Human-like behavior
- [ ] `.claude/skills/data-export/SKILL.md` - CSV formatting
- [ ] `.claude/code_style.md` - Code conventions
- [ ] `.claude/project_context.md` - Architecture guidelines
- [ ] `docs/specs.md` - Product specifications

### Files Modified
<!-- List key files changed -->
```
- popup.js (added X, modified Y)
- content.js (added Z)
- manifest.json (added permissions)
```

## Anti-Detection Compliance

**Does this PR involve scraping? If YES, confirm all checkboxes:**
- [ ] Random delays with jitter (no fixed timeouts)
- [ ] Smooth scrolling with easing (no instant scrolls)
- [ ] Variable scroll patterns (occasional reverse scrolls, idle periods)
- [ ] Rate limiting enforced (session and hourly limits)
- [ ] Cooldown periods implemented
- [ ] Visibility detection (pause when tab hidden)
- [ ] Defensive selectors with fallbacks
- [ ] User-friendly error messages (no technical jargon)

## Testing

### Manual Testing Performed
<!-- Describe how you tested this feature -->

**Test Environment:**
- Chrome Version: `___`
- Platform: TikTok / Instagram / Both
- Test URL: `___`

**Test Results:**
- [ ] Extension loads without errors
- [ ] Feature works as expected
- [ ] No console errors (F12 → Console tab)
- [ ] CSV export works (if applicable)
- [ ] Data accuracy verified (manually checked 5-10 samples)
- [ ] No account warnings/blocks during testing

### Manual Test Checklist
<!-- Copy test checklist from AGENTS.md if provided by AI agent -->

**Setup:**
- [ ] Load extension: `chrome://extensions` → Load unpacked
- [ ] Navigate to: [specific URL]
- [ ] Login to platform (if required)

**Test Cases:**
- [ ] [Specific action 1]
  - Expected: [behavior]
  - Verified: ✅ / ❌
- [ ] [Specific action 2]
  - Expected: [behavior]
  - Verified: ✅ / ❌

**Edge Cases:**
- [ ] Tested with slow network (DevTools → Network → Slow 3G)
- [ ] Tested tab switching during operation
- [ ] Tested stop/start functionality

## Screenshots/Videos
<!-- Add screenshots or screen recordings showing the feature in action -->
<!-- Especially useful for UI changes or new scraping features -->

## Performance Impact
<!-- Answer if applicable -->
- Memory usage: Before `___MB` → After `___MB` (during scraping)
- Load time impact: `___ms` (if UI changes)
- CSV export time: `___s` for `___` profiles (if export changes)

## Known Issues / Limitations
<!-- List any known issues or limitations with this implementation -->
- 
- 

## Breaking Changes
<!-- Does this PR break existing functionality? -->
- [ ] Yes (explain below)
- [x] No

<!-- If yes, explain what breaks and how users should adapt -->

## Follow-up Tasks
<!-- Any remaining work or future improvements -->
- [ ] [Future enhancement]
- [ ] [Known issue to fix later]
- [ ] [Documentation to update]

## Pre-Merge Checklist
<!-- Reviewer should verify these before merging -->
- [ ] Code follows `.claude/code_style.md` conventions
- [ ] Defensive selectors used (with fallbacks)
- [ ] Anti-detection requirements met (if scraping)
- [ ] Manual testing completed successfully
- [ ] No console errors during testing
- [ ] CSV export verified (if applicable)
- [ ] User-friendly error messages
- [ ] Code comments explain WHY not WHAT
- [ ] No hardcoded values without rationale
- [ ] Git commit messages follow conventional format

## Reviewer Notes
<!-- Notes for the reviewer -->

**Focus Areas:**
<!-- What should reviewers pay special attention to? -->
- 
- 

**Questions:**
<!-- Any questions or concerns for the reviewer? -->
- 
- 

---

**Related Issues:** Closes #___  
**Related PRs:** Related to #___
