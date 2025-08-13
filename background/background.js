/**
 * DOMinator Background Script (Basic Mode)
 * Maintains a simple enabled/disabled state and exposes it to the popup.
 */

let enabled = false;

async function loadState() {
  const data = await chrome.storage.local.get({ enabled: false });
  enabled = !!data.enabled;
  await updateActionUI();
}

async function saveState() {
  await chrome.storage.local.set({ enabled });
  await updateActionUI();
}

async function updateActionUI() {
  try {
    await chrome.action.setTitle({ title: enabled ? 'DOMinator: Enabled' : 'DOMinator: Disabled' });
    // Optionally, set badge text/color to reflect state
    await chrome.action.setBadgeText({ text: enabled ? 'ON' : '' });
    if (enabled) {
      await chrome.action.setBadgeBackgroundColor({ color: '#3A86FF' });
    }
  } catch (e) {
    // Some browsers may not support badges; ignore
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  await loadState();
});

chrome.runtime.onStartup.addListener(async () => {
  await loadState();
});

chrome.action.onClicked.addListener(async () => {
  enabled = !enabled;
  await saveState();
});

// Message handler for popup
chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  switch (request.action) {
    case 'getState':
      sendResponse({ enabled });
      return; 
    case 'toggle':
      enabled = !enabled;
      saveState();
      sendResponse({ enabled });
      return;
    default:
      sendResponse({ ok: false });
  }
});

// Initialize immediately
loadState();