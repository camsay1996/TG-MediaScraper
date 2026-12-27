# TG Media Saver

![Release](https://img.shields.io/github/v/release/camsay1996/TG-MediaScraper?include_prereleases)
![Downloads](https://img.shields.io/github/downloads-pre/camsay1996/TG-MediaScraper/total)
![Stars](https://img.shields.io/github/stars/camsay1996/TG-MediaScraper?style=flat)
![License](https://img.shields.io/badge/license-GPL--3.0-blue)

A Chrome extension for saving photos, videos, and audio from Telegram Web, one at a time or as a ZIP.

> **Beta: `0.3.0-beta.3`.** Telegram Web updates can change the page and break media detection or downloading.

## Features

- **Chat scanner:** collects the photos, videos, and audio/voice messages you select in Telegram Web K, shows thumbnails and scan progress, and saves them as a ZIP.
- **Collapsible sidebar:** minimizes to a small right-edge icon so Telegram controls remain accessible, then opens with one click.
- **Per-item download button:** appears in the media viewer and stories, including for media Telegram marks as restricted. Based on [Telegram Media Downloader](https://github.com/Neet-Nestor/Telegram-Media-Downloader) 2.02.

## Supported versions

| Telegram Web | Address | Chat scanner | Per-item button |
| --- | --- | :---: | :---: |
| Web K | `web.telegram.org/k/`, `webk.telegram.org` | ✅ | ✅ |
| Web A | `web.telegram.org/a/`, `webz.telegram.org` | ❌ | ✅ |

## Installation

1. Download `TG-MediaScraper-0.3.0-beta.3.zip` from the [beta release](https://github.com/camsay1996/TG-MediaScraper/releases/tag/v0.3.0-beta.3) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the extracted folder.
4. Open or reload Telegram Web.

### Updating

Extensions loaded this way don’t update automatically. Download the new ZIP, replace the files in the same folder, click the reload icon on `chrome://extensions`, then refresh Telegram Web.

## Screenshots
<img width="1543" height="905" alt="image" src="https://github.com/user-attachments/assets/e41738cd-9363-43e3-aba8-ca053cca8a78" />


## Beta 2 changes

- Improved long chat scans with scroll recovery and continued loading of older history until the requested media limit or the oldest available message.
- Added scan progress, media thumbnails, and **Clear all**.
- Fixed ZIP downloads searching in the wrong history direction after a scan.
- Added a browser-storage download fallback when the save-location picker is unavailable.

## Beta 3 changes

- Added scanning and ZIP download support for Telegram audio and voice messages, including `.ogg` voice clips.
- Improved large ZIP runs with per-item retries, a second history-direction pass for unlocated selections, and clearer failure details.
- Improved discovery of smaller media previews.
- Reworked the panel as a modern collapsible sidebar with a right-edge restore icon; it starts minimized so Telegram content remains accessible.

## Usage

### Download selected media as a ZIP

1. In Telegram Web K, open a chat at the newest message you want to include.
2. Press **Scan chat**.
3. Choose the media you want.
4. Press **Download ZIP**, and keep the tab visible while it runs.

Scanning runs asynchronously so the Telegram page remains responsive. It moves through older history and stops only when it reaches the requested media limit or confirms the oldest history is loaded. It leaves the chat at the scanned position so **Download ZIP** can locate the selected items. If the browser has no save-location picker, the ZIP is downloaded using temporary browser storage. You can stop a scan or use **Clear all** to remove its results.

The scanner opens each selected item in Telegram’s viewer and reads its loaded media URL. If the viewer or media doesn’t load, that item can fail, so check the status in the panel.

Select **Audio** to include Telegram audio/voice messages in the ZIP; voice clips are saved as `.ogg` when Telegram provides the audio MIME type.

### Download a single item

Open a photo, video, story or supported media viewer and click its download button. For restricted media in Web K, the bundled downloader uses its own fetch method instead of Telegram’s download action.

## Reporting problems

Please [open an issue](https://github.com/camsay1996/TG-MediaScraper/issues) with:

- the Telegram Web version (K or A)
- the exact error shown in the extension panel

## Responsible use

Download only media you’re authorized to keep, and follow channel rules and applicable laws. This project is not affiliated with Telegram.

## Connect with me

[Website](https://camsay1996.github.io/) ·
[Facebook](https://www.facebook.com/mikehacker182) ·
[Instagram](https://www.instagram.com/mikehacker182) ·
[X](https://x.com/mikehacker182) ·
[Telegram](https://t.me/mikehacker182) ·
[Reddit](https://www.reddit.com/user/mikehacker182) ·
[Discord](https://discord.com/users/212866553476153348)

## License and credits

The combined extension is distributed under [GNU GPL-3.0](./LICENSE). The original MIT notice for the earlier TG Media Saver code is kept in [LICENSE-MIT](./LICENSE-MIT).

The bundled [`telegram-media-downloader.js`](./telegram-media-downloader.js) is by Nestor Qin. It keeps its upstream GPL-3.0 header and is modified so restricted media in Web K uses its fetch fallback instead of Telegram’s native control.
