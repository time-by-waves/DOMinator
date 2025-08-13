/**
 * DOMinator Storage Module
 * Handles all browser storage operations
 */

window.DOMStorage = {
  // Keys for different storage types
  KEYS: {
    SETTINGS: 'dominator_settings',
    MODIFICATIONS: 'dominator_modifications',
    HISTORY: 'dominator_history'
  },

  // Save settings
  async saveSettings(settings) {
    try {
      await chrome.storage.sync.set({
        [this.KEYS.SETTINGS]: settings
      });
      return true;
    } catch (error) {
      console.error('Failed to save settings:', error);
      return false;
    }
  },

  // Get settings
  async getSettings() {
    try {
      const result = await chrome.storage.sync.get(this.KEYS.SETTINGS);
      return result[this.KEYS.SETTINGS] || this.getDefaultSettings();
    } catch (error) {
      console.error('Failed to get settings:', error);
      return this.getDefaultSettings();
    }
  },

  // Default settings
  getDefaultSettings() {
    return {
      borderColor: '#FF006E',
      borderWidth: 2,
      enableHoverEffects: true,
      enableKeyboardShortcuts: true,
      autoSaveModifications: false,
      uiPosition: 'top-right'
    };
  },

  // Save element modifications
  async saveModification(elementPath, modifications) {
    try {
      const mods = await this.getModifications();
      mods[elementPath] = {
        ...modifications,
        timestamp: Date.now()
      };
      await chrome.storage.local.set({
        [this.KEYS.MODIFICATIONS]: mods
      });
      return true;
    } catch (error) {
      console.error('Failed to save modification:', error);
      return false;
    }
  },

  // Get all modifications
  async getModifications() {
    try {
      const result = await chrome.storage.local.get(this.KEYS.MODIFICATIONS);
      return result[this.KEYS.MODIFICATIONS] || {};
    } catch (error) {
      console.error('Failed to get modifications:', error);
      return {};
    }
  },

  // Clear modifications
  async clearModifications() {
    try {
      await chrome.storage.local.remove(this.KEYS.MODIFICATIONS);
      return true;
    } catch (error) {
      console.error('Failed to clear modifications:', error);
      return false;
    }
  },

  // Add to history
  async addToHistory(action) {
    try {
      const history = await this.getHistory();
      history.push({
        ...action,
        timestamp: Date.now()
      });
      // Keep only last 100 actions
      if (history.length > 100) {
        history.shift();
      }
      await chrome.storage.local.set({
        [this.KEYS.HISTORY]: history
      });
      return true;
    } catch (error) {
      console.error('Failed to add to history:', error);
      return false;
    }
  },

  // Get history
  async getHistory() {
    try {
      const result = await chrome.storage.local.get(this.KEYS.HISTORY);
      return result[this.KEYS.HISTORY] || [];
    } catch (error) {
      console.error('Failed to get history:', error);
      return [];
    }
  }
};