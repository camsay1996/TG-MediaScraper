const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = (s, root = document) => root.querySelector(s);
let running = false;
let found = new Map(), selected = new Set(), chatUrl = '';

const panel = document.createElement('div');
panel.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:99999;width:min(320px,calc(100vw - 36px));color:#eef5ff;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif';
const ui = panel.attachShadow({ mode: 'open' });
ui.innerHTML = `<style>
:host{all:initial}
*{box-sizing:border-box}
#ms{padding:16px;border:1px solid #ffffff1a;border-radius:18px;background:linear-gradient(155deg,#202f41f5,#111b29f7);box-shadow:0 16px 48px #0008,0 2px 8px #0005;backdrop-filter:blur(16px);color:#eef5ff}
#ms{max-height:calc(100vh - 36px);overflow:auto}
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
.limit input{width:76px;padding:7px 8px;border:1px solid #ffffff1a;border-radius:8px;background:#0b1420;color:#fff;font:inherit;font-size:13px;user-select:text;-webkit-user-select:text;pointer-events:auto}
.limit input:focus{outline:2px solid #58aaff66;border-color:#58aaff}
.counts{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:12px}
.count{display:flex;align-items:center;justify-content:space-between;padding:9px 11px;border:1px solid #ffffff10;border-radius:11px;background:#0c1622aa;color:#9eb2c8;font-size:12px}
.count strong{color:#f3f8ff;font-size:15px}
.media-head{display:flex;justify-content:space-between;align-items:center;margin:15px 1px 7px;font-size:12px}
.media-head strong{color:#eaf3ff}
.media-head span,.media-row small{color:#8fa4bb}
.list-actions{display:flex;gap:6px;margin-bottom:7px}
.list-actions button{width:auto;min-height:27px;margin:0;padding:4px 9px;border:1px solid #ffffff14;border-radius:8px;background:#ffffff0b;color:#b9c9da;font:500 11px system-ui}
.media-list{max-height:165px;overflow:auto;border:1px solid #ffffff10;border-radius:10px;background:#0c162288}
.media-empty{padding:10px;color:#8fa4bb;font-size:11px}
.media-row{display:flex;align-items:center;gap:8px;min-height:34px;padding:6px 9px;border-bottom:1px solid #ffffff0a;color:#d9e6f4;font-size:11px;cursor:pointer}
.media-row:last-child{border-bottom:0}
.media-row input{margin:0;accent-color:#58aaff}
.media-row .kind{width:20px;color:#8ecaff;text-align:center}
.media-row .name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.progress-panel{margin-top:11px;padding:10px;border:1px solid #ffffff12;border-radius:11px;background:#0b1521}
.progress-top{display:flex;justify-content:space-between;gap:8px;font-size:11px}
.progress-top strong:last-child{color:#8bc9ff}
.progress-track{height:6px;margin:8px 0;border-radius:999px;background:#ffffff14;overflow:hidden}
.progress-fill{width:0;height:100%;border-radius:inherit;background:linear-gradient(90deg,#4ca9ff,#58d6c6);transition:width .15s}
.progress-meta{color:#91a5bd;font-size:10px}
.about{margin-top:13px;padding-top:10px;border-top:1px solid #ffffff12;color:#91a5bd;font-size:11px}
.about summary{color:#bfd0e3;font-weight:600;cursor:pointer}
.about p{margin:8px 0 5px}
.about a{display:block;width:max-content;margin-top:4px;color:#8bc9ff;text-decoration:none}
 .about a:hover{text-decoration:underline}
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
  <label class="limit">Scan up to <input type="text" id="ms-max" value="500" inputmode="numeric" autocomplete="off" aria-label="Maximum files to scan"><span>files</span></label>
  <div class="counts" aria-live="polite">
    <div class="count"><span>Photos</span><strong id="ms-photo-count">0</strong></div>
    <div class="count"><span>Videos</span><strong id="ms-video-count">0</strong></div>
  </div>
  <div class="media-head"><strong>Found media</strong><span id="ms-selected">0 selected</span></div>
  <div class="list-actions"><button id="ms-all">Select all</button><button id="ms-none">Select none</button></div>
  <div class="media-list" id="ms-media-list"><div class="media-empty">Scan a chat to list its media.</div></div>
  <div class="progress-panel" id="ms-progress" hidden>
    <div class="progress-top"><strong id="ms-progress-file">Ready</strong><strong id="ms-progress-percent">0%</strong></div>
    <div class="progress-track" role="progressbar" aria-label="Current file download progress" aria-valuemin="0" aria-valuemax="100">
      <div class="progress-fill" id="ms-progress-fill"></div>
    </div>
    <div class="progress-meta" id="ms-progress-meta"></div>
  </div>
  <button class="primary" id="ms-scan">Scan chat</button>
  <button class="secondary" id="ms-zip" disabled>Download ZIP</button>
  <div id="ms-status" role="status" aria-live="polite">Open a chat at the newest message you want, then scan.</div>
  <details class="about">
    <summary>About this fork</summary>
    <p>Michael Sardonido · Maintaining this fork · Not affiliated with Telegram.</p>
    <a href="mailto:sardonidomichael@gmail.com">sardonidomichael@gmail.com</a>
    <a href="tel:+639173695287">+639173695287</a>
  </details>
</section>`;
document.body.append(panel);
const status = text => ($('#ms-status', ui).textContent = text);
const maxInput = $('#ms-max', ui);
for (const type of ['keydown', 'keypress', 'keyup', 'beforeinput', 'input', 'paste']) {
  maxInput.addEventListener(type, event => event.stopPropagation());
}
const showCounts = () => {
  const videos = [...found.values()].filter(type => type === 'video').length;
  $('#ms-photo-count', ui).textContent = String(found.size - videos);
  $('#ms-video-count', ui).textContent = String(videos);
  updateSelectionSummary();
};
const updateSelectionSummary = () => {
  $('#ms-selected', ui).textContent = `${selected.size} selected`;
  zipButton.disabled = running || selected.size === 0;
};
function renderMediaList() {
  const list = $('#ms-media-list', ui);
  list.replaceChildren();
  if (!found.size) {
    const empty = document.createElement('div');
    empty.className = 'media-empty';
    empty.textContent = 'No media found.';
    list.append(empty);
    updateSelectionSummary();
    return;
  }
  const fragment = document.createDocumentFragment();
  let number = 0;
  for (const [key, type] of found) {
    number++;
    const label = document.createElement('label');
    label.className = 'media-row';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = selected.has(key);
    checkbox.dataset.mediaKey = key;
    const kind = document.createElement('span');
    kind.className = 'kind';
    kind.textContent = type === 'video' ? '▶' : '▧';
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = `${type === 'video' ? 'Video' : 'Photo'} ${number} · ${key.split('_').pop()}`;
    label.append(checkbox, kind, name);
    fragment.append(label);
  }
  list.append(fragment);
  updateSelectionSummary();
}
function setFileProgress(current, total, type, loaded = 0, size = 0, state = '') {
  const section = $('#ms-progress', ui);
  section.hidden = false;
  const percent = !state && size > 0 ? Math.min(100, Math.floor(loaded * 100 / size)) : null;
  $('#ms-progress-file', ui).textContent = `File ${current} of ${total} · ${type}${state ? ` · ${state}` : ''}`;
  $('#ms-progress-percent', ui).textContent = state || (percent === null ? 'Receiving…' : `${percent}%`);
  $('#ms-progress-fill', ui).style.width = `${percent === null ? 0 : percent}%`;
  $('#ms-progress-meta', ui).textContent = `${Math.max(0, total - current)} files left${size ? ` · ${Math.round(loaded / 1024)} KB of ${Math.round(size / 1024)} KB` : ''}`;
  $('.progress-track', ui).setAttribute('aria-valuenow', String(percent || 0));
}

