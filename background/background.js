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
chrome.runtime.onInstalled.addListener(() => {
  console.log('DOMinator installed/updated');
  // Set default preferences
  chrome.storage.local.set({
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
chrome.action.onClicked.addListener(async (tab) => {
  console.log('Extension icon clicked');

  try {
    // Try to send message to content script
    await chrome.tabs.sendMessage(tab.id, {
      action: 'toggle'
    });
  } catch (error) {
    console.log('Content script not loaded, injecting scripts...');
    // Content script not loaded yet, inject it
    await injectContentScripts(tab.id);

    // Wait a bit for scripts to initialize
    setTimeout(async () => {
      try {
        await chrome.tabs.sendMessage(tab.id, {
          action: 'toggle'
        });
      } catch (e) {
        console.error('Failed to communicate with content script:', e);
      }
    }, 100);
  }
});

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  switch (command) {
    case 'toggle-dominator':
      // Simulate extension icon click
      chrome.action.onClicked.dispatch(tab);
      break;
    case 'select-parent':
    case 'select-child':
    case 'toggle-css':
      chrome.tabs.sendMessage(tab.id, { action: command });
      break;
  }
});

// Message handler
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request);

  switch (request.action) {
    case 'getState':
      sendResponse({ enabled: extensionState.enabled });
      break;
    case 'savePreference':
      chrome.storage.local.set({ [request.key]: request.value });
      break;
    case 'getPreferences':
      chrome.storage.local.get().then(sendResponse);
      return true; // Will respond asynchronously
    case 'toggleViaPopup':
      // Handle toggle request from popup when content script isn't ready
      if (request.tabId) {
        chrome.action.onClicked.dispatch({ id: request.tabId });
      }
      sendResponse({ enabled: extensionState.enabled });
      break;
  }
});

// Helper function to inject content scripts
async function injectContentScripts(tabId) {
  const scripts = [
    'content/modules/utils.js',
    'content/modules/storage.js',
    'content/modules/selector.js',
    'content/modules/manipulator.js',
    'content/modules/class-stripper.js',
    'content/modules/domination-mode.js',
    'content/modules/ui-manager.js',
    'content/modules/core.js',
    'content/main.js'
  ];

  try {
    // Inject CSS first
    await chrome.scripting.insertCSS({
      target: { tabId },
      files: ['styles/injected.css']
    });

    // Then inject scripts in order
    for (const script of scripts) {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: [script]
      });
    }

    console.log('Content scripts injected successfully');
  } catch (error) {
    console.error('Failed to inject content scripts:', error);
  }
}