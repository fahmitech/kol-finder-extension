const SELECTORS_VERSION = "2026-02-09";

const TIKTOK_CONFIG = {
  version: SELECTORS_VERSION,
  jsonExtraction: {
    scriptId: "__UNIVERSAL_DATA_FOR_REHYDRATION__",
    dataPaths: ["SEO.metaParams", "ItemModule", "UserModule"],
  },
  usersTab: {
    userCard: '[data-e2e="search-user-item"]',
    username: '[data-e2e="search-user-unique-id"]',
    displayName: '[data-e2e="search-user-title"]',
    followerCount: '[data-e2e="search-user-follower-count"]',
    bio: '[data-e2e="search-user-bio"]',
    verifiedBadge: '[data-e2e="search-user-verify-icon"]',
  },
  videosTab: {
    videoCard: '[data-e2e="search_top-item"], [data-e2e="search-video-item"]',
    userLink: 'a[data-e2e="search-card-user-link"]',
    userName: '[data-e2e="search-card-user-name"], [data-e2e="search-card-user-unique-id"]',
    verifiedBadge: '[data-e2e="search-card-user-verified"]',
    userAvatar: 'img[data-e2e="search-card-user-avatar"], a[data-e2e="search-card-user-link"] img',
    videoLink: 'a[data-e2e="search-card-video-link"], a[href*="/video/"]',
    likeCount: '[data-e2e="search-card-like-count"], [data-e2e="video-views"]',
    caption: '[data-e2e="search-card-video-caption"], [data-e2e="search-card-desc"]',
    uploadDate: '[data-e2e="search-card-video-date"], [class*="DivTimeTag"]',
    thumbnail: 'img[data-e2e="search-card-video-thumbnail"], a[href*="/video/"] img',
  },
  extractionDelay: { min: 50, max: 200 },
  scrollBehavior: {
    distance: { min: 0.6, max: 0.8 },
    delay: { min: 2000, max: 5000 },
    jitter: 0.25,
    reverseScrollChance: 0.05,
    idlePeriod: { min: 10000, max: 30000, every: 15 },
  },
};

const INSTAGRAM_CONFIG = {
  version: SELECTORS_VERSION,
  apiEndpoints: {
    profile: "/api/v1/users/web_profile_info/",
    graphQL: "/graphql/query/",
    search: "/api/v1/web/search/topsearch/",
  },
  domSelectors: {
    postCard: "article",
    username: "a.notranslate",
    usernameAlt: 'a[href^="/"][href$="/"]',
    profileLink: 'a[role="link"]',
    followerCount: 'span[title*="followers"]',
    verifiedBadge: 'svg[aria-label="Verified"]',
    postAuthor: 'article a[role="link"]',
  },
  extractionDelay: { min: 100, max: 300 },
  scrollBehavior: {
    distance: { min: 0.5, max: 0.7 },
    delay: { min: 3000, max: 6000 },
    jitter: 0.3,
    reverseScrollChance: 0.08,
    idlePeriod: { min: 15000, max: 45000, every: 12 },
  },
  rateLimiting: {
    maxRequestsPerHour: 180,
    maxProfilesPerSession: 50,
    cooldownBetweenSessions: 1800000,
  },
};
