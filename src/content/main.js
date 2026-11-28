/**
 * DOMinator Content Script Main Controller
 * Coordinates all modules and manages extension state
 */

(() => {
  // Prevent multiple initializations
  if (window.__dominatorInitialized) return;
  window.__dominatorInitialized = true;

  // Extension state
  const DOMinator = {
    enabled: false,
    modules: {},
    selectedElement: null,
    preferences: {}
  };

  // Initialize modules
  async function initializeModules() {
    try {
      // Load preferences
      DOMinator.preferences = await DOMinator.modules.storage.getPreferences();

      // Initialize Phase 1 modules
      DOMinator.modules.selector.init(DOMinator);
      DOMinator.modules.manipulator.init(DOMinator);
      DOMinator.modules.uiManager.init(DOMinator);

      // Initialize Phase 2 modules
      DOMinator.modules.history.init(DOMinator);
      DOMinator.modules.focusMode.init(DOMinator);
      DOMinator.modules.duplication.init(DOMinator);
      DOMinator.modules.handles.init(DOMinator);
      DOMinator.modules.tutorial.init(DOMinator);

      // Setup duplication keyboard shortcuts
      DOMinator.modules.duplication.setupKeyboardShortcuts();

      // Set up event listeners
      setupEventListeners();

      console.log('DOMinator modules initialized');
    } catch (error) {
      console.error('DOMinator initialization error:', error);
    }
  }

  // Set up event listeners
  function setupEventListeners() {
    // Listen for selection changes
    document.addEventListener('dominator:elementSelected', (event) => {
      DOMinator.selectedElement = event.detail.element;
      DOMinator.modules.uiManager.showToolbar(event.detail.element);
    });

    // Listen for selection cleared
    document.addEventListener('dominator:selectionCleared', () => {
      DOMinator.selectedElement = null;
      DOMinator.modules.uiManager.hideToolbar();
    });

    // Listen for disable request
    document.addEventListener('dominator:disable', () => {
      disable();
    });

    // Listen for manipulation commands
    document.addEventListener('dominator:manipulate', (event) => {
      const { action, params } = event.detail;
      DOMinator.modules.manipulator[action](DOMinator.selectedElement, params);
    });
  }

  // Enable extension
  function enable() {
    DOMinator.enabled = true;
    document.body.classList.add('dominator-active');
    DOMinator.modules.selector.enable();
    console.log('DOMinator enabled');
  }

  // Disable extension
  function disable() {
    DOMinator.enabled = false;
    document.body.classList.remove('dominator-active');
    DOMinator.modules.selector.disable();
    DOMinator.modules.uiManager.hideAll();
    console.log('DOMinator disabled');
  }

  // Clean up on page unload
  function cleanup() {
    disable();
    // Remove all event listeners
    document.removeEventListener('dominator:elementSelected', () => { });
    document.removeEventListener('dominator:manipulate', () => { });
  }

  // Message handler from background script
  browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
      case 'toggle':
        request.enabled ? enable() : disable();
        break;
      case 'select-parent':
        if (DOMinator.enabled && DOMinator.selectedElement) {
          DOMinator.modules.selector.selectParent();
        }
        break;
      case 'select-child':
        if (DOMinator.enabled && DOMinator.selectedElement) {
          DOMinator.modules.selector.selectChild();
        }
        break;
      case 'toggle-css':
        if (DOMinator.enabled && DOMinator.selectedElement) {
          DOMinator.modules.manipulator.toggleCSS(DOMinator.selectedElement);
        }
        break;
    }
  });

  // Make modules available globally for this context
  DOMinator.modules = {
    utils: window.DominatorUtils,
    storage: window.DominatorStorage,
    selector: window.DominatorSelector,
    manipulator: window.DominatorManipulator,
    uiManager: window.DominatorUIManager,
    history: window.DominatorHistory,
    focusMode: window.DominatorFocusMode,
    duplication: window.DominatorDuplication,
    handles: window.DominatorHandles,
    tutorial: window.DominatorTutorial,

    // Brought over from feature/phase1. These are classes, so the shared
    // core creates one instance of each. None has a toolbar button yet.
    classStripper: new window.ClassStripper(),
    dominationMode: new window.DominationMode(),
    layoutAnalyzer: new window.LayoutAnalyzer(),
    contentExtractor: new window.ContentExtractor()
  };

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeModules);
  } else {
    initializeModules();
  }

  // Clean up on page unload
  window.addEventListener('beforeunload', cleanup);

  // Expose DOMinator for debugging
  window.DOMinator = DOMinator;
})();