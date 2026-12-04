# All-Browsers Submission Prompt — YouTube Bulk Unsubscribe v1.0.0 (FREE-only)

Ye file 2 cheezain hai:
1. **Upar wala MASTER PROMPT** — isko copy karke kisi bhi AI (Muse / ChatGPT) ko do,
woh tumhare liye har store ki listing tayyar kar dega.
2. **Neeche tayyar listing + checklist** — maine pehle se bana di hai, taake prompt
ke bina bhi tum seedha submit kar sako.

---

## 1) MASTER PROMPT — copy-paste karo

```
You are my store-submission assistant for a browser extension.
Prepare a complete submission pack for ALL browsers from ONE codebase,
do NOT change the extension code unless a store requires it.

EXTENSION (facts only, do not invent features):
- Name: YouTube Bulk Unsubscribe
- Version: 1.0.0, Manifest V3, FREE-only, no payment, no account, no server
- What it does: On youtube.com/feed/channels it scans subscribed channels,
the user ticks channels, clicks Start, and it clicks Subscribed → Unsubscribe
one by one with a user-chosen delay (default 3 sec). Shows progress + log.
- Permissions: activeTab, storage, tabs. Host permission: https://www.youtube.com/* only.
- Data collection: NONE. No analytics, no tracking, no ads, no third-party code.
All code is bundled in the zip. No remotely hosted code.
- Files in the folder: manifest.json, popup.html/css/js, content.js, background.js,
icons 16/48/128, README.md. Chrome manifest uses background.service_worker.

TASK — produce, store by store, in this order:
1. Chrome Web Store, 2. Microsoft Edge Add-ons, 3. Firefox Add-ons (AMO), 4. Opera Add-ons

FOR EACH STORE give me:
a) Exact zip to upload (which file, and what is different in it vs Chrome)
b) Developer account: fee, dashboard URL, review time
c) Listing copy ready to paste: display name, short description (respect that
store's character limit), full description, category, language (English),
single-purpose statement, permission justifications for EVERY permission
and host permission, privacy-practices / data-collection answers
d) Assets checklist with exact sizes: store icon, screenshots, promo tiles
e) Common rejection reasons for THIS extension and how to fix them before submitting
f) A step-by-step submit checklist I can tick off

RULES:
- Chrome and Edge use the SAME zip. Opera also uses the Chrome zip.
For Edge, remove the word "Chrome" from the name/description.
- Firefox needs a SEPARATE manifest only: background.scripts (not service_worker),
browser_specific_settings.gecko.id (stable, never change it after first upload),
strict_min_version 142.0, and data_collection_permissions declaring no collection.
Code files do NOT change — chrome.* APIs work in Firefox.
Run / tell me to run: npx addons-linter@latest on the Firefox build before upload.
- Do NOT invent a price, a Pro version, a website, or a support email I did not give.
If a field needs my input (support email / privacy-policy URL), write [YOUR ___ HERE]
clearly instead of guessing.
- Keep every description honest: it clicks buttons like a human, it is not the
official YouTube API, it only works on /feed/channels, keep the tab open while running.
- End with a one-page table: Store | Fee | Zip file | Review time | 1 special requirement.
```

---

## 2) Tayyar listing — seedha paste karo

### Name (sab stores, Edge mein "Chrome" word mat likhna)
**YouTube Bulk Unsubscribe**

### Short description — Chrome (132 chars max)
```
Unsubscribe from many YouTube channels at once — tick, Start, done one by one.
```
Count: 79 chars — limit ke andar hai.

### Short description — Edge (200 chars max, wohi text chalega)
Wohi upar wala.

### Full description (sab stores — same text)
```
Clean up your YouTube subscriptions in minutes — without unsubscribing one by one.

YouTube Bulk Unsubscribe works on your Subscriptions page (youtube.com/feed/channels):
1. Open the Subscriptions page
2. Scan Channels — or Scroll & Load All if you have many subscriptions
3. Tick the channels you want to remove
4. Click Start — it clicks Subscribed → Unsubscribe one by one, with a safe delay

Features:
• Bulk unsubscribe with checkboxes — Select All / Deselect All
• Scroll & Load All to load your full subscription list
• Safe delay between unsubscribes (2 / 3 / 5 / 8 sec, default 3 sec)
• Batch limit (10 / 25 / 50 / 100 / All selected) and Stop button
• Live progress bar, success / failed count, and a log

Free, no account, no server. Your channel list never leaves your browser.

Important: this clicks the same buttons you would click yourself — it is not
the official YouTube API. Keep the YouTube tab open while it runs, and test
with 2–3 channels first. Unsubscribing very fast can make YouTube temporarily
pause the action, so use the 3-second delay and run in batches.
```

### Category
Chrome: **Productivity** (ya Tools) • Edge: Productivity • Firefox: Other / Productivity • Opera: Productivity

### Single purpose (Chrome Privacy tab — 1 sentence)
```
To unsubscribe from multiple YouTube channels from the user's Subscriptions page, one by one.
```

### Permission justifications (har store mein yahi likhna)
| Permission | Justification |
|---|---|
| activeTab, tabs | To find the user's open YouTube Subscriptions tab and send it the scan / unsubscribe commands. |
| storage | To remember the user's delay and batch-limit settings and the last scanned channel list on their own device only. Nothing leaves the browser. |
| Host: https://www.youtube.com/* | To read the channel list and click Unsubscribe on youtube.com/feed/channels only. No other site is accessed. |

