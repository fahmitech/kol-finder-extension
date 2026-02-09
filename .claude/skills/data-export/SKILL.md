# KOL Data Export Skill

Use this skill when implementing CSV export and data formatting features.

## Scope

This skill covers:
- CSV generation and formatting
- Multi-format export (profiles, videos, hashtags)
- Data cleaning and normalization
- Excel/Google Sheets compatibility
- UTF-8 encoding for international characters
- Download triggers

## Core Principles

1. **Clean Data**: Remove duplicates, validate fields
2. **User-Friendly Formats**: Headers match user expectations
3. **Excel Compatible**: Proper escaping, UTF-8 BOM
4. **Multiple Formats**: Profiles, videos, hashtag analysis
5. **Sortable Columns**: Numeric data as numbers, not text

## CSV Generation Basics

### Core CSV Functions

```javascript
/**
 * Escape value for CSV format.
 * @param {any} value - Value to escape
 * @returns {string} Escaped CSV value
 */
function escapeCSV(value) {
  if (value == null || value === undefined) {
    return '';
  }
  
  const str = String(value);
  
  // Check if escaping needed
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    // Wrap in quotes and escape internal quotes
    return `"${str.replace(/"/g, '""')}"`;
  }
  
  return str;
}

/**
 * Convert array of objects to CSV string.
 * @param {Object[]} data - Array of data objects
 * @param {string[]} headers - Column headers
 * @param {Function} rowMapper - Function to map object to row array
 * @returns {string} CSV string
 */
function arrayToCSV(data, headers, rowMapper) {
  // Header row
  const headerRow = headers.map(h => escapeCSV(h)).join(',');
  
  // Data rows
  const dataRows = data.map(item => {
    const row = rowMapper(item);
    return row.map(v => escapeCSV(v)).join(',');
  });
  
  // Combine with newlines
  return [headerRow, ...dataRows].join('\n');
}

/**
 * Trigger CSV download in browser.
 * @param {string} csvContent - CSV content string
 * @param {string} filename - Download filename
 */
