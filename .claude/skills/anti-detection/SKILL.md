# KOL Anti-Detection Skill

Use this skill when implementing human-like behavior and anti-detection mechanisms.

## Scope

This skill covers:
- Random delays and timing variation
- Human-like scrolling patterns
- Mouse movement simulation
- Rate limiting (session and hourly)
- Cooldown periods
- Visibility detection (pause when hidden)
- Pattern variation
- Detection monitoring

## Core Principles

1. **Mimic Human Behavior**: Random, imperfect, variable
2. **Respect Limits**: Never scrape too fast or too much
3. **Be Detectable**: Accept that some detection is normal
4. **Fail Gracefully**: Degrade safely when limits hit
5. **Monitor Health**: Track success rates and adjust

## Random Delays

### Basic Random Delay

```javascript
/**
 * Generate random delay with jitter.
 * @param {number} min - Minimum delay (ms)
 * @param {number} max - Maximum delay (ms)
 * @returns {number} Random delay with jitter
 */
function randomDelay(min, max) {
  // Base random value
  const base = Math.random() * (max - min) + min;
  
  // Add jitter (±20% variation)
  const jitterAmount = base * 0.2;
  const jitter = (Math.random() - 0.5) * 2 * jitterAmount;
  
  return Math.max(0, base + jitter);
}

/**
 * Sleep for specified milliseconds.
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Usage
await sleep(randomDelay(2000, 4000)); // 2-4 seconds with jitter
```

### Platform-Specific Delays

```javascript
const DELAYS = {
  tiktok: {
    scroll: { min: 2000, max: 4000 },      // Between scrolls
    extraction: { min: 100, max: 300 },    // Before extracting data
    idle: { min: 3000, max: 6000 }         // Random pauses
  },
  instagram: {
    scroll: { min: 3000, max: 5000 },      // Instagram is more strict
    extraction: { min: 200, max: 500 },
    idle: { min: 4000, max: 8000 }
  }
};

/**
 * Get platform-specific delay.
 * @param {string} platform - 'tiktok' or 'instagram'
 * @param {string} action - 'scroll', 'extraction', or 'idle'
 * @returns {number} Random delay for action
 */
function getDelay(platform, action) {
  const config = DELAYS[platform]?.[action];
  if (!config) return randomDelay(1000, 2000);
  
  return randomDelay(config.min, config.max);
}
```

## Human-Like Scrolling

### Smooth Scroll with Easing

```javascript
/**
 * Smooth scroll with easing animation (mimics human scrolling).
 * @param {number} distance - Distance to scroll (pixels, can be negative)
 * @returns {Promise<void>}
 */
async function smoothScroll(distance) {
  const duration = 500 + Math.random() * 500; // 500-1000ms
  const startTime = Date.now();
  const startPos = window.scrollY;
  
  // Ease-in-out quad function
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

### Advanced Scrolling Patterns

```javascript
class HumanScroller {
  constructor(platform = 'tiktok') {
    this.platform = platform;
    this.scrollCount = 0;
  }
  
  /**
   * Perform human-like scroll with variation.
   * @returns {Promise<void>}
   */
  async scroll() {
    // Most scrolls go down
    if (Math.random() > 0.1) {
      // Variable distance (300-700px)
      const distance = 300 + Math.random() * 400;
      await smoothScroll(distance);
      
    } else {
      // Occasionally scroll up (10% of time)
      const distance = -(50 + Math.random() * 100);
      await smoothScroll(distance);
    }
    
    // Delay after scroll
    await sleep(getDelay(this.platform, 'scroll'));
    
    // Random idle periods (20% chance)
    if (Math.random() < 0.2) {
      await sleep(getDelay(this.platform, 'idle'));
    }
    
    // Very occasionally scroll to top (5% chance)
    if (Math.random() < 0.05) {
      await smoothScroll(-window.scrollY * 0.3);
      await sleep(randomDelay(2000, 4000));
    }
    
    this.scrollCount++;
  }
  
