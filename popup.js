document.addEventListener("DOMContentLoaded", () => {
  const extractBtnEl = document.getElementById("extractBtn");
  const clearBtnEl = document.getElementById("clearBtn");
  const exportBtnEl = document.getElementById("exportBtn");
  const copyBtnEl = document.getElementById("copyBtn");
  const statusEl = document.getElementById("status");
  const kolDataEl = document.getElementById("kolData");
  const maxItemsInputEl = document.getElementById("maxItemsInput");
  const scrollDelayInputEl = document.getElementById("scrollDelayInput");
  const maxScrollsInputEl = document.getElementById("maxScrollsInput");
  const maxNoNewInputEl = document.getElementById("maxNoNewInput");
  const randomizeInputEl = document.getElementById("randomizeInput");
  const saveSettingsBtnEl = document.getElementById("saveSettingsBtn");

  let isScraping = false;
  let lastContext = null;
  let lastExportPayload = null;
  const DEFAULT_SETTINGS = {
    maxItems: 100,
    scrollDelay: 3000,
    randomizeDelays: true,
    maxScrolls: 50,
    maxNoNew: 10,
  };

  chrome.runtime.onMessage.addListener((message) => {
    if (!message || typeof message !== "object") return;

    if (message.action === "updateCount") {
      const label = message.type === "videos" ? "videos" : "profiles";
      showStatus(`Scraping ${label}: ${message.count}`, "info", 1500);
      renderResults();
      return;
    }

    if (message.action === "statusUpdate") {
      const type = message.status === "error" ? "error" : message.status === "warning" ? "warning" : "info";
      showStatus(message.message || "Status update", type, 4000);
      return;
    }

    if (message.action === "scrapingComplete") {
      isScraping = false;
      updateExtractButtonLabel();
      showStatus(`Scraping complete: ${message.count} ${message.type}`, "success", 4000);
      renderResults();
    }
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (changes.profiles || changes.videos || changes.metadata) {
      renderResults();
    }
  });

  extractBtnEl.addEventListener("click", async () => {
    if (isScraping) {
      await stopScraping();
      return;
    }

    const context = await detectContext();
    lastContext = context;

    if (!context || !context.platform || !context.scrapeMode) {
      showStatus("Open TikTok/Instagram search results and try again.", "warning", 4000);
      return;
    }

    await startScraping(context);
  });

  saveSettingsBtnEl.addEventListener("click", async () => {
    const settings = readSettingsFromForm();
    if (!settings) return;
    await chrome.storage.local.set({ settings });
    showStatus("Settings saved", "success", 2000);
  });

  clearBtnEl.addEventListener("click", async () => {
    const { settings } = await chrome.storage.local.get("settings");
    const metadata = {
      lastScrapeTime: null,
      totalProfiles: 0,
      totalVideos: 0,
      lastSearchQuery: "",
      lastSearchTab: "",
    };

    await chrome.storage.local.set({
      profiles: [],
      videos: [],
      metadata,
      settings: settings && typeof settings === "object" ? settings : undefined,
    });

    showStatus("Data cleared", "success", 2500);
    renderResults();
  });

  exportBtnEl.addEventListener("click", async () => {
    const payload = await buildExportPayload();
    if (!payload) {
      showStatus("No data to export", "warning", 2500);
      return;
    }

    lastExportPayload = payload;
    const dataStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `kol-data-${Date.now()}.json`;
    a.click();

    URL.revokeObjectURL(url);
    showStatus("Exported JSON", "success", 2000);
  });

  copyBtnEl.addEventListener("click", async () => {
    const payload = lastExportPayload || (await buildExportPayload());
    if (!payload) {
      showStatus("No data to copy", "warning", 2500);
      return;
    }

    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      showStatus("Copied to clipboard", "success", 2000);
    } catch (error) {
      showStatus(`Failed to copy: ${error.message}`, "error", 4000);
    }
  });

  updateExtractButtonLabel();
  hydrateSettings().then(async () => {
    renderResults();
    lastContext = await detectContext();
  });

  function showStatus(message, type, durationMs = 3000) {
    statusEl.textContent = message;
    statusEl.className = `status status-${type}`;
    window.clearTimeout(showStatus._timeout);
    showStatus._timeout = window.setTimeout(() => {
      statusEl.textContent = "";
      statusEl.className = "status";
    }, durationMs);
  }

  function updateExtractButtonLabel() {
    extractBtnEl.textContent = isScraping ? "Stop Scraping" : "Start Scraping";
  }

  async function getActiveTabId() {
    const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    const tab = tabs && tabs[0];
    return tab?.id || null;
  }

  async function sendToActiveTab(message) {
    const tabId = await getActiveTabId();
    if (!tabId) return { ok: false, error: "No active tab" };

    return new Promise((resolve) => {
      chrome.tabs.sendMessage(tabId, message, (response) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve({ ok: true, response });
      });
    });
  }

  async function detectContext() {
    const result = await sendToActiveTab({ action: "detectTab" });
    if (!result.ok) {
      showStatus(result.error, "warning", 4000);
      return null;
    }
    return result.response || null;
  }

  async function startScraping(context) {
    const settings = await getSettings();
    const maxItems = settings.maxItems;
    const scrollDelay = settings.scrollDelay;
    const randomize = settings.randomizeDelays;
    const maxScrolls = settings.maxScrolls;
    const maxNoNew = settings.maxNoNew;

    const result = await sendToActiveTab({
      action: "startScraping",
      scrapeMode: context.scrapeMode,
      maxItems,
      scrollDelay,
      randomize,
      maxScrolls,
      maxNoNew,
    });

    if (!result.ok) {
      showStatus(result.error, "error", 5000);
      return;
    }

    if (!result.response?.started) {
      showStatus(result.response?.error || "Could not start scraping", "warning", 5000);
      return;
    }

    isScraping = true;
    updateExtractButtonLabel();
    showStatus("Scraping started", "info", 2000);
  }

  async function stopScraping() {
    const result = await sendToActiveTab({ action: "stopScraping" });
    if (!result.ok) {
      showStatus(result.error, "warning", 4000);
      return;
    }

    isScraping = false;
    updateExtractButtonLabel();
    showStatus("Stopping...", "info", 1500);
  }

  async function buildExportPayload() {
    const { profiles, videos, metadata } = await chrome.storage.local.get([
      "profiles",
      "videos",
      "metadata",
    ]);

    const safeProfiles = Array.isArray(profiles) ? profiles : [];
    const safeVideos = Array.isArray(videos) ? videos : [];
    const safeMetadata = metadata && typeof metadata === "object" ? metadata : {};

    if (safeProfiles.length === 0 && safeVideos.length === 0) {
      return null;
    }

    return {
      metadata: safeMetadata,
      context: lastContext,
      profiles: safeProfiles,
      videos: safeVideos,
      exported_at: new Date().toISOString(),
    };
  }

  async function renderResults() {
    const { profiles, videos, metadata } = await chrome.storage.local.get([
      "profiles",
      "videos",
      "metadata",
    ]);

    const safeProfiles = Array.isArray(profiles) ? profiles : [];
    const safeVideos = Array.isArray(videos) ? videos : [];
    const safeMetadata = metadata && typeof metadata === "object" ? metadata : {};
    const profileCount =
      safeProfiles.length > 0
        ? safeProfiles.length
        : Number.isFinite(safeMetadata.totalProfiles)
          ? safeMetadata.totalProfiles
          : 0;
    const videoCount =
      safeVideos.length > 0
        ? safeVideos.length
        : Number.isFinite(safeMetadata.totalVideos)
          ? safeMetadata.totalVideos
          : 0;

    const usernames = safeProfiles
      .map((p) => p?.username)
      .filter(Boolean)
      .slice(0, 15);

    const data = {
      platform: lastContext?.platform || (safeMetadata.lastSearchTab ? "tiktok/instagram" : ""),
      searchQuery: safeMetadata.lastSearchQuery || "",
      searchTab: safeMetadata.lastSearchTab || "",
      profiles: profileCount,
      videos: videoCount,
      sampleUsernames: usernames,
      lastScrapeTime: safeMetadata.lastScrapeTime ? new Date(safeMetadata.lastScrapeTime).toISOString() : "",
    };

    displayData(data);
  }

  function displayData(data) {
    if (!data) {
      kolDataEl.innerHTML = '<p class="empty-state">No data available</p>';
      return;
    }

    const entries = Object.entries(data).filter(([, value]) => {
      if (Array.isArray(value)) return value.length > 0;
      return value !== null && value !== undefined && String(value) !== "";
    });

    if (entries.length === 0) {
      kolDataEl.innerHTML = '<p class="empty-state">Click "Start Scraping" to begin</p>';
      return;
    }

    let html = '<div class="data-grid">';
    for (const [key, value] of entries) {
      html += `<div class="data-item"><strong>${formatKey(key)}:</strong><span>${formatValue(value)}</span></div>`;
    }
    html += "</div>";
    kolDataEl.innerHTML = html;
  }

  function formatKey(key) {
    return String(key)
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  }

  function formatValue(value) {
    if (Array.isArray(value)) {
      return value.join(", ");
    }
    if (value && typeof value === "object") {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  }

  async function getSettings() {
    const { settings } = await chrome.storage.local.get("settings");
    const current = settings && typeof settings === "object" ? settings : {};
    return {
      ...DEFAULT_SETTINGS,
      ...current,
    };
  }

  async function hydrateSettings() {
    const settings = await getSettings();
    maxItemsInputEl.value = String(settings.maxItems);
    scrollDelayInputEl.value = String(settings.scrollDelay);
    maxScrollsInputEl.value = String(settings.maxScrolls);
    maxNoNewInputEl.value = String(settings.maxNoNew);
    randomizeInputEl.checked = settings.randomizeDelays !== false;
    await chrome.storage.local.set({ settings });
  }

  function readSettingsFromForm() {
    const maxItems = parseInt(maxItemsInputEl.value, 10);
    const scrollDelay = parseInt(scrollDelayInputEl.value, 10);
    const maxScrolls = parseInt(maxScrollsInputEl.value, 10);
    const maxNoNew = parseInt(maxNoNewInputEl.value, 10);
    const randomizeDelays = !!randomizeInputEl.checked;

    if (!Number.isFinite(maxItems) || maxItems <= 0) {
      showStatus("Invalid max items", "warning", 3000);
      return null;
    }
    if (!Number.isFinite(scrollDelay) || scrollDelay <= 0) {
      showStatus("Invalid scroll delay", "warning", 3000);
      return null;
    }
    if (!Number.isFinite(maxScrolls) || maxScrolls <= 0) {
      showStatus("Invalid max scrolls", "warning", 3000);
      return null;
    }
    if (!Number.isFinite(maxNoNew) || maxNoNew <= 0) {
      showStatus("Invalid no-new limit", "warning", 3000);
      return null;
    }

    return {
      maxItems,
      scrollDelay,
      randomizeDelays,
      maxScrolls,
      maxNoNew,
    };
  }
});
