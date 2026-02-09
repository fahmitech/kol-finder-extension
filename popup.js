// Popup script for KOL Finder extension

document.addEventListener('DOMContentLoaded', function() {
  const extractBtn = document.getElementById('extractBtn');
  const clearBtn = document.getElementById('clearBtn');
  const exportBtn = document.getElementById('exportBtn');
  const copyBtn = document.getElementById('copyBtn');
  const statusDiv = document.getElementById('status');
  const kolDataDiv = document.getElementById('kolData');

  let currentData = null;

  // Load saved data on popup open
  loadSavedData();

  // Extract KOL information from current page
  extractBtn.addEventListener('click', async () => {
    showStatus('Extracting KOL information...', 'info');

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        function: extractKOLInfo
      });

      if (results && results[0] && results[0].result) {
        currentData = results[0].result;
        displayKOLData(currentData);
        await saveData(currentData);
        showStatus('Extraction complete!', 'success');
      } else {
        showStatus('No KOL information found on this page', 'warning');
      }
    } catch (error) {
      showStatus('Error: ' + error.message, 'error');
      console.error('Extraction error:', error);
    }
  });

  // Clear stored data
  clearBtn.addEventListener('click', async () => {
    await chrome.storage.local.clear();
    currentData = null;
    kolDataDiv.innerHTML = '<p class="empty-state">Data cleared</p>';
    showStatus('Data cleared', 'success');
  });

  // Export data as JSON
  exportBtn.addEventListener('click', () => {
    if (!currentData) {
      showStatus('No data to export', 'warning');
      return;
    }

    const dataStr = JSON.stringify(currentData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `kol-data-${Date.now()}.json`;
    a.click();

    URL.revokeObjectURL(url);
    showStatus('Data exported!', 'success');
  });

  // Copy data to clipboard
  copyBtn.addEventListener('click', async () => {
    if (!currentData) {
      showStatus('No data to copy', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(JSON.stringify(currentData, null, 2));
      showStatus('Copied to clipboard!', 'success');
    } catch (error) {
      showStatus('Failed to copy: ' + error.message, 'error');
    }
  });

  // Helper functions
  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status status-${type}`;
    setTimeout(() => {
      statusDiv.textContent = '';
      statusDiv.className = 'status';
    }, 3000);
  }

  function displayKOLData(data) {
    if (!data || Object.keys(data).length === 0) {
      kolDataDiv.innerHTML = '<p class="empty-state">No data available</p>';
      return;
    }

    let html = '<div class="data-grid">';

    for (const [key, value] of Object.entries(data)) {
      if (value && value !== '') {
        html += `
          <div class="data-item">
            <strong>${formatKey(key)}:</strong>
            <span>${formatValue(value)}</span>
          </div>
        `;
      }
    }

    html += '</div>';
    kolDataDiv.innerHTML = html;
  }

  function formatKey(key) {
    return key.replace(/([A-Z])/g, ' $1')
              .replace(/^./, str => str.toUpperCase())
              .trim();
  }

  function formatValue(value) {
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  }

  async function saveData(data) {
    await chrome.storage.local.set({ kolData: data });
  }

  async function loadSavedData() {
    const result = await chrome.storage.local.get('kolData');
    if (result.kolData) {
      currentData = result.kolData;
      displayKOLData(currentData);
    }
  }
});

// This function runs in the context of the web page
function extractKOLInfo() {
  const data = {
    pageUrl: window.location.href,
    pageTitle: document.title,
    extractedAt: new Date().toISOString(),
    platform: detectPlatform(),
    kolInfo: {}
  };

  // Detect platform (Twitter, LinkedIn, Instagram, YouTube, etc.)
  const platform = data.platform;

  if (platform === 'twitter') {
    data.kolInfo = extractTwitterInfo();
  } else if (platform === 'linkedin') {
    data.kolInfo = extractLinkedInInfo();
  } else if (platform === 'instagram') {
    data.kolInfo = extractInstagramInfo();
  } else if (platform === 'youtube') {
    data.kolInfo = extractYouTubeInfo();
  } else {
    data.kolInfo = extractGenericInfo();
  }

  return data;
}

function detectPlatform() {
  const hostname = window.location.hostname.toLowerCase();

  if (hostname.includes('twitter.com') || hostname.includes('x.com')) {
    return 'twitter';
  } else if (hostname.includes('linkedin.com')) {
    return 'linkedin';
  } else if (hostname.includes('instagram.com')) {
    return 'instagram';
  } else if (hostname.includes('youtube.com')) {
    return 'youtube';
  }

  return 'generic';
}

function extractTwitterInfo() {
  const info = {};

  // Extract username
  const username = document.querySelector('[data-testid="UserName"]')?.textContent;
  if (username) info.username = username;

  // Extract bio
  const bio = document.querySelector('[data-testid="UserDescription"]')?.textContent;
  if (bio) info.bio = bio;

  // Extract follower count
  const followers = document.querySelector('a[href*="/followers"] span')?.textContent;
  if (followers) info.followers = followers;

  return info;
}

function extractLinkedInInfo() {
  const info = {};

  // Extract name
  const name = document.querySelector('h1')?.textContent;
  if (name) info.name = name;

  // Extract headline
  const headline = document.querySelector('.text-body-medium')?.textContent;
  if (headline) info.headline = headline;

  return info;
}

function extractInstagramInfo() {
  const info = {};

  // Extract username
  const username = document.querySelector('header h2')?.textContent;
  if (username) info.username = username;

  return info;
}

function extractYouTubeInfo() {
  const info = {};

  // Extract channel name
  const channelName = document.querySelector('#channel-name')?.textContent;
  if (channelName) info.channelName = channelName;

  // Extract subscriber count
  const subscribers = document.querySelector('#subscriber-count')?.textContent;
  if (subscribers) info.subscribers = subscribers;

  return info;
}

function extractGenericInfo() {
  const info = {};

  // Extract meta tags
  const ogTitle = document.querySelector('meta[property="og:title"]')?.content;
  if (ogTitle) info.title = ogTitle;

  const ogDescription = document.querySelector('meta[property="og:description"]')?.content;
  if (ogDescription) info.description = ogDescription;

  const ogImage = document.querySelector('meta[property="og:image"]')?.content;
  if (ogImage) info.image = ogImage;

  return info;
}
