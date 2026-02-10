const DEFAULT_STORAGE = {
  profiles: [],
  videos: [],
  metadata: {
    lastScrapeTime: null,
    totalProfiles: 0,
    totalVideos: 0,
    lastSearchQuery: "",
    lastSearchTab: "",
  },
  settings: {
    maxItems: 100,
    scrollDelay: 3000,
    randomizeDelays: true,
    extractHashtags: true,
    maxScrolls: 50,
    maxNoNew: 10,
  },
  firstRun: true,
};

function storageGet(keys) {
  return new Promise((resolve) => {
    chrome.storage.local.get(keys, (result) => resolve(result));
  });
}

function storageSet(data) {
  return new Promise((resolve) => {
    chrome.storage.local.set(data, () => resolve());
  });
}

async function initStorage() {
  const existing = await storageGet(null);
  const isEmpty = !existing || Object.keys(existing).length === 0;

  if (isEmpty) {
    await storageSet(DEFAULT_STORAGE);
    return;
  }

  const updates = {};

  for (const [key, value] of Object.entries(DEFAULT_STORAGE)) {
    if (key === "metadata") continue;
    if (key === "settings") continue;
    if (existing[key] === undefined) {
      updates[key] = value;
    }
  }

  const existingMetadata =
    existing.metadata && typeof existing.metadata === "object" ? existing.metadata : null;
  if (!existingMetadata) {
    updates.metadata = DEFAULT_STORAGE.metadata;
  } else {
    const merged = { ...existingMetadata };
    let changed = false;
    for (const [k, v] of Object.entries(DEFAULT_STORAGE.metadata)) {
      if (merged[k] === undefined) {
        merged[k] = v;
        changed = true;
      }
    }
    if (changed) {
      updates.metadata = merged;
    }
  }

  const existingSettings =
    existing.settings && typeof existing.settings === "object" ? existing.settings : null;
  if (!existingSettings) {
    updates.settings = DEFAULT_STORAGE.settings;
  } else {
    const merged = { ...existingSettings };
    let changed = false;
    for (const [k, v] of Object.entries(DEFAULT_STORAGE.settings)) {
      if (merged[k] === undefined) {
        merged[k] = v;
        changed = true;
      }
    }
    if (changed) {
      updates.settings = merged;
    }
  }

  if (Object.keys(updates).length > 0) {
    await storageSet(updates);
  }
}

async function getProfiles() {
  const { profiles } = await storageGet("profiles");
  return Array.isArray(profiles) ? profiles : [];
}

async function getVideos() {
  const { videos } = await storageGet("videos");
  return Array.isArray(videos) ? videos : [];
}

async function addProfiles(newProfiles) {
  const existingProfiles = await getProfiles();
  const existingKeys = new Set(
    existingProfiles
      .map((p) => (p?.username ? String(p.username).toLowerCase() : ""))
      .filter(Boolean)
  );

  const dedupedNew = [];
  for (const profile of Array.isArray(newProfiles) ? newProfiles : []) {
    const username = profile?.username ? String(profile.username) : "";
    const key = username.toLowerCase();
    if (!key) continue;
    if (existingKeys.has(key)) continue;

    existingKeys.add(key);
    dedupedNew.push(profile);
  }

  const merged = existingProfiles.concat(dedupedNew);
  await storageSet({ profiles: merged });
  await updateMetadata({ totalProfiles: merged.length });
}

async function addVideos(newVideos) {
  const existingVideos = await getVideos();
  const existingKeys = new Set(
    existingVideos
      .map((v) => (v?.video_url ? String(v.video_url) : ""))
      .filter(Boolean)
  );

  const dedupedNew = [];
  for (const video of Array.isArray(newVideos) ? newVideos : []) {
    const key = video?.video_url ? String(video.video_url) : "";
    if (!key) continue;
    if (existingKeys.has(key)) continue;

    existingKeys.add(key);
    dedupedNew.push(video);
  }

  const merged = existingVideos.concat(dedupedNew);
  await storageSet({ videos: merged });
  await updateMetadata({ totalVideos: merged.length });
}

async function clearProfiles() {
  await storageSet({ profiles: [] });
  await updateMetadata({ totalProfiles: 0 });
}

async function clearVideos() {
  await storageSet({ videos: [] });
  await updateMetadata({ totalVideos: 0 });
}

async function clearAll() {
  const { firstRun } = await storageGet("firstRun");
  const reset = { ...DEFAULT_STORAGE, firstRun: !!firstRun };
  await storageSet(reset);
}

async function updateMetadata(updates) {
  const { metadata } = await storageGet("metadata");
  const current = metadata && typeof metadata === "object" ? metadata : {};
  await storageSet({ metadata: { ...current, ...(updates || {}) } });
}

async function getSettings() {
  const { settings } = await storageGet("settings");
  return settings && typeof settings === "object" ? settings : { ...DEFAULT_STORAGE.settings };
}

async function updateSettings(updates) {
  const current = await getSettings();
  await storageSet({ settings: { ...current, ...(updates || {}) } });
}

async function isFirstRun() {
  const { firstRun } = await storageGet("firstRun");
  return firstRun !== false;
}

async function markFirstRunComplete() {
  await storageSet({ firstRun: false });
}
