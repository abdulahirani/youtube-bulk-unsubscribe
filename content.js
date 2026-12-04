// YouTube Bulk Unsubscribe — content script
// Runs only on youtube.com. No data leaves the browser.
// It finds channels on /feed/channels and clicks Subscribed -> Unsubscribe,
// exactly like a human would. YouTube's layout changes often, so selectors
// are tried in order and fall back to text search.
//
// v1.0.0 fixes:
// - No index-based unsubscribe: after each unsubscribe the list shifts, so
//   every channel is re-found by its handle (/@...) / name before clicking.
//   An index is only a last-resort fallback when a channel has no handle.
// - Confirm dialog is waited for (polling, up to 3s) instead of a fixed
//   900ms sleep, and the result is verified the same way.
// - Run state is tracked so a reopened popup can restore progress (STATUS).

(function () {
  if (window.__bulkUnsubLoaded) return;
  window.__bulkUnsubLoaded = true;

  let stopRequested = false;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const runState = { running: false, done: 0, failed: 0, total: 0, current: '' };

  // Poll fn() until it returns a truthy value, or timeout. Returns the
  // value, or null on timeout. Used for dialogs / button state changes
  // that arrive at unpredictable times instead of fixed sleeps.
  async function waitFor(fn, timeoutMs, intervalMs) {
    const deadline = Date.now() + (timeoutMs || 3000);
    while (Date.now() < deadline) {
      const v = fn();
      if (v) return v;
      await sleep(intervalMs || 150);
    }
    return fn() || null;
  }

  function findChannelRenderers() {
    // Modern YouTube: ytd-channel-renderer inside #contents
    let items = Array.from(document.querySelectorAll('ytd-channel-renderer'));
    if (items.length) return items;
    // Fallback: any element that contains a subscribe button
    return Array.from(document.querySelectorAll('ytd-subscribe-button-renderer'))
      .map((b) => b.closest('ytd-channel-renderer') || b.parentElement)
      .filter(Boolean);
  }

  function getChannelInfo(renderer, index) {
    const titleEl = renderer.querySelector('#channel-title a, #channel-title, a#main-link, yt-formatted-string#channel-title');
    const name = (titleEl && titleEl.textContent.trim()) ||
      (renderer.querySelector('a[href^="/@"]') || {}).textContent?.trim() ||
      ('Channel ' + (index + 1));
    const handleEl = renderer.querySelector('a[href^="/@"]');
    const handle = handleEl ? handleEl.getAttribute('href') : '';
    const img = renderer.querySelector('yt-img-shadow img, img');
    const avatar = img ? (img.src || '') : '';
    // Subscribed button: aria-label contains "Subscribed" or text is Subscribed
    const subBtn = renderer.querySelector('ytd-subscribe-button-renderer button, button[aria-label*="Subscribed"], button[aria-label*="subscribed"]');
    const isSubscribed = !!subBtn;
    return { index, name, handle, avatar, isSubscribed };
  }

  function scanChannels() {
    const renderers = findChannelRenderers();
    return renderers.map((r, i) => getChannelInfo(r, i)).filter((c) => c.isSubscribed);
  }

  // Re-find one channel in the CURRENT page list. Handle is stable even
  // when earlier unsubscribes shift the list; name is the fallback.
  // Returns the renderer, or null if the channel is gone from the page.
  function findRendererFor(channel) {
    const renderers = findChannelRenderers();
    if (channel.handle) {
      const byHandle = renderers.find((r) => {
        const a = r.querySelector('a[href^="/@"]');
        return a && a.getAttribute('href') === channel.handle;
      });
      if (byHandle) return byHandle;
    }
    if (channel.name) {
      const byName = renderers.find((r) => getChannelInfo(r, 0).name === channel.name);
      if (byName) return byName;
    }
    // Last resort only: the original position, when there is no handle/name.
    if (typeof channel.index === 'number') return renderers[channel.index] || null;
    return null;
  }

  async function scrollToLoadAll(sendProgress) {
    let lastCount = 0, stableRounds = 0;
    for (let i = 0; i < 40; i++) {
      // Step-scroll instead of one jump: YouTube's lazy loader reliably
      // triggers on incremental scrolls; a single jump can skip batches.
      const height = document.body.scrollHeight;
      for (let y = window.scrollY; y < height; y += 800) {
        window.scrollTo(0, y);
        await sleep(120);
      }
      window.scrollTo(0, document.body.scrollHeight);
      await sleep(1200);
      const count = findChannelRenderers().length;
      if (sendProgress) sendProgress(count);
      if (count === lastCount) { stableRounds++; if (stableRounds >= 3) break; }
      else { stableRounds = 0; lastCount = count; }
    }
    window.scrollTo(0, 0);
    await sleep(600);
    return scanChannels();
  }

  function findUnsubscribeConfirmButton() {
    // Dialog appears after clicking "Subscribed"
    const dialogs = Array.from(document.querySelectorAll('ytd-confirm-dialog-renderer, tp-yt-paper-dialog, ytd-popup-container'));
    for (const d of dialogs) {
      const btns = Array.from(d.querySelectorAll('button, yt-button-renderer button'));
      const target = btns.find((b) => b.textContent.trim().toLowerCase() === 'unsubscribe');
      if (target) return target;
    }
    // Fallback: any visible button on the page with exact text Unsubscribe
    const all = Array.from(document.querySelectorAll('button'));
    return all.find((b) => b.offsetParent !== null && b.textContent.trim().toLowerCase() === 'unsubscribe') || null;
  }

  function isStillSubscribed(renderer) {
    return !!renderer.querySelector('ytd-subscribe-button-renderer button[aria-label*="Subscribed"], button[aria-label*="Subscribed"]');
  }

  async function unsubscribeOne(renderer) {
    const subBtn = renderer.querySelector('ytd-subscribe-button-renderer button, button[aria-label*="Subscribed"]');
    if (!subBtn) return { ok: false, reason: 'button not found' };
    subBtn.click();
    // Wait for the confirm dialog instead of assuming it appears in 900ms.
    const confirmBtn = await waitFor(findUnsubscribeConfirmButton, 3000, 150);
    if (!confirmBtn) {
      // Maybe it unsubscribed without a dialog: verify by button state.
      const gone = await waitFor(() => !isStillSubscribed(renderer), 2000, 150);
      return gone ? { ok: true } : { ok: false, reason: 'no confirm dialog' };
    }
    confirmBtn.click();
    // Verify: Subscribed button should be gone / now says Subscribe.
    const gone = await waitFor(() => !isStillSubscribed(renderer), 3000, 150);
    return gone ? { ok: true } : { ok: false, reason: 'still subscribed' };
  }

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    (async () => {
      if (msg.type === 'SCAN') {
        sendResponse({ ok: true, channels: scanChannels(), url: location.href });
      } else if (msg.type === 'STATUS') {
        sendResponse({ ok: true, ...runState });
      } else if (msg.type === 'LOAD_ALL') {
        const channels = await scrollToLoadAll((n) => {
          chrome.runtime.sendMessage({ type: 'LOAD_PROGRESS', count: n }).catch(() => {});
        });
        sendResponse({ ok: true, channels, url: location.href });
      } else if (msg.type === 'STOP') {
        stopRequested = true;
        sendResponse({ ok: true });
      } else if (msg.type === 'UNSUBSCRIBE') {
        stopRequested = false;
        // Prefer the channel objects (handle/name); indices alone are
        // accepted only for backward compatibility with an old popup.
        const targets = (msg.channels && msg.channels.length ? msg.channels : (msg.indices || []).map((i) => ({ index: i })));
        const delay = msg.delay || 3000;
        runState.running = true;
        runState.done = 0;
        runState.failed = 0;
        runState.total = targets.length;
        runState.current = '';
        let done = 0, failed = 0;
        for (const target of targets) {
          if (stopRequested) break;
          // Re-find by handle/name every time — the list shifts after
          // each unsubscribe, so a saved index would hit the wrong row.
          const renderer = findRendererFor(target);
          if (!renderer) {
            failed++;
            runState.failed = failed;
            chrome.runtime.sendMessage({ type: 'UNSUB_PROGRESS', index: target.index, name: target.name || ('Channel ' + ((target.index || 0) + 1)), ok: false, reason: 'channel not found on page', done, failed, total: targets.length }).catch(() => {});
            continue;
          }
          const info = getChannelInfo(renderer, target.index || 0);
          runState.current = info.name;
          try {
            const res = await unsubscribeOne(renderer);
            if (res.ok) { done++; } else { failed++; }
            runState.done = done;
            runState.failed = failed;
            chrome.runtime.sendMessage({ type: 'UNSUB_PROGRESS', index: target.index, name: info.name, ok: res.ok, reason: res.reason || '', done, failed, total: targets.length }).catch(() => {});
          } catch (e) {
            failed++;
            runState.failed = failed;
            chrome.runtime.sendMessage({ type: 'UNSUB_PROGRESS', index: target.index, name: info.name, ok: false, reason: String(e && e.message || e), done, failed, total: targets.length }).catch(() => {});
          }
          await sleep(delay);
        }
        runState.running = false;
        runState.current = '';
        sendResponse({ ok: true, done, failed, stopped: stopRequested });
      }
    })();
    return true; // async response
  });
})();
