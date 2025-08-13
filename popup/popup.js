/**
 * DOMinator Popup Script
 * Controls the extension popup interface
 */

// Get UI elements
const toggleBtn = document.getElementById('toggle-btn');

let isEnabled = false;

// Initialize popup
async function init() {
  try {
    // Get current state from background script
    const response = await chrome.runtime.sendMessage({ action: 'getState' });
    isEnabled = response.enabled;
    updateButton();
  } catch (error) {
    console.error('Failed to get extension state:', error);
  }
}

// Update button text and state
function updateButton() {
  if (toggleBtn) {
    toggleBtn.textContent = isEnabled ? 'Disable' : 'Enable';
    toggleBtn.className = isEnabled ? 'toggle-btn active' : 'toggle-btn';
  }
}

// Handle toggle button click
if (toggleBtn) {
  toggleBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // Send toggle message to content script
      const response = await chrome.tabs.sendMessage(tab.id, {
        action: 'toggle'
      });

      if (response && response.success !== undefined) {
        isEnabled = response.active;
        updateButton();
      }
    } catch (error) {
      console.error('Failed to toggle extension:', error);
      // If content script not loaded, trigger via background script
      chrome.action.onClicked.dispatch({ id: tab.id });
    }
  });
}

// Initialize when popup opens
document.addEventListener('DOMContentLoaded', init);