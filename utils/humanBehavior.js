function randomDelay(min, max, jitter = 0.25) {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) ? max : safeMin;
  const low = Math.min(safeMin, safeMax);
  const high = Math.max(safeMin, safeMax);

  const base = Math.random() * (high - low) + low;
  const jitterMultiplier = 1 + (Math.random() * 2 - 1) * jitter;
  return Math.max(0, base * jitterMultiplier);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function simulateMouseMovement() {
  const clientX = Math.floor(Math.random() * Math.max(1, window.innerWidth));
  const clientY = Math.floor(Math.random() * Math.max(1, window.innerHeight));

  const event = new MouseEvent("mousemove", {
    clientX,
    clientY,
    bubbles: true,
    cancelable: true,
    view: window,
  });

  document.dispatchEvent(event);
}

class HumanScroller {
  constructor(config) {
    this.config = config || {};
    this.scrollCount = 0;
    this.container = this.config.container || null;
    this.containerSelector = this.config.containerSelector || "";
  }

  async scroll() {
    const distanceConfig = this.config.distance || { min: 0.6, max: 0.8 };
    const delayConfig = this.config.delay || { min: 2000, max: 5000 };
    const jitter = Number.isFinite(this.config.jitter) ? this.config.jitter : 0.25;

    const distance =
      window.innerHeight * randomDelay(distanceConfig.min, distanceConfig.max, 0.15);
    await this.smoothScroll(distance);

    const reverseScrollChance = Number.isFinite(this.config.reverseScrollChance)
      ? this.config.reverseScrollChance
      : 0.06;

    if (Math.random() < reverseScrollChance) {
      const reverseDistance = -randomDelay(80, 200, 0.2);
      await this.smoothScroll(reverseDistance);
    }

    this.scrollCount += 1;

    const idleConfig = this.config.idlePeriod;
    if (
      idleConfig &&
      Number.isFinite(idleConfig.every) &&
      idleConfig.every > 0 &&
      this.scrollCount % idleConfig.every === 0
    ) {
      await sleep(randomDelay(idleConfig.min, idleConfig.max));
    }

    await sleep(randomDelay(delayConfig.min, delayConfig.max, jitter));
  }

  getScrollTarget() {
    if (this.container && this.container instanceof Element) {
      return this.container;
    }
    if (this.containerSelector) {
      const el = document.querySelector(this.containerSelector);
      if (el) return el;
    }
    return document.scrollingElement || document.documentElement;
  }

  async smoothScroll(distance) {
    const target = this.getScrollTarget();
    const duration = randomDelay(800, 1500);
    const startTime = performance.now();
    const startPos = Number.isFinite(target.scrollTop) ? target.scrollTop : window.scrollY;
    const targetPos = startPos + distance;

    function easeInOutQuad(t) {
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    return new Promise((resolve) => {
      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeInOutQuad(progress);
        const next = startPos + (targetPos - startPos) * eased;
        if (target === document.scrollingElement || target === document.documentElement) {
          window.scrollTo(0, next);
        } else {
          target.scrollTop = next;
        }

        if (progress < 1) {
          requestAnimationFrame(step);
          return;
        }

        resolve();
      }

      requestAnimationFrame(step);
    });
  }
}