  /**
   * Scroll to bottom with human-like behavior.
   * @param {number} maxScrolls - Maximum scroll iterations
   * @param {Function} onScroll - Callback after each scroll
   * @returns {Promise<number>} Number of scrolls performed
   */
  async scrollToBottom(maxScrolls = 50, onScroll = null) {
    let previousHeight = document.body.scrollHeight;
    let noChangeCount = 0;
    
    while (this.scrollCount < maxScrolls) {
      await this.scroll();
      
      if (onScroll) {
        await onScroll(this.scrollCount);
      }
      
      // Check if reached bottom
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
    
    return this.scrollCount;
  }
}

// Usage
const scroller = new HumanScroller('tiktok');
await scroller.scrollToBottom(50, async (count) => {
  console.log(`Scrolled ${count} times`);
});
```

## Mouse Movement Simulation

```javascript
/**
 * Simulate mouse movement to mimic human interaction.
 * Dispatches fake mouse events at random positions.
 */
function simulateMouseMovement() {
  const x = Math.random() * window.innerWidth;
  const y = Math.random() * window.innerHeight;
  
  const event = new MouseEvent('mousemove', {
    view: window,
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y
  });
  
  document.dispatchEvent(event);
}

/**
 * Periodically simulate mouse movement during scraping.
 * @param {number} intervalMs - Interval between movements
 * @returns {number} Interval ID (to clear later)
 */
function startMouseSimulation(intervalMs = 5000) {
  return setInterval(() => {
    if (Math.random() < 0.7) { // 70% chance each interval
      simulateMouseMovement();
    }
  }, intervalMs);
}

// Usage
const mouseInterval = startMouseSimulation(5000);
// Later: clearInterval(mouseInterval);
```

## Rate Limiting

### Rate Limiter Class

```javascript
class RateLimiter {
  constructor(platform) {
    this.platform = platform;
    
    // Platform-specific limits
    this.config = {
      tiktok: {
        maxPerSession: 100,
        maxPerHour: 200,
        cooldown: 30 * 60 * 1000 // 30 minutes
      },
      instagram: {
        maxPerSession: 75,
        maxPerHour: 150,
        cooldown: 45 * 60 * 1000 // 45 minutes
      }
    };
    
    this.sessionCount = 0;
    this.hourlyTimestamps = [];
  }
  
  /**
   * Check if we can proceed with scraping.
   * @returns {Promise<Object>} { allowed, reason, details }
   */
  async canProceed() {
    const limits = this.config[this.platform];
    if (!limits) {
      return { allowed: false, reason: 'unknown_platform' };
    }
    
    // Check session limit
    if (this.sessionCount >= limits.maxPerSession) {
      return {
        allowed: false,
        reason: 'session_limit',
        details: `Maximum ${limits.maxPerSession} profiles per session reached`
      };
    }
    
    // Check hourly limit
    const now = Date.now();
    const oneHourAgo = now - 3600000;
    this.hourlyTimestamps = this.hourlyTimestamps.filter(t => t > oneHourAgo);
    
    if (this.hourlyTimestamps.length >= limits.maxPerHour) {
      const oldestTimestamp = Math.min(...this.hourlyTimestamps);
      const minutesRemaining = Math.ceil((oldestTimestamp + 3600000 - now) / 60000);
      
      return {
        allowed: false,
        reason: 'hourly_limit',
        details: `Maximum ${limits.maxPerHour} profiles per hour reached. Wait ${minutesRemaining} minutes.`
      };
    }
    
    // Check cooldown
    const storageKey = `lastScrapeTime_${this.platform}`;
    const { [storageKey]: lastScrapeTime } = await chrome.storage.local.get(storageKey);
    
    if (lastScrapeTime && (now - lastScrapeTime) < limits.cooldown) {
      const elapsed = now - lastScrapeTime;
      const remaining = limits.cooldown - elapsed;
      const minutesRemaining = Math.ceil(remaining / 60000);
      
      return {
        allowed: false,
        reason: 'cooldown',
        details: `Cooldown active. Wait ${minutesRemaining} more minutes.`
      };
    }
    
    return { allowed: true };
  }
  
  /**
   * Record a successful scrape operation.
   * @returns {Promise<void>}
   */
  async recordScrape() {
    this.sessionCount++;
    this.hourlyTimestamps.push(Date.now());
    
    const storageKey = `lastScrapeTime_${this.platform}`;
    await chrome.storage.local.set({
      [storageKey]: Date.now()
    });
  }
  
  /**
   * Reset session counter (call after cooldown).
   */
  resetSession() {
    this.sessionCount = 0;
  }
  
