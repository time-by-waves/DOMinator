/**
 * DOMinator Popup Script (Basic Mode)
 * Minimal UI: a single toggle button reflecting enabled state.
 */

const toggleBtn = document.getElementById('toggle-btn');
let isEnabled = false;

async function init() {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getState' });
    isEnabled = !!(response && response.enabled);
    updateButton();
  } catch (error) {
    console.error('Failed to get extension state:', error);
  }
}

function updateButton() {
  if (!toggleBtn) return;
  toggleBtn.textContent = isEnabled ? 'Disable' : 'Enable';
  toggleBtn.className = isEnabled ? 'toggle-btn active' : 'toggle-btn';
  toggleBtn.setAttribute('aria-pressed', String(isEnabled));
}

if (toggleBtn) {
  toggleBtn.addEventListener('click', async () => {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'toggle' });
      isEnabled = !!(response && response.enabled);
      updateButton();
    } catch (error) {
      console.error('Failed to toggle extension:', error);
    }
  });
}

document.addEventListener('DOMContentLoaded', init);