# KOL Finder - Chrome Extension

A Chrome extension to extract Key Opinion Leader (KOL) information from various social media platforms and websites.

## Features

- 🎯 Extract KOL information from multiple platforms:
  - Twitter/X
  - LinkedIn
  - Instagram
  - YouTube
  - TikTok
  - Generic websites (via meta tags)

- 📊 Data extraction includes:
  - Username/Display name
  - Bio/Description
  - Follower/Subscriber counts
  - Location
  - Website/Social links
  - And more platform-specific information

- 💾 Local data storage
- 📥 Export to JSON
- 📋 Copy to clipboard
- 🔄 Auto-extraction capability (optional)
- 📜 History tracking (last 100 extractions)

## Installation

### Development Mode

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select the `kol-finder` directory

### Production (Chrome Web Store)

_Coming soon_

## Usage

1. Navigate to a social media profile or website
2. Click the KOL Finder extension icon in your browser toolbar
3. Click "Extract KOL Info" button
4. View the extracted information in the popup
5. Optionally:
   - Export data as JSON file
   - Copy data to clipboard
   - Clear stored data

## Supported Platforms

| Platform | Profile Data | Metrics | Additional Info |
|----------|-------------|---------|-----------------|
| Twitter/X | ✅ Username, Bio | ✅ Followers, Following | ✅ Location, Join Date |
| LinkedIn | ✅ Name, Headline | ✅ Connections | ✅ About Section |
| Instagram | ✅ Username, Bio | ✅ Posts, Followers, Following | |
| YouTube | ✅ Channel Name | ✅ Subscribers, Videos | ✅ Description |
| TikTok | ✅ Username, Display Name | ✅ Followers, Following, Likes | ✅ Bio |
| Generic | ✅ Meta Tags | | ✅ Emails, Social Links |

## Project Structure

```
kol-finder/
├── manifest.json       # Extension configuration
├── popup.html          # Extension popup UI
├── popup.js           # Popup functionality
├── content.js         # Content script for page extraction
├── background.js      # Background service worker
├── styles.css         # Popup styling
├── icons/             # Extension icons (to be added)
└── README.md          # This file
```

## Development

### Adding New Platform Support

1. Add platform detection in `detectPlatform()` function
2. Create extraction function (e.g., `extractPlatformData()`)
3. Add selectors for platform-specific elements
4. Test on actual platform pages

### Customization

- Modify `manifest.json` to change permissions or add new features
- Edit `styles.css` to customize the UI appearance
- Extend extraction logic in `content.js` for additional data points

## Permissions

This extension requires:
- `activeTab` - To access current tab information
- `storage` - To save extracted data locally
- `scripting` - To inject content scripts
- `<all_urls>` - To work on all websites

## Privacy

- All data is stored locally in your browser
- No data is sent to external servers
- You have full control over data retention and deletion

## Roadmap

- [ ] Add extension icons
- [ ] Implement settings page
- [ ] Add bulk extraction capability
- [ ] Export to CSV format
- [ ] Add filtering and search in history
- [ ] Support for more platforms (Facebook, Pinterest, etc.)
- [ ] Data visualization dashboard
- [ ] Browser sync support

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Built with ❤️ for KOL research and social media analytics
