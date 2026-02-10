try {
  importScripts("utils/storage.js");
} catch (e) {
  console.error("KOL Finder: failed to load storage helpers", e);
}

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    if (typeof initStorage === "function") {
      initStorage();
    }
    console.log("KOL Finder installed");
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request?.action === "recordScrape") {
    chrome.storage.local.set({ lastScrapeTime: Date.now() }, () => {
      sendResponse({ ok: true });
    });
    return true;
  }
});