  /**
   * Get current stats.
   * @returns {Object} Session and hourly counts
   */
  getStats() {
    const limits = this.config[this.platform];
    return {
      sessionCount: this.sessionCount,
      sessionLimit: limits.maxPerSession,
      hourlyCount: this.hourlyTimestamps.length,
      hourlyLimit: limits.maxPerHour
    };
  }
}

// Usage
const limiter = new RateLimiter('tiktok');

const check = await limiter.canProceed();
if (!check.allowed) {
  console.error(`Rate limit: ${check.reason} - ${check.details}`);
  return;
}

// Scrape...
await limiter.recordScrape();
```

## Visibility Detection

```javascript
/**
 * Pause scraping when tab is hidden, resume when visible.
 */
class VisibilityManager {
  constructor() {
    this.isVisible = !document.hidden;
    this.pauseResolve = null;
    
    // Listen for visibility changes
    document.addEventListener('visibilitychange', () => {
      this.isVisible = !document.hidden;
      
      if (this.isVisible && this.pauseResolve) {
        this.pauseResolve();
        this.pauseResolve = null;
      }
    });
  }
  
  /**
   * Check if tab is visible.
   * @returns {boolean}
   */
  shouldPause() {
    return !this.isVisible;
  }
  
  /**
   * Wait until tab becomes visible.
   * @returns {Promise<void>}
   */
  async waitUntilVisible() {
    if (this.isVisible) return;
    
    return new Promise(resolve => {
      this.pauseResolve = resolve;
    });
  }
}

// Usage
const visibilityManager = new VisibilityManager();

async function scrape() {
  for (let i = 0; i < 100; i++) {
    // Pause if tab hidden
    if (visibilityManager.shouldPause()) {
      console.log('Tab hidden, pausing...');
      await visibilityManager.waitUntilVisible();
      console.log('Tab visible, resuming...');
    }
    
    // Continue scraping
    await scrapeProfile();
  }
}
```

## Detection Monitoring

```javascript
/**
 * Monitor scraping health to detect potential blocks.
 */
class DetectionMonitor {
  constructor() {
    this.attempts = [];
    this.window = 10; // Monitor last 10 attempts
  }
  
  /**
   * Record extraction attempt.
   * @param {boolean} success - Whether extraction succeeded
   * @param {Object} data - Extracted data (optional)
   */
  recordExtraction(success, data = null) {
    this.attempts.push({
      success,
      timestamp: Date.now(),
      hasData: data !== null,
      dataQuality: this.assessDataQuality(data)
    });
    
    // Keep only recent attempts
    if (this.attempts.length > this.window) {
      this.attempts.shift();
    }
  }
  
  /**
   * Assess data quality (detect missing fields).
   * @param {Object} data - Extracted data
   * @returns {number} Quality score 0-1
   */
  assessDataQuality(data) {
    if (!data) return 0;
    
    const fields = ['username', 'display_name', 'followers', 'url'];
    const present = fields.filter(f => data[f]).length;
    
    return present / fields.length;
  }
  
