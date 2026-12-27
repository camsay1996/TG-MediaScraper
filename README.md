# TG Media Saver

**Beta release: 0.3.0-beta.1**

TG Media Saver is a Chrome extension for downloading Telegram media. It combines:

- A chat scanner that collects selected photos and videos from Telegram Web K and saves them in a ZIP.
- Per-item download buttons, based on [Telegram Media Downloader](https://github.com/Neet-Nestor/Telegram-Media-Downloader) 2.02, for media in the viewer and stories, including media Telegram marks as restricted.

## Install
1. Download and unzip `TG-MediaScraper-0.3.0-beta.1.zip` from the [GitHub beta release](https://github.com/camsay1996/TG-MediaScraper/releases/tag/v0.3.0-beta.1).
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the extracted extension folder.
4. Open or reload Telegram Web.

## Use
### Download selected media as a ZIP

On Telegram Web K, open a chat at the newest message you want, press **Scan chat**, choose the media to include, then press **Download ZIP**. Keep the tab visible while it runs.

The scanner opens each selected item in Telegram's viewer and reads its loaded media URL. If the viewer or media source does not load, that item can fail; check the status shown in the panel.

### Download one item

Open a photo, video, story, or supported media viewer and use its download button. For Telegram Web K media Telegram marks as restricted, the bundled downloader uses its own media-fetch fallback rather than Telegram's native download action.

The extension supports Telegram Web K at `web.telegram.org/k/` and `webk.telegram.org/`. The per-item downloader also supports Telegram Web A at `web.telegram.org/a/` and `webz.telegram.org/`.

## Beta notes

- This is a beta. Telegram Web updates can change its page structure and affect media detection or downloading.
- Download only media you are authorized to keep and follow applicable channel rules and laws.
- Report problems with the affected Telegram Web version and the exact error shown in the extension panel.

## Licensing

The combined extension is distributed under GNU GPL-3.0; see [LICENSE](./LICENSE). The original MIT license notice for the pre-existing TG Media Saver code is retained in [LICENSE-MIT](./LICENSE-MIT). The bundled [Telegram Media Downloader](./telegram-media-downloader.js) is by Nestor Qin, retains its upstream GPL-3.0 header, and is modified so WebK restricted media uses its fetch fallback instead of Telegram's native control.
