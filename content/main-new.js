// This file can be deleted - it's a duplicate of main.js
 * DOMinator Content Script Main Controller
  * Coordinates all modules and manages extension state
    */

      (() => {
        // Prevent multiple initializations
        if (window.__dominatorInitialized) return;
        window.__dominatorInitialized = true;

        // Global DOMinator instance
        class DOMinator {
          constructor() {
            this.isActive = false;
            this.selector = null;
            this.manipulator = null;
            this.uiManager = null;
            this.classStripper = null;
            this.dominationMode = null;
          }

          async init() {
            // Check if already initialized
            if (this.isActive) return;

            console.log('Initializing DOMinator...');

            try {
              // Check if required modules are available
              if (!window.ElementSelector) {
                console.error('ElementSelector not found');
                return;
              }
              if (!window.ElementManipulator) {
                console.error('ElementManipulator not found');
                return;
              }
              if (!window.UIManager) {
                console.error('UIManager not found');
                return;
              }
              if (!window.ClassStripper) {
                console.error('ClassStripper not found');
                return;
              }
              if (!window.DominationMode) {
                console.error('DominationMode not found');
                return;
              }

              // Initialize modules
              this.selector = new window.ElementSelector();
              this.manipulator = new window.ElementManipulator();
              this.classStripper = new window.ClassStripper();
              this.dominationMode = new window.DominationMode();
              this.uiManager = new window.UIManager(
                this.selector,
                this.manipulator,
                this.classStripper,
                this.dominationMode
              );

              // Start modules
              this.selector.init();
              this.uiManager.init();

              this.isActive = true;

              // Load settings
              await this.loadSettings();

              console.log('DOMinator activated!');
            } catch (error) {
              console.error('Failed to initialize DOMinator:', error);
            }
          }

          destroy() {
            if (!this.isActive) return;

            console.log('Destroying DOMinator...');

            // Cleanup modules
            if (this.selector) {
              this.selector.destroy();
              this.selector = null;
            }

            if (this.uiManager) {
              this.uiManager.destroy();
              this.uiManager = null;
            }

            // Restore all modifications
            if (this.manipulator) {
              this.manipulator.restoreAll();
              this.manipulator = null;
            }

            if (this.classStripper) {
              this.classStripper.restoreAll();
              this.classStripper = null;
            }

            if (this.dominationMode) {
              this.dominationMode.restore();
              this.dominationMode = null;
            }

            this.isActive = false;

            console.log('DOMinator deactivated!');
          }

          toggle() {
            if (this.isActive) {
              this.destroy();
            } else {
              this.init();
            }
          }

          async loadSettings() {
            try {
              const settings = await window.DOMStorage.getSettings();
              // Apply settings to modules
              console.log('Settings loaded:', settings);
            } catch (error) {
              console.error('Failed to load settings:', error);
            }
          }
        }

        // Create global instance
        window.dominator = new DOMinator();

        // Message listener from background script
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
          console.log('Content script received message:', request);

          switch (request.action) {
            case 'toggle':
              window.dominator.toggle();
              sendResponse({
                success: true,
                active: window.dominator.isActive
              });
              break;
            case 'getState':
              sendResponse({
                active: window.dominator.isActive
              });
              break;
            default:
              console.log('Unknown action:', request.action);
              sendResponse({ success: false, error: 'Unknown action' });
          }

          return true; // Keep message channel open for async response
        });

        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => {
            console.log('DOM loaded, DOMinator ready to initialize');
          });
        } else {
          console.log('DOM already loaded, DOMinator ready to initialize');
        }

        // Clean up on page unload
        window.addEventListener('beforeunload', () => {
          if (window.dominator) {
            window.dominator.destroy();
          }
        });

        console.log('DOMinator content script loaded');
      })();