### Data collection (har store mein yahi jawab)
**We collect nothing.** No personal data, no browsing history, no watch history,
no account details, no analytics, no tracking, no ads. Privacy policy file:
`submission-pack/privacy-policy.md` — isko kisi public URL par host karo
(GitHub Pages free hai) aur woh URL store mein dalo. `https://abdulahirani.github.io/youtube-bulk-unsubscribe/privacy-policy.html`

### Support email / website
`business.gundkatira@gmail.com` — ye field khali mat chhoro, store is ke bina submit nahi hone dega.

---

## 3) Store-by-store table

| Store | Fee | Zip to upload | Review time | 1 special requirement |
|---|---|---|---|---|
| **Chrome Web Store** | $5 one-time | `youtube-bulk-unsubscribe-chrome-edge-v1.0.0.zip` | A few days, up to a few weeks | Privacy practices tab + single purpose. Dashboard: chrome.google.com/webstore/devconsole |
| **Edge Add-ons** | Free | **SAME zip as Chrome** | Up to 7 business days | "Chrome" word name/description se hatao. Dashboard: Partner Center → Microsoft Edge |
| **Firefox Add-ons (AMO)** | Free | `youtube-bulk-unsubscribe-firefox-v1.0.0.zip` (alag manifest) | Up to 24 hours, manual review longer | Gecko ID + `data_collection_permissions` + `strict_min_version 142.0`. Pehle `npx addons-linter` chalao. ID kabhi mat badalna. |
| **Opera Add-ons** | Free | `youtube-bulk-unsubscribe-opera-v1.0.0.zip` (Chrome zip ki copy) | A few days | Opera ke apne acceptance criteria — Chrome wali listing hi chalegi. |
| Brave / Vivaldi / Arc | — | **Kuch nahi karna** | — | Ye browsers Chrome Web Store se hi install karte hain. |

> Order: **Chrome pehle → Edge → Firefox → Opera.** Chrome sab se bara reach hai
> aur uski ek fee hai. Edge sab se asaan win hai — same zip. Firefox sab se zyada
> kaam mangta hai (alag manifest), is liye aakhir mein nahi, teesre number par.
> Build one Manifest V3 extension, then register on each store: Chrome ($5 one-time),
> Firefox (free), Edge (free).

### Firefox mein kya alag hai (sirf manifest, code same)
- Chrome: `background: { service_worker: "background.js"}`
- Firefox: `background: { scripts: ["background.js"], service_worker: "background.js"}`
— Chrome `service_worker` parhta hai, Firefox `scripts` parhta hai. Ek file, dono browsers.
- `browser_specific_settings.gecko.id` — Firefox ko explicit ID chahiye, Chrome khud bana leta hai.
- `data_collection_permissions` — Nov 2025 se har nayi AMO extension ko declare karna hota hai
ke woh kya collect karti hai, jawab "nothing" ho to bhi.
- `strict_min_version: "142.0"` — is field ke liye ye floor chahiye, warna linter fail hota hai.
- Hamari extension mein `chrome.*` APIs hain — Firefox unko alias ke tor par support karta hai, code change nahi chahiye.

---

## 4) Assets checklist (ek dafa banao, har store mein wohi)

| Asset | Size | Kahan chahiye |
|---|---|---|
| Store icon | **128×128 PNG** | Sab stores, manifest mein bhi hai |
| Screenshots | **1280×800** (ya 640×400), kam se kam 1, zyada se zyada 5 (Edge: 6) | Sab stores |
| Small promo tile | 440×280 | Chrome (optional) |
| Large promo tile | 920×680 | Chrome (featured ke liye) |
| Marquee | 1400×560 | Chrome (homepage feature) |

Screenshot ideas (real YouTube page par lo, fake mat banao):
1. Popup khula hua, channels ki list tick ke saath
2. Scan ke baad "Found 47 channels" wala status
3. Progress bar chalte hue — "12 / 50 done"
4. YouTube Subscriptions page par extension kaam karte hue

---

## 5) Submit karne se pehle — reject hone se bachne ki checklist

- [] Zip mein `manifest.json` root par hai, kisi subfolder mein nahi
- [] Permissions sirf wohi hain jo use hoti hain — `<all_urls>` nahi hai
- [] Sara code zip ke andar hai — remotely hosted code nahi hai (MV3 mein mana hai)
- [] Privacy policy URL live hai aur khulti hai
- [] Listing, single purpose, aur asal kaam — teeno ek hi baat kehte hain
- [] Screenshots real hain, extension ka asal UI dikhate hain
- [] Firefox zip par `npx addons-linter` zero errors
- [] Version har jagah same hai: 1.0.0
- [] Edge listing se "Chrome" word hata diya

---

## 6) Files is pack mein

```
submission-pack/
SUBMISSION-PROMPT.md ← ye file (prompt + listing + checklist)
privacy-policy.md ← host karke URL store mein dalo
build-all-browsers.sh ← 3 zips banane ki script
firefox/manifest.json ← Firefox wala manifest (gecko id andar hai)
youtube-bulk-unsubscribe-chrome-edge-v1.0.0.zip ← Chrome + Edge
youtube-bulk-unsubscribe-firefox-v1.0.0.zip ← Firefox (AMO)
youtube-bulk-unsubscribe-opera-v1.0.0.zip ← Opera
```

Dobara build karna ho to: `bash submission-pack/build-all-browsers.sh`
