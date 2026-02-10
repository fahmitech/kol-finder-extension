let isRunning = false;

function detectPlatform() {
  const hostname = window.location.hostname.toLowerCase();
  if (hostname.includes("tiktok.com")) return "tiktok";
  if (hostname.includes("instagram.com")) return "instagram";
  return null;
}

function detectTikTokTab() {
  const url = window.location.href;
  if (url.includes("/search/user")) return "users";
  if (url.includes("/search/video")) return "videos";
  if (url.includes("/search?q=") || url.includes("/search?")) return "top";
  return null;
}

function detectInstagramPage() {
  const url = window.location.href;
  if (url.includes("/explore/tags/")) return "hashtag";
  if (url.includes("/explore/search/")) return "search";
  if (url.includes("/explore/")) return "explore";
  return null;
}

function getSearchQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get("q") || "";
}

function sendStatusUpdate(status, message) {
  chrome.runtime.sendMessage({ action: "statusUpdate", status, message });
}

function getByPath(root, path) {
  if (!root || !path) return undefined;
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), root);
}

function getTextFromElement(element, selectorList) {
  for (const selector of selectorList) {
    const text = element.querySelector(selector)?.textContent?.trim();
    if (text) return text;
  }
  return "";
}

function getProfileLinkFromElement(element) {
  const linkEl = element.querySelector('a[href^="/@"]') || element.querySelector('a[href*="tiktok.com/@"]');
  const href = linkEl?.getAttribute("href") || linkEl?.href || "";
  if (!href) return { href: "", username: "", text: "" };
  const match = href.match(/\/@([^/?#]+)/);
  const username = match?.[1] ? normalizeTikTokUsername(match[1]) : "";
  return { href, username, text: linkEl?.textContent?.trim() || "" };
}

function extractUsernameFromHref(href) {
  const raw = String(href || "");
  const match = raw.match(/\/@([^/?#]+)/);
  if (!match?.[1]) return "";
  return normalizeTikTokUsername(match[1]);
}

function findLikelyUserCardRoot(anchor) {
  let node = anchor;
  for (let i = 0; i < 8; i += 1) {
    if (!node || node === document.body) break;
    const el = node;
    const dataE2e = el.getAttribute?.("data-e2e") || "";
    if (dataE2e && String(dataE2e).includes("search-user")) return el;
    const text = el.textContent || "";
    if (text && /Followers/i.test(text)) return el;
    node = el.parentElement;
  }
  return anchor.closest("div") || anchor.parentElement || anchor;
}

function extractFollowersFromText(text) {
  const raw = String(text || "");
  const match = raw.match(/([\d.,]+(?:\.\d+)?[KM]?)\s*Followers/i);
  if (match?.[1]) return match[1].trim();
  return "";
}

function extractUsernameFromCardText(text) {
  const lines = String(text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 20);

  const blocked = new Set([
    "followers",
    "following",
    "likes",
    "videos",
    "live",
    "top",
    "users",
  ]);

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (lower.includes("followers") || lower.includes("likes")) continue;
    if (blocked.has(lower)) continue;
    if (/\s/.test(line)) continue;
    if (!/^[A-Za-z0-9._]{2,30}$/.test(line)) continue;
    return normalizeTikTokUsername(line);
  }

  return "";
}

function extractDisplayNameFromCardText(text) {
  const lines = String(text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 10);

  const candidate = lines.find((line) => /\s/.test(line) && line.length >= 2);
  return candidate || "";
}

function findUserModuleDeep(data, maxDepth = 6, maxNodes = 6000) {
function extractProfilesFromLinks() {
  const anchors = Array.from(
    document.querySelectorAll('a[href^="/@"], a[href*="tiktok.com/@"]')
  );

  const profiles = [];
  const seen = new Set();

  for (const a of anchors) {
    const href = a.getAttribute("href") || a.href || "";
    const username = extractUsernameFromHref(href);
    if (!username) continue;

    const key = username.toLowerCase();
    if (seen.has(key)) continue;

    const root = findLikelyUserCardRoot(a);
    const rootText = root?.textContent || "";

    if (!/Followers/i.test(rootText)) continue;

    seen.add(key);

    const profile = {
      type: "profile",
      platform: "tiktok",
      username,
      display_name: extractDisplayNameFromCardText(rootText) || a.textContent?.trim() || "",
      followers: extractFollowersFromText(rootText),
      bio: "",
      url: buildTikTokProfileUrl(username),
      verified: false,
      scraped_at: new Date().toISOString(),
    };

    profiles.push(profile);
  }

  return profiles;
}

  if (!data || typeof data !== "object") return null;


  let nodesVisited = 0;
  const queue = [{ node: data, depth: 0 }];

  while (queue.length > 0) {
    const { node, depth } = queue.shift();
    nodesVisited += 1;
    if (nodesVisited > maxNodes) break;
    if (!node || typeof node !== "object") continue;

    const candidate =
      node.UserModule ||
      node.userModule ||
      (node.users && typeof node.users === "object" ? node : null);

    if (candidate && typeof candidate === "object") {
      const usersObj = candidate.users;
      if (usersObj && typeof usersObj === "object") {
        const sample = Object.values(usersObj).find((v) => v && typeof v === "object");
        if (sample && (sample.uniqueId || sample.unique_id || sample.username || sample.nickname)) {
          return candidate;
        }
      }
    }

    if (depth >= maxDepth) continue;

    for (const value of Object.values(node)) {
      if (value && typeof value === "object") {
        queue.push({ node: value, depth: depth + 1 });
      }
    }
  }

  return null;
}

function normalizeTikTokUsername(username) {
  const raw = String(username || "").trim();
  if (!raw) return "";
  return raw.startsWith("@") ? raw : `@${raw}`;
}

function buildTikTokProfileUrl(username) {
  const clean = String(username || "").replace(/^@/, "").trim();
  if (!clean) return "";
  return `https://www.tiktok.com/@${clean}`;
}

function extractHashtags(text) {
  if (!text) return [];
  const hashtagRegex = /#[\w\u0080-\uFFFF]+/g;
  const matches = String(text).match(hashtagRegex);
  return matches ? matches.map((tag) => tag.toLowerCase()) : [];
}

function parseUploadDate(dateStr) {
  if (!dateStr) return "";
  const raw = String(dateStr).trim();
  try {
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(raw)) {
      return new Date(raw).toISOString().split("T")[0];
    }
    if (/^\d{1,2}-\d{1,2}$/.test(raw)) {
      const [month, day] = raw.split("-");
      const year = new Date().getFullYear();
      return new Date(year, parseInt(month, 10) - 1, parseInt(day, 10))
        .toISOString()
        .split("T")[0];
    }
  } catch (e) {
    return raw;
  }
  return raw;
}

function extractProfilesFromUserModule(userModule) {
  if (!userModule || typeof userModule !== "object") return [];
  const users = userModule.users;
  if (!users || typeof users !== "object") return [];

  const profiles = [];
  for (const value of Object.values(users)) {
    if (!value || typeof value !== "object") continue;
    const uniqueId = value.uniqueId || value.unique_id || value.username;
    const username = normalizeTikTokUsername(uniqueId);
    if (!username) continue;

    const bio = String(value.signature || value.bio || "").trim().substring(0, 150);
    const profile = {
      type: "profile",
      platform: "tiktok",
      username,
      display_name: String(value.nickname || value.displayName || "").trim(),
      followers: String(
        value.followerCount ??
          value.followers ??
          value.stats?.followerCount ??
          value.stats?.followers ??
          ""
      ).trim(),
      bio,
      url: buildTikTokProfileUrl(username),
      verified: !!(value.verified || value.isVerified),
      scraped_at: new Date().toISOString(),
    };

    profiles.push(profile);
  }

  return profiles;
}

async function extractVideoCard(element, position) {
  const selectors = TIKTOK_CONFIG.videosTab;
  const video = {
    type: "video",
    platform: "tiktok",
    position,
    username: "",
    username_display: "",
    display_name: "",
    profile_url: "",
    profile_picture: "",
    verified: false,
    video_url: "",
    video_id: "",
    likes: "",
    comments: "",
    shares: "",
    views: "",
    caption: "",
    hashtags: [],
    upload_date: "",
    upload_date_parsed: "",
    thumbnail_url: "",
    duration: "",
    search_query: getSearchQuery(),
    search_tab: window.location.pathname.includes("/search/video") ? "videos" : "top",
    scraped_at: new Date().toISOString(),
  };

  const profileLink = element.querySelector(selectors.userLink);
  if (profileLink) {
    video.profile_url = profileLink.href || "";
    video.username = (video.profile_url.match(/@([^/?]+)/) || [])[1] || "";
  }
  await sleep(randomDelay(TIKTOK_CONFIG.extractionDelay.min, TIKTOK_CONFIG.extractionDelay.max));

  video.username_display = element.querySelector(selectors.userName)?.textContent?.trim() || "";
  video.display_name = video.username_display;
  video.verified = !!element.querySelector(selectors.verifiedBadge);

  const avatarEl = element.querySelector(selectors.userAvatar);
  video.profile_picture = avatarEl?.src || "";
  await sleep(randomDelay(TIKTOK_CONFIG.extractionDelay.min, TIKTOK_CONFIG.extractionDelay.max));

  const videoLink = element.querySelector(selectors.videoLink);
  if (videoLink) {
    video.video_url = videoLink.href || "";
    video.video_id = (video.video_url.match(/video\/(\d+)/) || [])[1] || "";
  }
  await sleep(randomDelay(TIKTOK_CONFIG.extractionDelay.min, TIKTOK_CONFIG.extractionDelay.max));

  const likeOrViewEl = element.querySelector(selectors.likeCount);
  const likeOrViewText = likeOrViewEl?.textContent?.trim() || "";
  const likeOrViewType = likeOrViewEl?.getAttribute?.("data-e2e") || "";
  if (likeOrViewType === "video-views") {
    video.views = likeOrViewText || "0";
    video.likes = "0";
  } else {
    video.likes = likeOrViewText || "0";
  }

  const captionEl = element.querySelector(selectors.caption);
  video.caption = captionEl?.textContent?.trim() || "";
  video.hashtags = extractHashtags(video.caption);
  await sleep(randomDelay(TIKTOK_CONFIG.extractionDelay.min, TIKTOK_CONFIG.extractionDelay.max));

  video.upload_date = element.querySelector(selectors.uploadDate)?.textContent?.trim() || "";
  if (!video.upload_date) {
    const dateMatch = (element.textContent || "").match(/\b\d{4}-\d{1,2}-\d{1,2}\b|\b\d{1,2}-\d{1,2}\b/);
    video.upload_date = dateMatch?.[0] || "";
  }
  video.upload_date_parsed = parseUploadDate(video.upload_date);

  const thumbEl = element.querySelector(selectors.thumbnail);
  video.thumbnail_url = thumbEl?.src || "";

  return video;
}

function extractFromJSON_Users() {
  const script = document.getElementById(TIKTOK_CONFIG.jsonExtraction.scriptId);
  if (!script) return null;

  try {
    const data = JSON.parse(script.textContent);
    for (const path of TIKTOK_CONFIG.jsonExtraction.dataPaths || []) {
      const candidate = getByPath(data, path);
      if (!candidate) continue;

      const profiles =
        extractProfilesFromUserModule(candidate.UserModule || candidate.userModule || candidate) ||
        [];
      if (profiles.length > 0) {
        return profiles;
      }
    }

    const deepUserModule = findUserModuleDeep(data);
    if (deepUserModule) {
      const profiles = extractProfilesFromUserModule(deepUserModule) || [];
      if (profiles.length > 0) {
        return profiles;
      }
    }
  } catch (e) {
    console.warn("KOL Finder: JSON extraction failed", e);
    return null;
  }

  return null;
}

async function extractFromDOM_Users() {
  const selectors = TIKTOK_CONFIG.usersTab;
  let userCards = Array.from(document.querySelectorAll(selectors.userCard));
  if (userCards.length === 0) {
    userCards = Array.from(document.querySelectorAll('[data-e2e*="search-user"]'));
  }

  if (userCards.length === 0) {
    const links = Array.from(document.querySelectorAll('a[href^="/@"], a[href*="tiktok.com/@"]'));
    const containers = new Set();
    for (const link of links) {
      const href = link.getAttribute("href") || link.href || "";
      if (!/\/@[^/?#]+/.test(href)) continue;
      const container = link.closest("div");
      if (container) containers.add(container);
    }
    userCards = Array.from(containers);
  }

  const profiles = [];

  for (const card of userCards) {
    const profile = {
      type: "profile",
      platform: "tiktok",
      username: "",
      display_name: "",
      followers: "",
      bio: "",
      url: "",
      verified: false,
      scraped_at: new Date().toISOString(),
    };

    profile.username = getTextFromElement(card, [selectors.username]) || "";
    if (!profile.username) {
      const { username } = getProfileLinkFromElement(card);
      profile.username = username;
    }
    if (!profile.username) {
      profile.username = extractUsernameFromCardText(card.textContent || "");
    }
    await sleep(randomDelay(TIKTOK_CONFIG.extractionDelay.min, TIKTOK_CONFIG.extractionDelay.max));

    profile.display_name = getTextFromElement(card, [selectors.displayName]) || "";
    if (!profile.display_name) {
      const { text } = getProfileLinkFromElement(card);
      profile.display_name = text;
    }
    if (!profile.display_name) {
      profile.display_name = extractDisplayNameFromCardText(card.textContent || "");
    }
    await sleep(randomDelay(TIKTOK_CONFIG.extractionDelay.min, TIKTOK_CONFIG.extractionDelay.max));

    profile.followers = getTextFromElement(card, [selectors.followerCount]) || "";
    if (!profile.followers) {
      profile.followers = extractFollowersFromText(card.textContent || "");
    }
    await sleep(randomDelay(TIKTOK_CONFIG.extractionDelay.min, TIKTOK_CONFIG.extractionDelay.max));

    if (Math.random() < 0.2) {
      profile.bio = getTextFromElement(card, [selectors.bio]).substring(0, 150);
      await sleep(
        randomDelay(TIKTOK_CONFIG.extractionDelay.min, TIKTOK_CONFIG.extractionDelay.max)
      );
      profile.verified = !!card.querySelector(selectors.verifiedBadge);
    } else {
      profile.verified = !!card.querySelector(selectors.verifiedBadge);
      await sleep(
        randomDelay(TIKTOK_CONFIG.extractionDelay.min, TIKTOK_CONFIG.extractionDelay.max)
      );
      profile.bio = getTextFromElement(card, [selectors.bio]).substring(0, 150);
    }

    if (profile.username) {
      profile.url = buildTikTokProfileUrl(profile.username);
    }

    if (profile.username) {
      profiles.push(profile);
    }
  }

  if (profiles.length === 0) {
    if (typeof extractProfilesFromLinks === "function") {
      return extractProfilesFromLinks();
    }
    sendStatusUpdate("warning", "Could not extract profiles from this page layout");
    return [];
  }

  return profiles;
}

async function scrapeProfiles(maxProfiles, scrollDelay, randomize, maxScrolls, maxNoNew) {
  if (typeof TIKTOK_CONFIG !== "object") {
    sendStatusUpdate("error", "Page scraper is not ready. Reload the extension and refresh TikTok.");
    return [];
  }

  sendStatusUpdate("info", "Starting profile scrape...");

  const scrollConfig = { ...TIKTOK_CONFIG.scrollBehavior };
  if (Number.isFinite(scrollDelay) && scrollDelay > 0) {
    scrollConfig.delay = { min: scrollDelay, max: scrollDelay };
  }
  if (randomize === false) {
    scrollConfig.jitter = 0;
  }

  const humanScroller = new HumanScroller(scrollConfig);
  const visibilityManager = new VisibilityManager();
  const detectionMonitor = new DetectionMonitor();
  const scrapedUsernames = new Set();
  const allProfiles = [];

  let scrollCount = 0;
  let noNewProfileCount = 0;
  let errorCount = 0;
  const MAX_SCROLL_ITERATIONS = Number.isFinite(maxScrolls) && maxScrolls > 0 ? maxScrolls : 50;
  const MAX_NO_NEW_PROFILES = Number.isFinite(maxNoNew) && maxNoNew > 0 ? maxNoNew : 10;
  const MAX_ERRORS = 5;

  isRunning = true;

  while (isRunning) {
    try {
      if (allProfiles.length >= maxProfiles) {
        sendStatusUpdate("complete", `Reached target: ${allProfiles.length} profiles`);
        break;
      }
      if (scrollCount >= MAX_SCROLL_ITERATIONS) {
        sendStatusUpdate("complete", `Reached max scroll limit (${MAX_SCROLL_ITERATIONS})`);
        break;
      }
      if (noNewProfileCount >= MAX_NO_NEW_PROFILES) {
        sendStatusUpdate("complete", "No new profiles found — end of results");
        break;
      }

      await visibilityManager.waitUntilVisible();

      let newProfiles = extractFromJSON_Users();
      if (!newProfiles || newProfiles.length === 0) {
        newProfiles = await extractFromDOM_Users();
      }

      let newCount = 0;
      const newUniqueProfiles = [];
      for (const profile of newProfiles || []) {
        const key = String(profile.username || "").toLowerCase();
        if (!key) continue;
        if (!scrapedUsernames.has(key)) {
          scrapedUsernames.add(key);
          allProfiles.push(profile);
          newUniqueProfiles.push(profile);
          newCount += 1;
        }
      }

      if (newUniqueProfiles.length > 0) {
        await addProfiles(newUniqueProfiles);
        await updateMetadata({
          lastScrapeTime: Date.now(),
          lastSearchQuery: getSearchQuery(),
          lastSearchTab: "users",
        });
      }

      detectionMonitor.recordExtraction(newCount > 0, newCount);
      const health = detectionMonitor.checkHealth();
      if (!health.healthy) {
        sendStatusUpdate("warning", health.message);
      }

      if (newCount === 0) {
        noNewProfileCount += 1;
      } else {
        noNewProfileCount = 0;
      }

      chrome.runtime.sendMessage({
        action: "updateCount",
        type: "profiles",
        count: allProfiles.length,
        scrollCount,
        maxScrolls: MAX_SCROLL_ITERATIONS,
      });

      if (Math.random() < 0.3) {
        simulateMouseMovement();
      }

      await humanScroller.scroll();
      scrollCount += 1;
      await sleep(randomDelay(1000, 2000));
      errorCount = 0;
    } catch (error) {
      errorCount += 1;
      sendStatusUpdate("warning", error?.message || String(error));
      await sleep(randomDelay(1500, 3000));
      if (errorCount >= MAX_ERRORS) {
        sendStatusUpdate("error", "Too many errors; stopping scrape.");
        break;
      }
    }
  }

  await updateMetadata({
    lastScrapeTime: Date.now(),
    lastSearchQuery: getSearchQuery(),
    lastSearchTab: "users",
  });

  return allProfiles;
}

async function scrapeVideos(maxVideos, scrollDelay, randomize, maxScrolls, maxNoNew) {
  const limit = Number.isFinite(maxVideos) && maxVideos > 0 ? maxVideos : 100;
  const scrollConfig = { ...TIKTOK_CONFIG.scrollBehavior };
  if (Number.isFinite(scrollDelay) && scrollDelay > 0) {
    scrollConfig.delay = { min: scrollDelay, max: scrollDelay };
  }
  if (randomize === false) {
    scrollConfig.jitter = 0;
  }
  scrollConfig.containerSelector =
    '[data-e2e="search_top-item-list"], [data-e2e="search-video-item-list"], #search_top-item-list';

  const humanScroller = new HumanScroller(scrollConfig);
  const visibilityManager = new VisibilityManager();
  const scrapedVideoUrls = new Set();
  const allVideos = [];

  let position = 1;
  let scrollCount = 0;
  const MAX_SCROLL_ITERATIONS = Number.isFinite(maxScrolls) && maxScrolls > 0 ? maxScrolls : 50;
  const MAX_NO_NEW_ITEMS = Number.isFinite(maxNoNew) && maxNoNew > 0 ? maxNoNew : 10;
  let noNewItemCount = 0;

  isRunning = true;
  sendStatusUpdate("info", "Starting video scrape...");

  while (isRunning) {
    if (allVideos.length >= limit) break;
    if (scrollCount >= MAX_SCROLL_ITERATIONS) break;
    if (noNewItemCount >= MAX_NO_NEW_ITEMS) break;

    await visibilityManager.waitUntilVisible();

    const itemRoots = Array.from(
      document.querySelectorAll(
        '[data-e2e="search_top-item-list"] [id^="grid-item-container-"], [data-e2e="search-video-item-list"] [id^="grid-item-container-"], [id^="grid-item-container-"]'
      )
    );

    const rootsToParse =
      itemRoots.length > 0
        ? itemRoots
        : Array.from(document.querySelectorAll(TIKTOK_CONFIG.videosTab.videoCard));

    let newCount = 0;
    const newUniqueVideos = [];

    for (const root of rootsToParse) {
      const video = await extractVideoCard(root, position);
      const dedupeKey = video.video_url || `${video.username}|${video.caption}|${video.upload_date}`;

      if (!scrapedVideoUrls.has(dedupeKey)) {
        scrapedVideoUrls.add(dedupeKey);
        allVideos.push(video);
        newUniqueVideos.push(video);
        position += 1;
        newCount += 1;

        chrome.runtime.sendMessage({
          action: "updateCount",
          type: "videos",
          count: allVideos.length,
          scrollCount,
        });
      }

      if (allVideos.length >= limit) break;
    }

    if (newUniqueVideos.length > 0) {
      await addVideos(newUniqueVideos);
      await updateMetadata({
        lastScrapeTime: Date.now(),
        lastSearchQuery: getSearchQuery(),
        lastSearchTab: detectTikTokTab(),
      });
    }

    if (newCount === 0) {
      noNewItemCount += 1;
    } else {
      noNewItemCount = 0;
    }

    if (Math.random() < 0.3) simulateMouseMovement();

    await humanScroller.scroll();
    scrollCount += 1;
    await sleep(randomDelay(1000, 2000));
  }

  await addVideos(allVideos);
  await updateMetadata({
    lastScrapeTime: Date.now(),
    lastSearchQuery: getSearchQuery(),
    lastSearchTab: detectTikTokTab(),
  });

  return allVideos;
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case "detectTab": {
      const platform = detectPlatform();
      const tab = platform === "tiktok" ? detectTikTokTab() : null;
      const igPage = platform === "instagram" ? detectInstagramPage() : null;

      sendResponse({
        platform,
        tab,
        igPage,
        scrapeMode:
          tab === "users"
            ? "profiles"
            : tab === "top" || tab === "videos"
              ? "videos"
              : igPage
                ? "profiles"
                : null,
        searchQuery: getSearchQuery(),
        showHashtagOption: tab === "top" || tab === "videos",
      });
      break;
    }

    case "startScraping": {
      const { maxItems, scrollDelay, randomize, scrapeMode, maxScrolls, maxNoNew } = request || {};

      if (scrapeMode === "profiles") {
        scrapeProfiles(maxItems || 100, scrollDelay, randomize, maxScrolls, maxNoNew)
          .then((profiles) => {
            chrome.runtime.sendMessage({
              action: "scrapingComplete",
              type: "profiles",
              count: profiles.length,
            });
          })
          .catch((error) => {
            sendStatusUpdate("error", error?.message || String(error));
            chrome.runtime.sendMessage({
              action: "scrapingComplete",
              type: "profiles",
              count: 0,
            });
          });
        sendResponse({ started: true });
        break;
      }

      if (scrapeMode === "videos") {
        scrapeVideos(maxItems || 100, scrollDelay, randomize, maxScrolls, maxNoNew)
          .then((videos) => {
            chrome.runtime.sendMessage({
              action: "scrapingComplete",
              type: "videos",
              count: videos.length,
            });
          })
          .catch((error) => {
            sendStatusUpdate("warning", error.message || String(error));
            chrome.runtime.sendMessage({
              action: "scrapingComplete",
              type: "videos",
              count: 0,
            });
          });
        sendResponse({ started: true });
        break;
      }

      sendResponse({ started: false, error: "Unsupported scrape mode for this page" });
      break;
    }

    case "stopScraping": {
      isRunning = false;
      sendResponse({ stopped: true });
      break;
    }
  }

  return true;
});
