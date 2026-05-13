// Background service worker — Milestone 4 scaffold
chrome.runtime.onInstalled.addListener(() => {
  console.log('JobApply Copilot installed');
});

// Future: relay profile data from web app to content scripts
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_PROFILE') {
    chrome.storage.local.get('profile', (data) => {
      sendResponse({ profile: data.profile ?? null });
    });
    return true;
  }
});
