const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = (s, root = document) => root.querySelector(s);
let running = false;

const panel = document.createElement('div');
panel.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:99999;width:min(320px,calc(100vw - 36px));color:#eef5ff;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif';
const ui = panel.attachShadow({ mode: 'open' });
ui.innerHTML = `<style>
:host{all:initial}
*{box-sizing:border-box}
#ms{padding:16px;border:1px solid #ffffff1a;border-radius:18px;background:linear-gradient(155deg,#202f41f5,#111b29f7);box-shadow:0 16px 48px #0008,0 2px 8px #0005;backdrop-filter:blur(16px);color:#eef5ff}
header{display:flex;align-items:center;gap:11px;margin-bottom:16px}
.logo{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:linear-gradient(140deg,#59b4ff,#3479ed);font-size:13px;font-weight:800;letter-spacing:.3px;box-shadow:0 5px 16px #3788f255}
.heading{display:flex;flex:1;flex-direction:column;gap:2px}
.heading strong{font-size:15px;letter-spacing:.1px}
.heading small{color:#91a5bd;font-size:11px}
.badge{padding:4px 8px;border:1px solid #ffffff12;border-radius:999px;color:#a8bdd3;font-size:10px}
.options{display:flex;gap:9px;margin-bottom:12px}
.option{display:flex;flex:1;align-items:center;gap:8px;padding:10px;border:1px solid #ffffff12;border-radius:12px;background:#ffffff08;color:#dce8f6;cursor:pointer}
.option input{width:16px;height:16px;margin:0;accent-color:#58aaff}
.limit{display:flex;align-items:center;gap:8px;margin-bottom:14px;color:#a9bbcf;font-size:12px}
.limit input{width:76px;padding:7px 8px;border:1px solid #ffffff1a;border-radius:8px;background:#0b1420;color:#fff;font:inherit;font-size:13px}
.limit input:focus{outline:2px solid #58aaff66;border-color:#58aaff}
.counts{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:12px}
.count{display:flex;align-items:center;justify-content:space-between;padding:9px 11px;border:1px solid #ffffff10;border-radius:11px;background:#0c1622aa;color:#9eb2c8;font-size:12px}
.count strong{color:#f3f8ff;font-size:15px}
button{width:100%;min-height:40px;margin-top:8px;border:0;border-radius:11px;font:600 13px system-ui;cursor:pointer;transition:transform .15s,filter .15s,background .15s}
button:not(:disabled):hover{filter:brightness(1.08);transform:translateY(-1px)}
button:focus-visible{outline:2px solid #b6dcff;outline-offset:2px}
button:disabled{opacity:.42;cursor:not-allowed}
.primary{background:linear-gradient(120deg,#4ca9ff,#3580f0);color:#fff;box-shadow:0 6px 18px #3580f044}
.secondary{border:1px solid #ffffff15;background:#ffffff0d;color:#e5effb}
#ms-status{min-height:34px;margin:12px 1px 0;color:#aebfd2;font-size:11px;line-height:1.45;overflow-wrap:anywhere}
@media(max-width:480px){#ms{padding:13px;border-radius:15px}.badge{display:none}}
</style>
<section id="ms" aria-label="Telegram Media Saver">
  <header>
    <span class="logo" aria-hidden="true">TG</span>
    <span class="heading"><strong>Media Saver</strong><small>Photos and videos from this chat</small></span>
    <span class="badge">TELEGRAM</span>
  </header>
  <div class="options">
    <label class="option"><input type="checkbox" id="ms-photo" checked><span>Photos</span></label>
    <label class="option"><input type="checkbox" id="ms-video" checked><span>Videos</span></label>
  </div>
  <label class="limit">Scan up to <input type="number" id="ms-max" value="500" min="1" step="1"><span>files</span></label>
  <div class="counts" aria-live="polite">
    <div class="count"><span>Photos</span><strong id="ms-photo-count">0</strong></div>
    <div class="count"><span>Videos</span><strong id="ms-video-count">0</strong></div>
  </div>
  <button class="primary" id="ms-scan">Scan chat</button>
  <button class="secondary" id="ms-zip" disabled>Download ZIP</button>
  <div id="ms-status" role="status" aria-live="polite">Open a chat at the newest message you want, then scan.</div>
</section>`;
document.body.append(panel);
const status = text => ($('#ms-status', ui).textContent = text);
const showCounts = () => {
  const videos = [...found.values()].filter(type => type === 'video').length;
  $('#ms-photo-count', ui).textContent = String(found.size - videos);
  $('#ms-video-count', ui).textContent = String(videos);
};

