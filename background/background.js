/**
 * DOMinator Background Script
 * Manages extension lifecycle, message routing, and command handling
 */

// Extension state
let extensionState = {
  enabled: false,
  activeTabId: null
};

// Initialize extension
browser.runtime.onInstalled.addListener(() => {
  console.log('DOMinator installed/updated');
  // Set default preferences
  browser.storage.local.set({
    enabled: false,
    borderColor: '#4A90E2',
    borderWidth: 2,
    shortcuts: {
      toggle: 'Ctrl+Shift+D',
      selectParent: 'Ctrl+Up',
      selectChild: 'Ctrl+Down',
      toggleCSS: 'Ctrl+Shift+C'
    }
  });
});

// Handle browser action (toolbar icon) clicks
browser.action.onClicked.addListener(async (tab) => {
  extensionState.enabled = !extensionState.enabled;
  extensionState.activeTabId = tab.id;

  // Update icon to reflect state
  updateIcon(extensionState.enabled);

  // Notify content script
  try {
    await browser.tabs.sendMessage(tab.id, {
      action: 'toggle',
      enabled: extensionState.enabled
    });
  } catch (error) {
    // Content script not loaded yet, inject it
    await injectContentScripts(tab.id);
    await browser.tabs.sendMessage(tab.id, {
      action: 'toggle',
      enabled: extensionState.enabled
    });
  }
});

// Handle keyboard shortcuts
browser.commands.onCommand.addListener(async (command) => {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });

  switch (command) {
    case 'toggle-dominator':
      browser.action.onClicked.dispatch(tab);
      break;
    case 'select-parent':
    case 'select-child':
    case 'toggle-css':
      browser.tabs.sendMessage(tab.id, { action: command });
      break;
  }
});

// Message handler
browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'getState':
      sendResponse({ enabled: extensionState.enabled });
      break;
    case 'savePreference':
      browser.storage.local.set({ [request.key]: request.value });
      break;
    case 'getPreferences':
      browser.storage.local.get().then(sendResponse);
      return true; // Will respond asynchronously
  }
});

// Helper functions
function updateIcon(enabled) {
  const path = enabled ? {
    16: 'icons/icon-16-active.png',
    32: 'icons/icon-32-active.png'
  } : {
    16: 'icons/icon-16.png',
    32: 'icons/icon-32.png'
  };

  browser.action.setIcon({ path });
  browser.action.setTitle({
    title: `DOMinator - ${enabled ? 'Active' : 'Click to activate'}`
  });
}

async function injectContentScripts(tabId) {
  const scripts = [
    'content/modules/utils.js',
    'content/modules/storage.js',
    'content/modules/selector.js',
    'content/modules/manipulator.js',
    'content/modules/ui-manager.js',
    'content/main.js'
  ];

  for (const script of scripts) {
    await browser.scripting.executeScript({
      target: { tabId },
      files: [script]
    });
  }

  await browser.scripting.insertCSS({
    target: { tabId },
    files: ['styles/injected.css']
  });
}