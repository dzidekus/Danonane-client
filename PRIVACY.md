# Privacy Policy

**Last updated: December 21, 2026**

This policy describes what Danonane Client does with data when you use the userscript on [survev.io](https://survev.io/). The client is a community project and does not require a Danonane account.

## Data stored in your browser

The client saves settings, preferences, and some game-related caches in your browser's local storage. Replays, wallpapers, custom sounds, and other uploaded assets are stored in IndexedDB. Playlist details and emote preferences may also be part of your saved settings.

This data stays in your browser unless you choose to export or share it, or use an online feature described below. Clearing survev.io site data in your browser may remove it. Uninstalling the userscript may not clear data already saved by the site.

## Network requests and optional features

- **Loader:** The recommended loader downloads the current client script from GitHub when you open survev.io. GitHub may receive standard connection information, such as your IP address.
- **Update check:** If enabled, the client checks GitHub for the latest script version at most once every 24 hours. The check requests the script header; you can turn it off in Settings.
- **Music:** Music search and playback may contact third-party services, including YouTube, Piped, noembed, and the configured YouTube search API. These services may receive search terms, video IDs, or standard connection information. Their own privacy policies apply.
- **Chess and emote sharing:** These optional online features connect to public MQTT relays. They exchange the identifiers, room or match information, presence, and feature messages needed to connect players. When you use emote sharing, selected custom emote audio may be sent to other participants in the same channel. Do not use private or sensitive information as a room code or share content you do not want others in that channel to receive.
- **Gameplay:** The client runs on survev.io and works with the game's page and network data to provide its features. Your use of the game is also subject to the game's own privacy practices.

Danonane does not operate a service to collect your settings or replays. Third-party services process information under their own policies, which may change independently of this project.

## Sharing and controls

Settings exports include your saved settings, so review them before sharing. Diagnostics are designed to omit some private details, but review copied text before posting it. You can disable the update check, avoid optional online features, or remove locally saved data through your browser's site-data settings.

This document describes the current client in plain language and is not legal advice. For questions or corrections, open an issue in the [project repository](https://github.com/dzidekus/Danonane-client/issues); do not include private information in a public issue.