async function waitFor(fn, ms = 8000) {
  for (let t = 0; t < ms; t += 200) {
    const v = fn();
    if (v) return v;
    await sleep(200);
  }
}

async function closeMediaViewer(viewer) {
  const closeButton = $('.media-viewer-buttons > :last-child', viewer);
  if (!closeButton) throw new Error('Telegram viewer close control was not found');
  closeButton.click();
  if (!await waitFor(() => !$('.media-viewer-whole'), 5000)) {
    throw new Error('Telegram media viewer did not close');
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
    if (el.closest('.reply-media')) return false;
    const album = el.closest('.album-item');
    return album ? album === el : !el.querySelector('.album-item');
  });
  const items = [...wrappers];
  for (const el of chat.querySelectorAll('img, video')) {
    if (el.closest('.reply-media')) continue;
    if (items.some(item => item === el || item.contains(el))) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width >= 80 && rect.height >= 80) items.push(el);
  }
  if (!items.length) {
    for (const el of chat.querySelectorAll('*')) {
      if (el.closest('.reply-media')) continue;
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

async function scan() {
  const want = { photo: $('#ms-photo', ui).checked, video: $('#ms-video', ui).checked };
  const maxValue = maxInput.value.trim();
  if (!/^\d+$/.test(maxValue) || Number(maxValue) < 1) {
    status('Enter a whole number greater than zero.');
    maxInput.focus();
    return;
  }
  const max = Number(maxValue);
  found = new Map();
  selected = new Set();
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
    for (const m of findMedia()) {
      if (!want[m.type] || found.size >= max || found.has(m.key)) continue;
      found.set(m.key, m.type);
      selected.add(m.key);
    }
    showCounts();
    const videos = [...found.values()].filter(t => t === 'video').length;
    status(`Found ${found.size - videos} photos and ${videos} videos…`);
    idle = (await scrollChat(-1)) ? 0 : idle + 1;
  }
  renderMediaList();
  status(found.size
    ? $('#ms-status', ui).textContent.replace('…', '.')
    : 'No supported media found. The chat may have no loaded media, or Telegram may have changed its page layout.');
}

async function readMedia(url, onProgress = () => {}) {
  const parts = [];
  let offset = 0, total = Infinity, type = '';
  while (offset < total && running) {
    const res = await fetch(url, url.startsWith('blob:') ? {} : { headers: { Range: `bytes=${offset}-` } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (res.status === 200 && offset > 0) {
      parts.length = 0;
      offset = 0;
      total = Infinity;
    }
    type = res.headers.get('content-type')?.split(';')[0] || type;
    const rangeTotal = Number(res.headers.get('content-range')?.split('/')[1]);
    const length = Number(res.headers.get('content-length'));
    if (rangeTotal) total = rangeTotal;
    else if (length) total = offset + length;
    const reader = res.body?.getReader();
    if (!reader) {
      const blob = await res.blob();
      parts.push(blob);
      offset += blob.size;
      if (!Number.isFinite(total)) total = offset;
      onProgress(offset, total);
      continue;
    }
    let received = 0;
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      parts.push(chunk.value);
      received += chunk.value.byteLength;
      onProgress(offset + received, Number.isFinite(total) ? total : 0);
    }
    if (!received) throw new Error('empty reply');
    offset += received;
    if (!Number.isFinite(total)) total = offset;
  }
  if (offset < total) throw new Error('stopped');
  return new Blob(parts, { type });
}

function activateMedia(el) {
  const rect = el.getBoundingClientRect();
  const point = { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 };
  el.dispatchEvent(new PointerEvent('pointerdown', { ...point, bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1 }));
  el.dispatchEvent(new MouseEvent('mousedown', { ...point, bubbles: true, cancelable: true, button: 0, buttons: 1, view: window }));
  el.dispatchEvent(new PointerEvent('pointerup', { ...point, bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 0 }));
  el.dispatchEvent(new MouseEvent('mouseup', { ...point, bubbles: true, cancelable: true, button: 0, buttons: 0, view: window }));
  el.dispatchEvent(new MouseEvent('click', { ...point, bubbles: true, cancelable: true, button: 0, buttons: 0, detail: 1, view: window }));
}

// Open one item in Telegram's viewer and return its media data
async function grab(item, onProgress = () => {}) {
  if (!item.el.isConnected) throw new Error('Media element is no longer in the chat');
  const openViewer = $('.media-viewer-whole');
  if (openViewer) await closeMediaViewer(openViewer);
  item.el.scrollIntoView({ block: 'center' });
  await sleep(500);
  const clickTargets = [
    $('img, video', item.el),
    $('.attachment', item.el),
    item.el
  ].filter((target, index, targets) => target && targets.indexOf(target) === index);
  let clickTarget, viewer;
  for (const target of clickTargets) {
    clickTarget = target;
    target.scrollIntoView({ block: 'center' });
    activateMedia(target);
    viewer = await waitFor(() => $('.media-viewer-whole'), 1500);
    if (viewer) break;
  }
  if (!viewer) {
    const cls = typeof clickTarget.className === 'string' ? clickTarget.className : clickTarget.className?.baseVal || '';
    throw new Error(`viewer did not open for ${clickTarget.tagName.toLowerCase()}${cls ? `.${cls.trim().replace(/\s+/g, '.')}` : ''}`);
  }
  try {
    await sleep(2000); // permissions and full-size media load after opening
    const media = await waitFor(() => {
      const candidates = [...viewer.querySelectorAll(item.type === 'video' ? 'video' : 'img')]
        .map(el => {
          const rect = el.getBoundingClientRect();
          const source = el.currentSrc || el.src || $('source', el)?.src;
          return { el, source, area: rect.width * rect.height };
        })
        .filter(candidate => candidate.source && candidate.area > 10000)
        .sort((a, b) => a.area - b.area);
      return candidates[candidates.length - 1]?.source;
    }, 15000);
    if (!media) {
      const count = viewer.querySelectorAll(item.type === 'video' ? 'video' : 'img').length;
      throw new Error(`media did not load (viewer has ${count} ${item.type === 'video' ? 'video' : 'image'} elements)`);
    }
    // Telegram may hide its native control while still exposing the media URL.
    return await readMedia(media, onProgress);
  } finally {
    await closeMediaViewer(viewer);
  }
}

async function download(file) {
  let zip = null;
  const left = new Map([...found].filter(([key]) => selected.has(key)));
  const total = left.size;
  let saved = 0, failed = 0, idle = 0, completed = 0, firstFailure = '';
  while (running && left.size && idle < 6) {
    const item = findMedia().reverse().find(m => left.has(m.key));
    if (!item) { idle = (await scrollChat(1)) ? 0 : idle + 1; continue; }
    left.delete(item.key);
    idle = 0;
    setFileProgress(completed + 1, total, item.type);
    status(`Downloading file ${completed + 1} of ${total}…`);
    try {
      const blob = await grab(item, (loaded, size) => setFileProgress(completed + 1, total, item.type, loaded, size));
      const ext = blob.type.split('/')[1]?.replace('jpeg', 'jpg').replace('quicktime', 'mov') || (item.type === 'video' ? 'mp4' : 'jpg');
      if (!zip) zip = createZip(await file.createWritable());
      await zip.add(`${item.type}_${item.key.split('_').pop()}.${ext}`, blob);
      saved++;
      completed++;
      setFileProgress(completed, total, item.type, 1, 1);
    } catch (err) {
      console.warn('TG Media Saver', item.key, err);
      if (!firstFailure) firstFailure = err instanceof Error ? err.message : String(err);
      failed++;
      completed++;
      setFileProgress(completed, total, item.type, 0, 0, 'Failed');
    }
  }
  if (completed === 0 && total === 0) {
    status('Select at least one media item to download.');
    return;
  }
  if (zip) {
    status('Finishing the ZIP…');
    await zip.close();
  }
  const result = `Saved ${saved}, failed ${failed}, not reached ${left.size}.`;
  status(saved
    ? `Done. ${result}`
    : `No files saved; no ZIP was written. ${result}${firstFailure ? ` First error: ${firstFailure}` : ''}`);
}

const scanButton = $('#ms-scan', ui), zipButton = $('#ms-zip', ui);
$('#ms-media-list', ui).addEventListener('change', event => {
  const checkbox = event.target.closest('input[data-media-key]');
  if (!checkbox) return;
  if (checkbox.checked) selected.add(checkbox.dataset.mediaKey);
  else selected.delete(checkbox.dataset.mediaKey);
  updateSelectionSummary();
});
$('#ms-all', ui).onclick = () => {
  selected = new Set(found.keys());
  renderMediaList();
};
$('#ms-none', ui).onclick = () => {
  selected.clear();
  renderMediaList();
};
async function job(button, label, work) {
  running = true;
  button.textContent = 'Stop';
  (button === scanButton ? zipButton : scanButton).disabled = true;
  try { await work(); } catch (err) { status(`Error: ${err.message}`); }
  running = false;
  button.textContent = label;
  scanButton.disabled = false;
  zipButton.disabled = selected.size === 0;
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