async function waitFor(fn, ms = 8000) {
  for (let t = 0; t < ms; t += 200) {
    const v = fn();
    if (v) return v;
    await sleep(200);
  }
}

const visibleChat = () => [...document.querySelectorAll('.bubbles-inner')]
  .filter(e => e.offsetParent)
  .reduce((largest, current) => !largest || current.scrollHeight > largest.scrollHeight ? current : largest, null);

// Media currently loaded in the chat, newest first
function findMedia() {
  const chat = visibleChat();
  if (!chat) return [];
  const wrappers = [...chat.querySelectorAll('.album-item, .media-container')].filter(el => {
    const album = el.closest('.album-item');
    return album ? album === el : !el.querySelector('.album-item');
  });
  const items = [...wrappers];
  for (const el of chat.querySelectorAll('img, video')) {
    if (items.some(item => item === el || item.contains(el))) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width >= 80 && rect.height >= 80) items.push(el);
  }
  if (!items.length) {
    for (const el of chat.querySelectorAll('*')) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 80 || rect.height < 80 || getComputedStyle(el).backgroundImage === 'none') continue;
      if (items.some(item => item.contains(el) || el.contains(item))) continue;
      items.push(el);
    }
  }

  const found = [];
  const indexes = new Map();
  let fallbackId = 0;
  for (const el of items) {
    if (el.closest('.sticker, .round')) continue;
    const message = el.closest('[data-mid]') || el.closest('.bubble') || chat;
    const time = $('.video-time', el)?.textContent || $('.video-time', message)?.textContent || '';
    if (time.includes('GIF')) continue;
    const video = el.matches('video') || !!$('video', el) || /video/i.test(String(el.className)) ||
      !!$('.video-time', el) || !!$('.video-time', message);
    const peerId = message.dataset?.peerId || chat.dataset?.peerId || 'chat';
    const mid = message.dataset?.mid || `media${fallbackId++}`;
    const group = `${peerId}_${mid}`;
    const index = indexes.get(group) || 0;
    indexes.set(group, index + 1);
    found.push({ el, type: video ? 'video' : 'photo', key: `${group}-${index}` });
  }
  return found.reverse();
}

// Scroll the chat one step; false when it can no longer move
async function scrollChat(direction) {
  const s = visibleChat()?.closest('.scrollable');
  if (!s) return false;
  const before = `${s.scrollTop}/${s.scrollHeight}`;
  s.scrollBy(0, direction * s.clientHeight * 0.8);
  await sleep(1500);
  return before !== `${s.scrollTop}/${s.scrollHeight}`;
}

let found = new Map(), chatUrl = '';

async function scan() {
  const want = { photo: $('#ms-photo', ui).checked, video: $('#ms-video', ui).checked };
  const max = Math.max(1, Math.floor(Number($('#ms-max', ui).value) || 500));
  found = new Map();
  showCounts();
  chatUrl = location.href;
  if (!want.photo && !want.video) {
    status('Select Photos or Videos before scanning.');
    return;
  }
  if (!visibleChat()) {
    status('No open chat found. Open a Telegram Web K chat and try again.');
    return;
  }
  let idle = 0;
  while (running && found.size < max && idle < 6) {
    for (const m of findMedia()) if (want[m.type] && found.size < max) found.set(m.key, m.type);
    showCounts();
    const videos = [...found.values()].filter(t => t === 'video').length;
    status(`Found ${found.size - videos} photos and ${videos} videos…`);
    idle = (await scrollChat(-1)) ? 0 : idle + 1;
  }
  status(found.size
    ? $('#ms-status', ui).textContent.replace('…', '.')
    : 'No supported media found. The chat may have no loaded media, or Telegram may have changed its page layout.');
}

