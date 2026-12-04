// Popup logic for YouTube Bulk Unsubscribe
// - Rows are built with createElement / textContent only (no HTML strings),
//   so a channel name/handle can never inject HTML.
// - chrome.storage is genuinely used: delay + limit settings and the last
//   scanned channel list are saved on this device only, and restored when
//   the popup reopens. This is why the manifest asks for "storage".
// - Progress uses the run total sent by the content script, not the number
//   of checked boxes, so a 50-channel limit on 100 selected shows 100%.
const $ = (id) => document.getElementById(id);
let channels = [];
let running = false;
let runTotal = 0;

function log(msg) {
  const el = $('log');
  el.textContent += msg + '\n';
  el.scrollTop = el.scrollHeight;
}
function setStatus(msg) { $('status').textContent = 'Status: ' + msg; }
function updateCount() {
  const sel = document.querySelectorAll('.channel input[type=checkbox]:checked').length;
  $('countLabel').textContent = channels.length + ' channels • ' + sel + ' selected';
  $('startBtn').disabled = !(sel > 0 && !running);
}

function saveSettings() {
  chrome.storage.local.set({
    delay: Number($('delaySelect').value),
    limit: Number($('limitSelect').value),
  }).catch(() => {});
}
function saveChannels() {
  chrome.storage.local.set({ lastChannels: channels }).catch(() => {});
}

function renderChannels() {
  const list = $('channelList');
  list.textContent = '';
  channels.forEach((c) => {
    const div = document.createElement('label');
    div.className = 'channel';
    div.dataset.index = String(c.index);
    div.dataset.handle = c.handle || '';

    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = true;
    box.addEventListener('change', updateCount);
    div.appendChild(box);

    if (c.avatar && /^https:\/\/(i\.ytimg\.com|yt3\.googleusercontent\.com|yt3\.ggpht\.com)\//.test(c.avatar)) {
      const img = document.createElement('img');
      img.src = c.avatar;
      img.alt = '';
      div.appendChild(img);
    } else {
      const fallback = document.createElement('span');
      fallback.textContent = '👤';
      div.appendChild(fallback);
    }

    const nameWrap = document.createElement('span');
    nameWrap.className = 'name';
    const nameEl = document.createElement('b');
    nameEl.textContent = c.name || '';
    const handleEl = document.createElement('span');
    handleEl.textContent = c.handle || '';
    nameWrap.appendChild(nameEl);
    nameWrap.appendChild(handleEl);
    div.appendChild(nameWrap);

    list.appendChild(div);
  });
  updateCount();
}

async function getYouTubeTab() {
  const tabs = await chrome.tabs.query({ url: 'https://www.youtube.com/*' });
  // Prefer the subscriptions page tab
  return tabs.find((t) => t.url && t.url.includes('/feed/channels')) || tabs[0] || null;
}
async function sendToYouTube(msg) {
  const tab = await getYouTubeTab();
  if (!tab) throw new Error('No YouTube tab found. Click "Open Subscriptions Page" first.');
  return await chrome.tabs.sendMessage(tab.id, msg);
}

// Restore settings + last scan + a run that is still going (popup was
// closed and reopened while the content script kept working).
async function restoreState() {
  try {
    const saved = await chrome.storage.local.get(['delay', 'limit', 'lastChannels']);
    if (saved.delay) $('delaySelect').value = String(saved.delay);
    if (saved.limit) $('limitSelect').value = String(saved.limit);
    if (Array.isArray(saved.lastChannels) && saved.lastChannels.length) {
      channels = saved.lastChannels;
      renderChannels();
      setStatus('Restored ' + channels.length + ' channels from the last scan.');
    }
  } catch (e) {}
  try {
    const st = await sendToYouTube({ type: 'STATUS' });
    if (st && st.running) {
      running = true;
      runTotal = st.total || 0;
      $('startBtn').disabled = true;
      $('stopBtn').disabled = false;
      $('progressWrap').hidden = false;
      const doneSoFar = (st.done || 0) + (st.failed || 0);
      if (runTotal) {
        $('progressFill').style.width = Math.min(100, Math.round((doneSoFar / runTotal) * 100)) + '%';
        $('progressText').textContent = doneSoFar + ' / ' + runTotal + ' done — ' + (st.done || 0) + ' ok, ' + (st.failed || 0) + ' failed';
      }
      setStatus('Still running… ' + doneSoFar + ' / ' + (runTotal || '?') + ' done' + (st.current ? ' — now: ' + st.current : '') + '. Do not close the YouTube tab.');
      log('Run still in progress: ' + doneSoFar + ' done');
    }
  } catch (e) {}
}