  /**
   * Check if scraping health is good.
   * @returns {Object} { healthy, warnings }
   */
  checkHealth() {
    if (this.attempts.length < 5) {
      return { healthy: true, warnings: [] };
    }
    
    const warnings = [];
    const recent = this.attempts.slice(-this.window);
    
    // Check success rate
    const successRate = recent.filter(a => a.success).length / recent.length;
    if (successRate < 0.7) {
      warnings.push({
        type: 'low_success_rate',
        message: `Success rate: ${(successRate * 100).toFixed(0)}% (below 70%)`,
        recommendation: 'Selectors may have changed. Check console for errors.'
      });
    }
    
    // Check data quality
    const avgQuality = recent.reduce((sum, a) => sum + a.dataQuality, 0) / recent.length;
    if (avgQuality < 0.8) {
      warnings.push({
        type: 'low_data_quality',
        message: `Data quality: ${(avgQuality * 100).toFixed(0)}% (below 80%)`,
        recommendation: 'Many fields missing. DOM may have changed.'
      });
    }
    
    // Check for zero followers (indicates blocking)
    const zeroFollowers = recent.filter(a => 
      a.hasData && a.dataQuality > 0 && a.dataQuality < 0.5
    ).length;
    
    if (zeroFollowers >= 5) {
      warnings.push({
        type: 'possible_block',
        message: 'Multiple profiles with missing follower counts',
        recommendation: 'You may be rate-limited. Stop scraping and wait 30-60 minutes.'
      });
    }
    
    return {
      healthy: warnings.length === 0,
      warnings
    };
  }
}

// Usage
const monitor = new DetectionMonitor();

async function extractProfile(element) {
  try {
    const profile = doExtraction(element);
    monitor.recordExtraction(true, profile);
    return profile;
  } catch (error) {
    monitor.recordExtraction(false);
    return null;
  }
}

// Check health periodically
const health = monitor.checkHealth();
if (!health.healthy) {
  health.warnings.forEach(w => {
    console.warn(`⚠️ ${w.type}: ${w.message}`);
    console.warn(`   Recommendation: ${w.recommendation}`);
  });
}
```

## Best Practices Checklist

When implementing anti-detection:

- [ ] **Random delays**: Use `randomDelay()` with jitter
- [ ] **Variable scrolling**: Random distances (300-700px)
- [ ] **Reverse scrolls**: 10% of scrolls go up
- [ ] **Idle periods**: 20% chance after scroll
- [ ] **Smooth animations**: Use `requestAnimationFrame` for scrolling
- [ ] **Mouse simulation**: Fake mouse movement every 5-10s
- [ ] **Rate limiting**: Enforce session and hourly limits
- [ ] **Cooldown periods**: 30-45 min between sessions
- [ ] **Visibility detection**: Pause when tab hidden
- [ ] **Health monitoring**: Track success rate and data quality
- [ ] **Graceful degradation**: Stop if detection suspected

## Platform-Specific Recommendations

### TikTok
```javascript
// Conservative limits (TikTok is strict)
const TIKTOK_LIMITS = {
  maxPerSession: 100,
  maxPerHour: 200,
  scrollDelay: { min: 2000, max: 4000 },
  extractionDelay: { min: 100, max: 300 },
  cooldown: 30 * 60 * 1000 // 30 minutes
};

// Never exceed 3-4 scrolls per minute
const scrollsPerMinute = 3.5;
const avgDelay = 60000 / scrollsPerMinute; // ~17s per scroll
```

### Instagram
```javascript
// Even more conservative (Instagram is stricter)
const INSTAGRAM_LIMITS = {
  maxPerSession: 75,
  maxPerHour: 150,
  scrollDelay: { min: 3000, max: 5000 },
  extractionDelay: { min: 200, max: 500 },
  cooldown: 45 * 60 * 1000 // 45 minutes
};

// Slower scrolling (2-3 per minute)
const scrollsPerMinute = 2.5;
const avgDelay = 60000 / scrollsPerMinute; // ~24s per scroll
```

## Detection Warning Signs

Monitor for these indicators:

1. **Low success rate** (<70% extraction success)
   - Selectors changed OR platform blocking

2. **Missing data** (profiles with no followers/bio)
   - Platform hiding data from your session

3. **Slow loading** (content takes long to appear)
   - Platform throttling your requests

4. **CAPTCHA appearance**
   - Immediate stop, wait 60+ minutes

5. **Redirect to login** (despite being logged in)
   - Session invalidated, clear cookies and re-login

## Emergency Stop Procedure

```javascript
class EmergencyStop {
  constructor() {
    this.triggered = false;
    this.reason = null;
  }
  
  /**
   * Trigger emergency stop.
   * @param {string} reason - Why we're stopping
   */
  trigger(reason) {
    this.triggered = true;
    this.reason = reason;
    
    console.error(`🛑 EMERGENCY STOP: ${reason}`);
    
    // Notify user
    chrome.runtime.sendMessage({
      action: 'emergencyStop',
      reason
    });
    
    // Clear any running intervals
    this.cleanup();
  }
  
  /**
   * Check if stop was triggered.
   * @returns {boolean}
   */
  shouldStop() {
    return this.triggered;
  }
  
  /**
   * Clean up resources.
   */
  cleanup() {
    // Stop mouse simulation
    if (window.mouseSimulationInterval) {
      clearInterval(window.mouseSimulationInterval);
    }
    
    // Scroll to top (look less suspicious)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Usage
const emergency = new EmergencyStop();

// In scraping loop
const health = monitor.checkHealth();
if (!health.healthy) {
  const blockWarning = health.warnings.find(w => w.type === 'possible_block');
  if (blockWarning) {
    emergency.trigger('Possible rate limit detected');
    return;
  }
}

if (emergency.shouldStop()) {
  break; // Exit loop
}
```

## Testing Anti-Detection

Manual verification:

1. **Run at different times of day** - Check if detection varies
2. **Test with different accounts** - Older accounts may have higher trust
3. **Monitor for 1 week** - Look for patterns in blocks/limits
4. **Vary behavior daily** - Don't scrape same time every day
5. **Compare to manual use** - Delays should feel natural

Success criteria:
- No account bans for 2+ weeks of daily use (50-100 profiles/day)
- Success rate >80% consistently
- No CAPTCHAs triggered
- Data quality remains high (>90% complete profiles)
