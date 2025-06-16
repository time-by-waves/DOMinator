/**
 * DOMinator Storage Module
 * Handles all browser storage operations
 */

window.DominatorStorage = (() => {

  // Get all preferences
  async function getPreferences() {
    try {
      const result = await browser.storage.local.get();
      return result || {};
    } catch (error) {
      console.error('DOMinator: Error getting preferences:', error);
      return {};
    }
  }

  // Save preference
  async function savePreference(key, value) {
    try {
      await browser.storage.local.set({ [key]: value });
    } catch (error) {
      console.error('DOMinator: Error saving preference:', error);
    }
  }

  // Get specific preference
  async function getPreference(key) {
    try {
      const result = await browser.storage.local.get(key);
      return result[key];
    } catch (error) {
      console.error('DOMinator: Error getting preference:', error);
      return null;
    }
  }

  // Save element modifications (for future persistence feature)
  async function saveModifications(url, modifications) {
    try {
      const key = `modifications_${url}`;
      await browser.storage.local.set({ [key]: modifications });
    } catch (error) {
      console.error('DOMinator: Error saving modifications:', error);
    }
  }

  // Get saved modifications for URL
  async function getModifications(url) {
    try {
      const key = `modifications_${url}`;
      const result = await browser.storage.local.get(key);
      return result[key] || [];
    } catch (error) {
      console.error('DOMinator: Error getting modifications:', error);
      return [];
    }
  }

  // Clear all data
  async function clearAll() {
    try {
      await browser.storage.local.clear();
    } catch (error) {
      console.error('DOMinator: Error clearing storage:', error);
    }
  }

  return {
    getPreferences,
    savePreference,
    getPreference,
    saveModifications,
    getModifications,
    clearAll
  };
})();