function downloadCSV(csvContent, filename) {
  // Add UTF-8 BOM for Excel compatibility
  const BOM = '\uFEFF';
  const content = BOM + csvContent;
  
  // Create blob
  const blob = new Blob([content], { 
    type: 'text/csv;charset=utf-8;' 
  });
  
  // Create download link
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  
  // Trigger download
  document.body.appendChild(link);
  link.click();
  
  // Cleanup
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
```

## Profile CSV Export

### Standard Profile Format

```javascript
/**
 * Export profiles to CSV.
 * @param {Object[]} profiles - Array of profile objects
 * @param {string} platform - 'tiktok' or 'instagram' (optional)
 * @returns {void} Triggers download
 */
function exportProfilesToCSV(profiles, platform = null) {
  if (!profiles || profiles.length === 0) {
    alert('No profiles to export');
    return;
  }
  
  // Filter by platform if specified
  const data = platform 
    ? profiles.filter(p => p.platform === platform)
    : profiles;
  
  if (data.length === 0) {
    alert(`No ${platform || ''} profiles found`);
    return;
  }
  
  // Define headers
  const headers = [
    'Username',
    'Display Name',
    'Followers',
    'Bio',
    'Profile URL',
    'Verified',
    'Platform',
    'Scraped Date'
  ];
  
  // Map to rows
  const rowMapper = (profile) => [
    profile.username,
    profile.display_name,
    profile.followers,
    profile.bio || '',
    profile.url,
    profile.verified ? 'Yes' : 'No',
    profile.platform,
    formatDate(profile.scraped_at)
  ];
  
  // Generate CSV
  const csv = arrayToCSV(data, headers, rowMapper);
  
  // Generate filename
  const timestamp = new Date().toISOString().split('T')[0];
  const platformSuffix = platform ? `_${platform}` : '';
  const filename = `kol_profiles${platformSuffix}_${timestamp}.csv`;
  
  // Download
  downloadCSV(csv, filename);
}
```

### Profile Format with Engagement Metrics

```javascript
/**
 * Export profiles with calculated engagement metrics.
 * @param {Object[]} profiles - Array of profile objects
 */
function exportProfilesWithMetrics(profiles) {
  const headers = [
    'Username',
    'Display Name',
    'Followers',
    'Follower Tier',
    'Bio',
    'Profile URL',
    'Verified',
    'Platform',
    'Scraped Date'
  ];
  
  const rowMapper = (profile) => {
    const tier = getFollowerTier(profile.followers);
    
    return [
      profile.username,
      profile.display_name,
      profile.followers,
      tier,
      profile.bio || '',
      profile.url,
      profile.verified ? 'Yes' : 'No',
      profile.platform,
      formatDate(profile.scraped_at)
    ];
  };
  
  const csv = arrayToCSV(profiles, headers, rowMapper);
  const timestamp = new Date().toISOString().split('T')[0];
  downloadCSV(csv, `kol_profiles_with_metrics_${timestamp}.csv`);
}

/**
 * Categorize followers into tiers.
 * @param {number} followers - Follower count
 * @returns {string} Tier label
 */
function getFollowerTier(followers) {
  if (followers >= 1000000) return 'Mega (1M+)';
  if (followers >= 100000) return 'Macro (100K-1M)';
  if (followers >= 10000) return 'Mid (10K-100K)';
  if (followers >= 1000) return 'Micro (1K-10K)';
  return 'Nano (<1K)';
}
```

## Video CSV Export

### Standard Video Format

```javascript
/**
 * Export videos to CSV.
 * @param {Object[]} videos - Array of video objects
 */
function exportVideosToCSV(videos) {
  if (!videos || videos.length === 0) {
    alert('No videos to export');
    return;
  }
  
  const headers = [
    'Creator Username',
    'Creator Name',
    'Video URL',
    'Video ID',
    'Likes',
    'Comments',
    'Views',
    'Caption',
    'Hashtags',
    'Upload Date',
    'Search Query',
    'Search Tab',
    'Profile URL',
    'Verified',
    'Scraped Date'
  ];
  
  const rowMapper = (video) => [
    video.username,
    video.display_name,
    video.video_url,
    video.video_id,
    video.likes || 0,
    video.comments || 0,
    video.views || 0,
    video.caption || '',
    video.hashtags ? video.hashtags.join(', ') : '',
    video.upload_date || '',
    video.search_query || '',
    video.search_tab || '',
    video.profile_url || '',
    video.verified ? 'Yes' : 'No',
    formatDate(video.scraped_at)
  ];
  
  const csv = arrayToCSV(videos, headers, rowMapper);
  const timestamp = new Date().toISOString().split('T')[0];
  downloadCSV(csv, `kol_videos_${timestamp}.csv`);
}
```

### Video Format with Engagement Rate

```javascript
/**
 * Export videos with calculated engagement rate.
 * @param {Object[]} videos - Array of video objects
 */
function exportVideosWithEngagement(videos) {
  const headers = [
    'Creator Username',
    'Creator Name',
    'Video URL',
    'Likes',
    'Comments',
    'Views',
    'Engagement Rate',
    'Caption',
    'Hashtags',
    'Upload Date',
    'Profile URL',
    'Verified'
  ];
  
  const rowMapper = (video) => {
    const engagement = calculateEngagementRate(video);
    
    return [
      video.username,
      video.display_name,
      video.video_url,
      video.likes || 0,
      video.comments || 0,
      video.views || 0,
      engagement,
      video.caption || '',
      video.hashtags ? video.hashtags.join(', ') : '',
      video.upload_date || '',
      video.profile_url || '',
      video.verified ? 'Yes' : 'No'
    ];
  };
  
  const csv = arrayToCSV(videos, headers, rowMapper);
  const timestamp = new Date().toISOString().split('T')[0];
  downloadCSV(csv, `kol_videos_engagement_${timestamp}.csv`);
}

/**
 * Calculate engagement rate for video.
 * @param {Object} video - Video object
 * @returns {string} Engagement rate as percentage
 */
function calculateEngagementRate(video) {
  const views = video.views || 0;
  if (views === 0) return '0%';
  
  const engagements = (video.likes || 0) + (video.comments || 0);
  const rate = (engagements / views) * 100;
  
  return `${rate.toFixed(2)}%`;
}
```

## Hashtag Analysis Export

### Hashtag Frequency Analysis

```javascript
/**
 * Extract and analyze hashtags from videos.
 * @param {Object[]} videos - Array of video objects
 * @returns {Object[]} Array of hashtag statistics
 */
function analyzeHashtags(videos) {
  const hashtagMap = new Map();
  
  videos.forEach(video => {
    if (video.hashtags) {
      video.hashtags.forEach(tag => {
        if (!hashtagMap.has(tag)) {
          hashtagMap.set(tag, {
            hashtag: tag,
            count: 0,
            totalLikes: 0,
            totalViews: 0,
            creators: new Set()
          });
        }
        
        const stats = hashtagMap.get(tag);
        stats.count++;
        stats.totalLikes += video.likes || 0;
        stats.totalViews += video.views || 0;
        stats.creators.add(video.username);
      });
    }
  });
  
  // Convert to array and calculate averages
  return Array.from(hashtagMap.values())
    .map(stats => ({
      hashtag: stats.hashtag,
      count: stats.count,
      avgLikes: Math.round(stats.totalLikes / stats.count),
      avgViews: Math.round(stats.totalViews / stats.count),
      uniqueCreators: stats.creators.size
    }))
    .sort((a, b) => b.count - a.count); // Sort by frequency
}

/**
 * Export hashtag analysis to CSV.
 * @param {Object[]} videos - Array of video objects
 */
function exportHashtagAnalysis(videos) {
  const hashtags = analyzeHashtags(videos);
  
  if (hashtags.length === 0) {
    alert('No hashtags found in videos');
    return;
  }
  
  const headers = [
    'Hashtag',
    'Video Count',
    'Avg Likes',
    'Avg Views',
    'Unique Creators'
  ];
  
  const rowMapper = (tag) => [
    `#${tag.hashtag}`,
    tag.count,
    tag.avgLikes,
    tag.avgViews,
    tag.uniqueCreators
  ];
  
  const csv = arrayToCSV(hashtags, headers, rowMapper);
  const timestamp = new Date().toISOString().split('T')[0];
  downloadCSV(csv, `hashtag_analysis_${timestamp}.csv`);
}
```

## Data Cleaning

### Deduplication

```javascript
/**
 * Remove duplicate profiles by username.
 * @param {Object[]} profiles - Array of profiles
 * @returns {Object[]} Deduplicated profiles
 */
function deduplicateProfiles(profiles) {
  const seen = new Set();
  const unique = [];
  
  profiles.forEach(profile => {
    const key = `${profile.platform}:${profile.username}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(profile);
    }
  });
  
  return unique;
}

/**
 * Remove duplicate videos by video URL.
 * @param {Object[]} videos - Array of videos
 * @returns {Object[]} Deduplicated videos
 */
function deduplicateVideos(videos) {
  const seen = new Set();
  const unique = [];
  
  videos.forEach(video => {
    if (!seen.has(video.video_url)) {
      seen.add(video.video_url);
      unique.push(video);
    }
  });
  
  return unique;
}
```

### Data Validation

```javascript
/**
 * Clean and validate profile data before export.
 * @param {Object[]} profiles - Array of profiles
 * @returns {Object[]} Cleaned profiles
 */
function cleanProfiles(profiles) {
  return profiles
    .filter(p => p.username && p.username.length > 0) // Must have username
    .map(profile => ({
      ...profile,
      username: profile.username.trim(),
      display_name: profile.display_name?.trim() || profile.username,
      followers: Math.max(0, profile.followers || 0),
      bio: profile.bio?.trim() || '',
      url: profile.url || '',
      verified: !!profile.verified,
      platform: profile.platform?.toLowerCase() || 'unknown',
      scraped_at: profile.scraped_at || new Date().toISOString()
    }));
}
```

## Formatting Helpers

### Date Formatting

```javascript
/**
 * Format ISO date for CSV export.
 * @param {string} isoDate - ISO date string
 * @returns {string} Formatted date
 */
function formatDate(isoDate) {
  if (!isoDate) return '';
  
  try {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (error) {
    return isoDate;
  }
}

/**
 * Format ISO date with time.
 * @param {string} isoDate - ISO date string
 * @returns {string} Formatted date and time
 */
function formatDateTime(isoDate) {
  if (!isoDate) return '';
  
  try {
    const date = new Date(isoDate);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return isoDate;
  }
}
```

### Number Formatting

```javascript
/**
 * Format large numbers with thousand separators.
 * @param {number} num - Number to format
 * @returns {string} Formatted number
 */
function formatNumber(num) {
  if (typeof num !== 'number') return '0';
  return num.toLocaleString('en-US');
}

/**
 * Format number as compact notation (1.2K, 3.4M).
 * @param {number} num - Number to format
 * @returns {string} Compact notation
 */
function formatCompact(num) {
  if (typeof num !== 'number') return '0';
  
  if (num >= 1000000000) return `${(num / 1000000000).toFixed(1)}B`;
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  
  return num.toString();
}
```

## Multi-Format Export UI

### Popup UI Integration

```javascript
/**
 * Setup export buttons in popup.
 */
function setupExportButtons() {
  // Profile export button
  document.getElementById('exportProfilesBtn').addEventListener('click', async () => {
    const { profiles } = await chrome.storage.local.get('profiles');
    
    if (!profiles || profiles.length === 0) {
      alert('No profiles to export. Start scraping first!');
      return;
    }
    
    const cleaned = cleanProfiles(profiles);
    const unique = deduplicateProfiles(cleaned);
    
    exportProfilesToCSV(unique);
  });
  
  // Video export button
  document.getElementById('exportVideosBtn').addEventListener('click', async () => {
    const { videos } = await chrome.storage.local.get('videos');
    
    if (!videos || videos.length === 0) {
      alert('No videos to export. Scrape TikTok Top/Videos tab first!');
      return;
    }
    
    const unique = deduplicateVideos(videos);
    exportVideosToCSV(unique);
  });
  
  // Hashtag analysis button
  document.getElementById('exportHashtagsBtn').addEventListener('click', async () => {
    const { videos } = await chrome.storage.local.get('videos');
    
    if (!videos || videos.length === 0) {
      alert('No videos to export. Scrape TikTok Top/Videos tab first!');
      return;
    }
    
    exportHashtagAnalysis(videos);
  });
}

// Call on popup load
document.addEventListener('DOMContentLoaded', setupExportButtons);
```

## Advanced Export Options

### Filtered Exports

```javascript
/**
 * Export profiles filtered by follower range.
 * @param {number} minFollowers - Minimum follower count
 * @param {number} maxFollowers - Maximum follower count (optional)
 */
async function exportFilteredProfiles(minFollowers, maxFollowers = Infinity) {
  const { profiles } = await chrome.storage.local.get('profiles');
  
  const filtered = profiles.filter(p => 
    p.followers >= minFollowers && p.followers <= maxFollowers
  );
  
  if (filtered.length === 0) {
    alert(`No profiles found with ${minFollowers}-${maxFollowers} followers`);
    return;
  }
  
  exportProfilesToCSV(filtered);
}

/**
 * Export verified profiles only.
 */
async function exportVerifiedProfiles() {
  const { profiles } = await chrome.storage.local.get('profiles');
  const verified = profiles.filter(p => p.verified);
  
  if (verified.length === 0) {
    alert('No verified profiles found');
    return;
  }
  
  exportProfilesToCSV(verified);
}
```

### Sorted Exports

```javascript
/**
 * Export profiles sorted by followers (descending).
 */
async function exportProfilesByFollowers() {
  const { profiles } = await chrome.storage.local.get('profiles');
  
  const sorted = [...profiles].sort((a, b) => b.followers - a.followers);
  exportProfilesToCSV(sorted);
}

/**
 * Export videos sorted by engagement.
 */
async function exportVideosByEngagement() {
  const { videos } = await chrome.storage.local.get('videos');
  
  const sorted = [...videos].sort((a, b) => {
    const engA = (a.likes || 0) + (a.comments || 0);
    const engB = (b.likes || 0) + (b.comments || 0);
    return engB - engA;
  });
  
  exportVideosToCSV(sorted);
}
```

## Testing Checklist

When implementing CSV export:

- [ ] Test with special characters (quotes, commas, newlines in bio)
- [ ] Test with international characters (Chinese, Arabic, emoji)
- [ ] Test with empty/missing fields
- [ ] Test with large datasets (500+ profiles)
- [ ] Verify Excel opens CSV correctly (UTF-8 encoding)
- [ ] Verify Google Sheets imports correctly
- [ ] Check column alignment (numbers vs text)
- [ ] Verify deduplication works
- [ ] Test filtered exports
- [ ] Check filename generation (valid, descriptive)

## Common Issues & Solutions

### Issue: Excel shows garbled characters
**Solution:** Add UTF-8 BOM (`\uFEFF`) at start of CSV

### Issue: Numbers treated as text in Excel
**Solution:** Don't wrap numbers in quotes, use raw numbers

### Issue: Newlines break CSV structure
**Solution:** Properly escape fields with newlines using quotes

### Issue: Large CSVs crash browser
**Solution:** Export in chunks if >1000 rows

### Issue: Special characters lost
**Solution:** Use `charset=utf-8` in blob type

## Usage Example

```javascript
// Complete export flow
async function exportAllData() {
  // Load data from storage
  const { profiles, videos } = await chrome.storage.local.get(['profiles', 'videos']);
  
  // Clean and deduplicate
  const cleanProfiles = cleanProfiles(profiles || []);
  const uniqueProfiles = deduplicateProfiles(cleanProfiles);
  const uniqueVideos = deduplicateVideos(videos || []);
  
  // Export profiles
  if (uniqueProfiles.length > 0) {
    exportProfilesToCSV(uniqueProfiles);
  }
  
  // Export videos
  if (uniqueVideos.length > 0) {
    exportVideosToCSV(uniqueVideos);
  }
  
  // Export hashtag analysis
  if (uniqueVideos.length > 0) {
    exportHashtagAnalysis(uniqueVideos);
  }
}
```
