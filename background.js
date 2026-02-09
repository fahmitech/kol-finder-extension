// Background service worker for KOL Finder extension

console.log('KOL Finder background service worker loaded');

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('KOL Finder extension installed');

    // Initialize default settings
    chrome.storage.local.set({
      settings: {
        autoExtract: false,
        platforms: ['twitter', 'linkedin', 'instagram', 'youtube', 'tiktok'],
        dataRetention: 30 // days
      }
    });
  } else if (details.reason === 'update') {
    console.log('KOL Finder extension updated');
  }
});

// Listen for tab updates to potentially auto-extract
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    checkAutoExtract(tabId, tab.url);
  }
});

// Check if auto-extract is enabled for this platform
async function checkAutoExtract(tabId, url) {
  const { settings } = await chrome.storage.local.get('settings');

  if (!settings || !settings.autoExtract) {
    return;
  }

  const platform = detectPlatformFromUrl(url);

  if (settings.platforms.includes(platform)) {
    // Send message to content script to extract
    chrome.tabs.sendMessage(tabId, { action: 'extractKOL' }, (response) => {
      if (response && response.success) {
        console.log('Auto-extracted KOL data:', response.data);
        saveExtractedData(response.data);
      }
    });
  }
}

// Detect platform from URL
function detectPlatformFromUrl(url) {
  try {
    const hostname = new URL(url).hostname.toLowerCase();

    if (hostname.includes('twitter.com') || hostname.includes('x.com')) {
      return 'twitter';
    } else if (hostname.includes('linkedin.com')) {
      return 'linkedin';
    } else if (hostname.includes('instagram.com')) {
      return 'instagram';
    } else if (hostname.includes('youtube.com')) {
      return 'youtube';
    } else if (hostname.includes('tiktok.com')) {
      return 'tiktok';
    }
  } catch (error) {
    console.error('Error detecting platform:', error);
  }

  return 'unknown';
}

// Save extracted data to storage
async function saveExtractedData(data) {
  const { kolHistory = [] } = await chrome.storage.local.get('kolHistory');

  // Add timestamp if not present
  if (!data.timestamp) {
    data.timestamp = new Date().toISOString();
  }

  // Add to history (keep last 100 entries)
  kolHistory.unshift(data);
  const trimmedHistory = kolHistory.slice(0, 100);

  await chrome.storage.local.set({
    kolData: data,
    kolHistory: trimmedHistory
  });
}

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'saveData') {
    saveExtractedData(request.data).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (request.action === 'getHistory') {
    chrome.storage.local.get('kolHistory').then((result) => {
      sendResponse({ history: result.kolHistory || [] });
    });
    return true;
  }

  if (request.action === 'clearHistory') {
    chrome.storage.local.set({ kolHistory: [] }).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});

// Clean up old data periodically
chrome.alarms.create('cleanupOldData', { periodInMinutes: 1440 }); // Daily

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'cleanupOldData') {
    cleanupOldData();
  }
});

async function cleanupOldData() {
  const { settings, kolHistory = [] } = await chrome.storage.local.get(['settings', 'kolHistory']);

  if (!settings || !settings.dataRetention) {
    return;
  }

  const retentionMs = settings.dataRetention * 24 * 60 * 60 * 1000;
  const cutoffDate = new Date(Date.now() - retentionMs);

  const filteredHistory = kolHistory.filter(item => {
    const itemDate = new Date(item.timestamp);
    return itemDate > cutoffDate;
  });

  await chrome.storage.local.set({ kolHistory: filteredHistory });
  console.log(`Cleaned up old data. Removed ${kolHistory.length - filteredHistory.length} entries.`);
}
