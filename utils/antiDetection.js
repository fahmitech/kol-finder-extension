class VisibilityManager {
  constructor() {
    this.isVisible = document.visibilityState === "visible";
    this.hasFocus = document.hasFocus();

    document.addEventListener("visibilitychange", () => {
      this.isVisible = document.visibilityState === "visible";
    });

    window.addEventListener("focus", () => {
      this.hasFocus = true;
    });

    window.addEventListener("blur", () => {
      this.hasFocus = false;
    });
  }

  shouldPause() {
    return !this.isVisible;
  }

  async waitUntilVisible() {
    while (this.shouldPause()) {
      console.log("Tab hidden, pausing...");
      await sleep(1000);
    }
  }
}

class RateLimiter {
  constructor(platform) {
    this.platform = platform;
    this.limits = {
      tiktok: { maxPerSession: 100, maxPerHour: 150, cooldown: 1800000 },
      instagram: { maxPerSession: 50, maxPerHour: 100, cooldown: 1800000 },
    };
  }

  async checkCooldown() {
    const config =
      this.limits[this.platform] || this.limits.tiktok || { cooldown: 1800000 };
    const { lastScrapeTime } = await chrome.storage.local.get("lastScrapeTime");

    if (!lastScrapeTime) {
      return true;
    }

    const elapsed = Date.now() - lastScrapeTime;
    if (elapsed < config.cooldown) {
      const remaining = Math.ceil((config.cooldown - elapsed) / 60000);
      throw new Error(
        `Please wait ${remaining} minutes since last scrape to avoid detection`
      );
    }

    return true;
  }

  async recordScrape() {
    await chrome.storage.local.set({ lastScrapeTime: Date.now() });
  }
}

class DetectionMonitor {
  constructor() {
    this.successRate = [];
    this.lastResults = [];
  }

  recordExtraction(success, profilesFound) {
    this.successRate.push(!!success);
    this.lastResults.push(Number.isFinite(profilesFound) ? profilesFound : 0);

    if (this.successRate.length > 10) {
      this.successRate = this.successRate.slice(-10);
    }
    if (this.lastResults.length > 10) {
      this.lastResults = this.lastResults.slice(-10);
    }
  }

  checkHealth() {
    if (this.successRate.length < 3) {
      return { healthy: true };
    }

    const total = this.successRate.length;
    const successes = this.successRate.filter(Boolean).length;
    const successPercent = (successes / total) * 100;

    if (successPercent < 60) {
      return {
        healthy: false,
        message: "Low extraction success rate detected. Scraping may be blocked.",
        recommendation: "Stop scraping and try again later.",
      };
    }

    const recent = this.lastResults.slice(-3);
    if (recent.length === 3 && recent.every((n) => n === 0)) {
      return {
        healthy: false,
        message: "No profiles found recently. Results may be exhausted or blocked.",
        recommendation: "Wait 30 minutes before trying again.",
      };
    }

    return { healthy: true };
  }
}
