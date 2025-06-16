/**
 * DOMinator Popup Script
 * Controls the extension popup interface
 */

// Get UI elements
const toggleSwitch = document.getElementById('toggle-extension');
const borderColorPicker = document.getElementById('border-color');

// Initialize popup
async function init() {
  // Get current state
  const response = await browser.runtime.sendMessage({ action: 'getState' });
  toggleSwitch.checked = response.enabled;

  // Get preferences
  const prefs = await browser.storage.local.get(['borderColor']);
  if (prefs.borderColor) {
    borderColorPicker.value = prefs.borderColor;
  }
}

// Handle toggle switch
toggleSwitch.addEventListener('change', async (e) => {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });

  // Send toggle message to content script
  try {
    await browser.tabs.sendMessage(tab.id, {
      action: 'toggle',
      enabled: e.target.checked
    });
  } catch (error) {
    // Content script not loaded, trigger browser action
    browser.runtime.sendMessage({ action: 'toggleViaPopup', tabId: tab.id });
  }
});

// Handle border color change
borderColorPicker.addEventListener('change', (e) => {
  browser.runtime.sendMessage({
    action: 'savePreference',
    key: 'borderColor',
    value: e.target.value
  });
});

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);