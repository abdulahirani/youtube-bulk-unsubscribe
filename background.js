// Background service worker — minimal, only opens the subscriptions page
// when asked. No tracking, no network calls.
chrome.runtime.onInstalled.addListener(() => {
  console.log('YouTube Bulk Unsubscribe installed');
});
