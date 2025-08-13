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
    console.log('Initializing popup...');

    // Get current state from background script
    const response = await chrome.runtime.sendMessage({ action: 'getState' });
    isEnabled = response.enabled;
    updateButton();

    console.log('Popup initialized, extension enabled:', isEnabled);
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
      console.log('Toggle button clicked');

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      if (!tab) {
        console.error('No active tab found');
        return;
      }

      // Send toggle message to content script
      try {
        const response = await chrome.tabs.sendMessage(tab.id, {
          action: 'toggle'
        });

        if (response && response.success !== undefined) {
          isEnabled = response.active;
          updateButton();
          console.log('Extension toggled via content script, new state:', isEnabled);
        }
      } catch (contentError) {
        console.warn('Content script not ready, using background script fallback');

        // Fallback: notify background script
        const bgResponse = await chrome.runtime.sendMessage({
          action: 'toggleViaPopup',
          tabId: tab.id
        });

        if (bgResponse) {
          isEnabled = bgResponse.enabled;
          updateButton();
          console.log('Extension toggled via background script, new state:', isEnabled);
        }
      }
    } catch (error) {
      console.error('Failed to toggle extension:', error);
    }
  });
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
