# YouTube Bulk Unsubscribe — Chrome Extension (Manifest V3)

Free, no server, no account, no paid API. All work happens in your own browser on youtube.com.

## What it does
- Opens `youtube.com/feed/channels` (your Subscriptions list)
- Scans the channels on that page, or scrolls to load them all
- You tick the channels you want to remove
- It clicks **Subscribed → Unsubscribe** one by one, with a delay you choose (default 3 sec)
- Shows progress, success / failed count, and a log

## Install (Load unpacked — 2 minutes)
1. Open Chrome → `chrome://extensions/`
2. Turn ON **Developer mode** (top-right)
3. Click **Load unpacked**
4. Select this folder: `youtube-bulk-unsubscribe-extension`
5. The red icon appears in the toolbar. Pin it if you want.

To update after an edit: `chrome://extensions/` → click the ↻ Reload button on this extension.

## How to use — test first!
1. Click the extension icon → **Open Subscriptions Page** (log in to YouTube if asked)
2. Wait for the page to load → **Scan Channels**
   - If you have many subscriptions, click **⬇️ Scroll & Load All** first (20–40 sec, keep the tab open)
3. Tick / untick channels. **First time, select only 2–3 channels.**
4. Delay: keep **3 sec (recommended)**. Limit: keep **10** for the first test.
5. Click **▶ Start Unsubscribe**. Do NOT close the YouTube tab while it runs.
6. If it works, run again in batches of 25–50.

## Honest limits — read before a big batch
- **This is NOT the YouTube API.** It clicks the same buttons a human clicks. That is the only free way — the official API needs OAuth + a Google Cloud project and has a daily quota.
- **YouTube changes its page layout.** If a button label or layout changes, Scan may find 0 channels. Then the selectors in `content.js` need updating.
- **Too fast = temporary block.** Mass-unsubscribing very fast can make YouTube show a captcha or temporarily stop the action. That is why the default is 3 sec and batches are capped. Do 50, wait a while, then do the next batch.
- **Only works on `/feed/channels`.** It cannot unsubscribe from channels that are not loaded on that page yet — use Scroll & Load All.
- **Keep the YouTube tab open.** Closing the YouTube tab stops the run. Closing the popup does NOT stop it — reopen the popup and it shows the live progress again.

## Files
- `manifest.json` — Manifest V3, permissions: activeTab, storage, tabs + youtube.com only
- `popup.html` / `popup.css` / `popup.js` — the popup UI
- `content.js` — runs on youtube.com, finds channels and clicks Unsubscribe
- `background.js` — minimal service worker
- `icons/` — 16 / 48 / 128 px icons

## Pro update — baad mein (Gumroad approval ke baad)
Ye version **v1.0.0 FREE-only** hai — ismein Gumroad ka koi code, koi payment, koi license check nahi hai.
Pro wala code alag folder mein safe rakha hai: `~/workspace/youtube-bulk-unsubscribe-extension-pro-ready/`
Usmein `README-PRO-UPDATE.md` hai — approval ke baad 5 files copy karo, `config.js` mein
Product ID + Buy URL dalo, version 1.1.0 karke update upload kar do. Dobara likhna nahi padega.

## Privacy
No data is sent anywhere. No analytics, no tracking, no server. The extension only talks to the YouTube tab you already have open.

## Fixes in this version (4 Dec 2026, pre-publish)
- Index bug fixed: har channel ko unsubscribe se pehle us ke handle (`/@...`) / name se dobara dhoonda jata hai — list shift hone par galat channel unsubscribe nahi hoga.
- Confirm dialog ka fixed 900ms wait hata diya — ab 3 sec tak polling se wait karta hai, phir result verify karta hai.
- `storage` ab waqai use hota hai: delay/limit settings + last scanned list device par save hoti hai, popup dobara khulne par restore hoti hai.
- Popup rows `innerHTML` ki jagah `createElement` / `textContent` se bante hain; avatar sirf YouTube image hosts se load hota hai.
- Progress % ab run ke total par based hai, checked boxes par nahi.
- Firefox manifest se duplicate `service_worker` hata diya (sirf `scripts` raha).
- Scroll & Load All ab step-scroll karta hai, ek jump ki jagah.

## Status
Built, syntax-checked (`node --check` passed for all JS, manifest JSON valid).
**Live test NOT done by Muse** — YouTube needs your logged-in account. Test with 2–3 channels first and tell Muse what happened (how many found, any error in the log).
**Screenshots warning:** `submission-pack/assets/` wali 5 screenshots mockups hain (fake channel names: Tech Daily, Cooking With Sara...), asal YouTube page ki nahi. Store review mein ye misleading samjhi ja sakti hain — live test ke baad asal popup + asal page ki screenshots dobara lo, phir submit karo.
