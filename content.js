// Content script for KOL Finder
// Runs on all web pages to enable extraction

console.log('KOL Finder content script loaded');

// Listen for messages from popup or background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractKOL') {
    const kolData = extractKOLFromPage();
    sendResponse({ success: true, data: kolData });
  }
  return true;
});

// Extract KOL information from the current page
function extractKOLFromPage() {
  const platform = detectPlatform();

  const data = {
    url: window.location.href,
    title: document.title,
    platform: platform,
    timestamp: new Date().toISOString(),
    extracted: {}
  };

  // Platform-specific extraction
  switch (platform) {
    case 'twitter':
      data.extracted = extractTwitterData();
      break;
    case 'linkedin':
      data.extracted = extractLinkedInData();
      break;
    case 'instagram':
      data.extracted = extractInstagramData();
      break;
    case 'youtube':
      data.extracted = extractYouTubeData();
      break;
    case 'tiktok':
      data.extracted = extractTikTokData();
      break;
    default:
      data.extracted = extractGenericData();
  }

  return data;
}

function detectPlatform() {
  const hostname = window.location.hostname.toLowerCase();

  const platforms = {
    'twitter.com': 'twitter',
    'x.com': 'twitter',
    'linkedin.com': 'linkedin',
    'instagram.com': 'instagram',
    'youtube.com': 'youtube',
    'tiktok.com': 'tiktok',
    'facebook.com': 'facebook'
  };

  for (const [domain, platform] of Object.entries(platforms)) {
    if (hostname.includes(domain)) {
      return platform;
    }
  }

  return 'generic';
}

function extractTwitterData() {
  return {
    username: getTextContent('[data-testid="UserName"]'),
    displayName: getTextContent('[data-testid="UserName"] span'),
    bio: getTextContent('[data-testid="UserDescription"]'),
    followers: getTextContent('a[href$="/verified_followers"] span, a[href$="/followers"] span'),
    following: getTextContent('a[href$="/following"] span'),
    location: getTextContent('[data-testid="UserLocation"]'),
    website: getAttributeContent('[data-testid="UserUrl"] a', 'href'),
    joinDate: getTextContent('[data-testid="UserJoinDate"]')
  };
}

function extractLinkedInData() {
  return {
    name: getTextContent('h1.text-heading-xlarge'),
    headline: getTextContent('.text-body-medium.break-words'),
    location: getTextContent('.text-body-small.inline.t-black--light'),
    connections: getTextContent('.link-without-visited-state.cursor-pointer span'),
    about: getTextContent('.display-flex.ph5.pv3 div.display-flex span')
  };
}

function extractInstagramData() {
  return {
    username: getTextContent('header h2'),
    posts: getTextContent('header section ul li span'),
    followers: getTextContent('header section ul li:nth-child(2) span'),
    following: getTextContent('header section ul li:nth-child(3) span'),
    bio: getTextContent('header section div.-vDIg span')
  };
}

function extractYouTubeData() {
  return {
    channelName: getTextContent('#channel-name, #text.ytd-channel-name'),
    subscribers: getTextContent('#subscriber-count, #subscribers'),
    videoCount: getTextContent('#videos-count'),
    description: getTextContent('#description')
  };
}

function extractTikTokData() {
  return {
    username: getTextContent('h2[data-e2e="user-subtitle"]'),
    displayName: getTextContent('h1[data-e2e="user-title"]'),
    followers: getTextContent('[data-e2e="followers-count"]'),
    following: getTextContent('[data-e2e="following-count"]'),
    likes: getTextContent('[data-e2e="likes-count"]'),
    bio: getTextContent('h2[data-e2e="user-bio"]')
  };
}

function extractGenericData() {
  const metaTags = {
    title: getMetaContent('og:title') || getMetaContent('twitter:title'),
    description: getMetaContent('og:description') || getMetaContent('twitter:description'),
    image: getMetaContent('og:image') || getMetaContent('twitter:image'),
    author: getMetaContent('author'),
    keywords: getMetaContent('keywords')
  };

  return {
    ...metaTags,
    heading: getTextContent('h1'),
    emails: extractEmails(),
    socialLinks: extractSocialLinks()
  };
}

// Helper functions
function getTextContent(selector) {
  const element = document.querySelector(selector);
  return element ? element.textContent.trim() : null;
}

function getAttributeContent(selector, attribute) {
  const element = document.querySelector(selector);
  return element ? element.getAttribute(attribute) : null;
}

function getMetaContent(property) {
  const meta = document.querySelector(`meta[property="${property}"], meta[name="${property}"]`);
  return meta ? meta.getAttribute('content') : null;
}

function extractEmails() {
  const text = document.body.textContent;
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emails = text.match(emailRegex);
  return emails ? [...new Set(emails)].slice(0, 5) : [];
}

function extractSocialLinks() {
  const links = Array.from(document.querySelectorAll('a[href]'));
  const socialDomains = ['twitter.com', 'linkedin.com', 'instagram.com', 'youtube.com', 'facebook.com', 'tiktok.com'];

  const socialLinks = links
    .map(link => link.href)
    .filter(href => socialDomains.some(domain => href.includes(domain)))
    .slice(0, 10);

  return [...new Set(socialLinks)];
}
