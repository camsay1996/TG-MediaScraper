# TG Media Saver

![Downloads](https://img.shields.io/github/downloads-pre/camsay1996/TG-MediaScraper/total)

A Chrome extension for saving photos and videos from Telegram Web, one at a time or as a ZIP.

> **Beta: `0.3.0-beta.2`.** Telegram Web updates can change the page and break media detection or downloading.

## Features

- **Chat scanner:** collects the photos and videos you select in Telegram Web K, shows thumbnails and scan progress, and saves them as a ZIP.
- **Per-item download button:** appears in the media viewer and stories, including for media Telegram marks as restricted. Based on [Telegram Media Downloader](https://github.com/Neet-Nestor/Telegram-Media-Downloader) 2.02.

## Supported versions

| Telegram Web | Address | Chat scanner | Per-item button |
| --- | --- | :---: | :---: |
| Web K | `web.telegram.org/k/`, `webk.telegram.org` | ✅ | ✅ |
| Web A | `web.telegram.org/a/`, `webz.telegram.org` | ❌ | ✅ |

## Installation

1. Download `TG-MediaScraper-0.3.0-beta.2.zip` from the [beta release](https://github.com/camsay1996/TG-MediaScraper/releases/tag/v0.3.0-beta.2) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the extracted folder.
4. Open or reload Telegram Web.

### Updating

Extensions loaded this way don’t update automatically. Download the new ZIP, replace the files in the same folder, click the reload icon on `chrome://extensions`, then refresh Telegram Web.

## Beta 2 changes

- Improved long chat scans with scroll recovery and continued loading of older history until the requested media limit or the oldest available message.
- Added scan progress, media thumbnails, and **Clear all**.
- Fixed ZIP downloads searching in the wrong history direction after a scan.
- Added a browser-storage download fallback when the save-location picker is unavailable.

## Usage

### Download selected media as a ZIP

1. In Telegram Web K, open a chat at the newest message you want to include.
2. Press **Scan chat**.
3. Choose the media you want.
4. Press **Download ZIP**, and keep the tab visible while it runs.

Scanning runs asynchronously so the Telegram page remains responsive. It moves through older history and stops only when it reaches the requested media limit or confirms the oldest history is loaded. It leaves the chat at the scanned position so **Download ZIP** can locate the selected items. If the browser has no save-location picker, the ZIP is downloaded using temporary browser storage. You can stop a scan or use **Clear all** to remove its results.

The scanner opens each selected item in Telegram’s viewer and reads its loaded media URL. If the viewer or media doesn’t load, that item can fail, so check the status in the panel.

### Download a single item

Open a photo, video, story or supported media viewer and click its download button. For restricted media in Web K, the bundled downloader uses its own fetch method instead of Telegram’s download action.

## Reporting problems

Please [open an issue](https://github.com/camsay1996/TG-MediaScraper/issues) with:

- the Telegram Web version (K or A)
- the exact error shown in the extension panel

## Responsible use

Download only media you’re authorized to keep, and follow channel rules and applicable laws. This project is not affiliated with Telegram.

## License and credits

The combined extension is distributed under [GNU GPL-3.0](./LICENSE). The original MIT notice for the earlier TG Media Saver code is kept in [LICENSE-MIT](./LICENSE-MIT).

The bundled [`telegram-media-downloader.js`](./telegram-media-downloader.js) is by Nestor Qin. It keeps its upstream GPL-3.0 header and is modified so restricted media in Web K uses its fetch fallback instead of Telegram’s native control.