$('openBtn').addEventListener('click', async () => {
  await chrome.tabs.create({ url: 'https://www.youtube.com/feed/channels' });
  setStatus('Subscriptions page opened. Wait for it to load, then Scan.');
  log('Opened youtube.com/feed/channels');
});

$('scanBtn').addEventListener('click', async () => {
  try {
    setStatus('Scanning…');
    const res = await sendToYouTube({ type: 'SCAN' });
    channels = res.channels || [];
    renderChannels();
    saveChannels();
    setStatus(channels.length ? 'Found ' + channels.length + ' subscribed channels on this page.' : 'No channels found on this page. Make sure you are on /feed/channels and logged in.');
    log('Scan: ' + channels.length + ' channels');
  } catch (e) { setStatus(e.message); log('Scan failed: ' + e.message); }
});

$('loadAllBtn').addEventListener('click', async () => {
  try {
    setStatus('Scrolling to load all channels… this takes 20–40 sec. Keep the tab open.');
    const res = await sendToYouTube({ type: 'LOAD_ALL' });
    channels = res.channels || [];
    renderChannels();
    saveChannels();
    setStatus('Loaded ' + channels.length + ' channels in total.');
    log('Load all: ' + channels.length + ' channels');
  } catch (e) { setStatus(e.message); log('Load all failed: ' + e.message); }
});

$('selectAllBtn').addEventListener('click', () => {
  document.querySelectorAll('.channel input').forEach((c) => { c.checked = true; });
  updateCount();
});
$('deselectBtn').addEventListener('click', () => {
  document.querySelectorAll('.channel input').forEach((c) => { c.checked = false; });
  updateCount();
});

$('delaySelect').addEventListener('change', saveSettings);
$('limitSelect').addEventListener('change', saveSettings);

$('startBtn').addEventListener('click', async () => {
  const selected = [];
  document.querySelectorAll('.channel').forEach((el) => {
    if (!el.querySelector('input').checked) return;
    const handle = el.dataset.handle || '';
    const found = channels.find((c) => String(c.index) === el.dataset.index) || {};
    selected.push({ index: Number(el.dataset.index), handle: handle || found.handle || '', name: found.name || '' });
  });
  if (!selected.length) return;
  const limit = Number($('limitSelect').value);
  const todo = selected.slice(0, limit);
  const delay = Number($('delaySelect').value);
  saveSettings();
  running = true;
  runTotal = todo.length;
  $('startBtn').disabled = true; $('stopBtn').disabled = false;
  $('progressWrap').hidden = false;
  $('progressFill').style.width = '0%';
  $('progressText').textContent = '0 / ' + todo.length + ' done';
  setStatus('Running… ' + todo.length + ' channels, ' + (delay / 1000) + ' sec delay. Do not close the YouTube tab.');
  log('Starting: ' + todo.length + ' channels, delay ' + delay + 'ms');
  try {
    const res = await sendToYouTube({ type: 'UNSUBSCRIBE', channels: todo, delay });
    setStatus('Finished: ' + res.done + ' unsubscribed, ' + res.failed + ' failed' + (res.stopped ? ' (stopped by you)' : '') + '.');
    log('Finished: ' + res.done + ' ok, ' + res.failed + ' failed');
  } catch (e) { setStatus('Error: ' + e.message); log('Error: ' + e.message); }
  running = false;
  runTotal = 0;
  $('stopBtn').disabled = true;
  updateCount();
});

$('stopBtn').addEventListener('click', async () => {
  try { await sendToYouTube({ type: 'STOP' }); } catch (e) {}
  setStatus('Stopping after the current channel…');
  log('Stop requested');
});

// Live progress from content script
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'UNSUB_PROGRESS') {
    const el = document.querySelector('.channel[data-index="' + msg.index + '"]');
    if (el) el.classList.add(msg.ok ? 'done' : 'failed');
    const total = msg.total || runTotal || document.querySelectorAll('.channel input:checked').length || 1;
    const doneSoFar = msg.done + msg.failed;
    $('progressFill').style.width = Math.min(100, Math.round((doneSoFar / total) * 100)) + '%';
    $('progressText').textContent = doneSoFar + ' / ' + total + ' done — ' + msg.done + ' ok, ' + msg.failed + ' failed';
    log((msg.ok ? '✓ ' : '✗ ') + msg.name + (msg.ok ? '' : ' — ' + msg.reason));
  } else if (msg.type === 'LOAD_PROGRESS') {
    setStatus('Loading… ' + msg.count + ' channels found so far…');
  }
});

restoreState();