async function readMedia(url) {
  const parts = [];
  let offset = 0, total = Infinity, type = '';
  while (offset < total && running) {
    const res = await fetch(url, url.startsWith('blob:') ? {} : { headers: { Range: `bytes=${offset}-` } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    type = blob.type;
    parts.push(blob);
    offset += blob.size;
    total = Number(res.headers.get('content-range')?.split('/')[1]) || offset;
    if (!blob.size) throw new Error('empty reply');
  }
  if (offset < total) throw new Error('stopped');
  return new Blob(parts, { type });
}

// Open one item in Telegram's viewer and return its data, or null if saving is not allowed
async function grab(item) {
  item.el.scrollIntoView({ block: 'center' });
  await sleep(500);
  item.el.click();
  const viewer = await waitFor(() => $('.media-viewer-whole'));
  if (!viewer) throw new Error('viewer did not open');
  try {
    await sleep(2000); // permissions and full-size media load after opening
    const button = $('.media-viewer-buttons .quality-download-options-button-menu', viewer);
    if (!button || button.classList.contains('hide') || viewer.classList.contains('no-forwards')) return null;
    const media = await waitFor(() => {
      const all = viewer.querySelectorAll(`.media-viewer-movers .media-viewer-aspecter ${item.type === 'video' ? 'video' : 'img'}`);
      const last = all[all.length - 1];
      return last?.currentSrc || last?.src;
    }, 15000);
    if (!media) throw new Error('media did not load');
    return await readMedia(media);
  } finally {
    $('.media-viewer-buttons > :last-child', viewer)?.click();
    await waitFor(() => !$('.media-viewer-whole'));
  }
}

async function download(file) {
  const zip = createZip(await file.createWritable());
  const left = new Map(found);
  let saved = 0, blocked = 0, failed = 0, idle = 0;
  while (running && left.size && idle < 6) {
    const item = findMedia().reverse().find(m => left.has(m.key));
    if (!item) { idle = (await scrollChat(1)) ? 0 : idle + 1; continue; }
    left.delete(item.key);
    idle = 0;
    status(`Downloading ${found.size - left.size} of ${found.size}…`);
    try {
      const blob = await grab(item);
      if (!blob) { blocked++; continue; }
      const ext = blob.type.split('/')[1]?.replace('jpeg', 'jpg').replace('quicktime', 'mov') || (item.type === 'video' ? 'mp4' : 'jpg');
      await zip.add(`${item.type}_${item.key.split('_').pop()}.${ext}`, blob);
      saved++;
    } catch (err) {
      console.warn('TG Media Saver', item.key, err);
      failed++;
    }
  }
  status('Finishing the ZIP…');
  await zip.close();
  status(`Done. Saved ${saved}, not allowed ${blocked}, failed ${failed}, not reached ${left.size}.`);
}

const scanButton = $('#ms-scan', ui), zipButton = $('#ms-zip', ui);
async function job(button, label, work) {
  running = true;
  button.textContent = 'Stop';
  (button === scanButton ? zipButton : scanButton).disabled = true;
  try { await work(); } catch (err) { status(`Error: ${err.message}`); }
  running = false;
  button.textContent = label;
  scanButton.disabled = false;
  zipButton.disabled = !found.size;
}
scanButton.onclick = () => running ? (running = false) : job(scanButton, 'Scan chat', scan);
zipButton.onclick = async () => {
  if (running) return (running = false);
  if (location.href !== chatUrl) return status('The chat changed. Scan again.');
  let file;
  try {
    file = await showSaveFilePicker({ suggestedName: 'telegram-media.zip', types: [{ accept: { 'application/zip': ['.zip'] } }] });
  } catch { return; }
  job(zipButton, 'Download ZIP', () => download(file));
};
