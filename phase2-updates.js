/**
 * HISTORICAL NOTES, June 2025. Not loaded by the extension.
 * Paste-in instructions for wiring Phase 2 into the Phase 1 files. Only some
 * were applied (see README.md). This branch is frozen; main is the live project.
 */

/**
 * Phase 2 Updates for Existing Modules
 */

// ============ Update main.js ============
// Add to initializeModules function:
`
  // Initialize Phase 2 modules
  DOMinator.modules.history.init(DOMinator);
  DOMinator.modules.focusMode.init(DOMinator);
  DOMinator.modules.duplication.init(DOMinator);
  DOMinator.modules.handles.init(DOMinator);
  DOMinator.modules.tutorial.init(DOMinator);
  
  // Setup duplication keyboard shortcuts
  DOMinator.modules.duplication.setupKeyboardShortcuts();
`

// Add to module definitions:
`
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
    tutorial: window.DominatorTutorial
  };
`

// ============ Update manipulator.js ============
// Replace all modification functions to use history:
`
  // Toggle CSS for element
  function toggleCSS(element) {
    if (!element) return;
    
    const currentStyle = element.getAttribute('style');
    const hadOriginal = originalStyles.has(element);
    const originalStyle = hadOriginal ? originalStyles.get(element) : currentStyle;
    const newStyle = hadOriginal ? originalStyle : '';
    
    // Create history command
    const command = new DominatorHistory.StyleCommand(
      element,
      'style',
      currentStyle,
      newStyle,
      'Toggle CSS'
    );
    
    command.execute = () => {
      if (newStyle === null || newStyle === '') {
        element.removeAttribute('style');
        originalStyles.delete(element);
      } else {
        element.setAttribute('style', newStyle);
        originalStyles.set(element, currentStyle);
      }
      emitUpdateEvent(element);
    };
    
    command.undo = () => {
      if (currentStyle === null || currentStyle === '') {
        element.removeAttribute('style');
      } else {
        element.setAttribute('style', currentStyle);
      }
      if (hadOriginal) {
        originalStyles.set(element, originalStyle);
      } else {
        originalStyles.delete(element);
      }
      emitUpdateEvent(element);
    };
    
    dominator.modules.history.execute(command);
  }

  // Resize element
  function resize(element, dimensions) {
    if (!element) return;
    
    const oldTransform = {
      width: element.style.width,
      height: element.style.height,
      display: element.style.display,
      position: element.style.position
    };
    
    const newTransform = { ...oldTransform };
    
    if (dimensions.width !== undefined) {
      newTransform.width = dimensions.width;
    }
    if (dimensions.height !== undefined) {
      newTransform.height = dimensions.height;
    }
    
    // Ensure element is block-level if needed
    const display = window.getComputedStyle(element).display;
    if (display === 'inline') {
      newTransform.display = 'inline-block';
    }
    
    // Create and execute command
    const command = new DominatorHistory.TransformCommand(
      element,
      newTransform,
      'Resize element'
    );
    
    dominator.modules.history.execute(command);
    emitUpdateEvent(element);
  }

  // Similar updates for move, setOpacity, setBackgroundColor, setTextColor
`

// ============ Update ui-manager.js ============
// Add to toolbar creation:
`
  // Phase 2 controls
  
  // Focus mode button
  const focusGroup = createControlGroup([
    createButton('Focus', 'toggle-focus', 'Toggle focus mode (F)')
  ]);
  
  // Duplication controls
  const duplicationControls = dominator.modules.duplication.createDuplicationUI();
  const duplicationGroup = createControlGroup([duplicationControls]);
  
  // History controls
  const historyGroup = createControlGroup([
    createButton('↶', 'undo', 'Undo (Ctrl+Z)'),
    createButton('↷', 'redo', 'Redo (Ctrl+Y)')
  ]);
  
  // Tutorial button
  const helpGroup = createControlGroup([
    createButton('?', 'tutorial', 'Show tutorial')
  ]);
  
  // Add to toolbar
  toolbarContent.appendChild(focusGroup);
  toolbarContent.appendChild(duplicationGroup);
  toolbarContent.appendChild(historyGroup);
  toolbarContent.appendChild(helpGroup);
`

// Update handleButtonClick:
`
  case 'toggle-focus':
    dominator.modules.focusMode.toggle();
    event.target.classList.toggle('active', dominator.modules.focusMode.getIsActive());
    break;
  case 'undo':
    dominator.modules.history.undo();
    break;
  case 'redo':
    dominator.modules.history.redo();
    break;
  case 'tutorial':
    dominator.modules.tutorial.restart();
    break;
`

// Add focus mode preset selector:
`
  // Create focus mode settings
  function createFocusModeSettings() {
    const container = DominatorUtils.createElement('div', {
      class: 'focus-settings',
      style: { display: 'flex', gap: '4px', alignItems: 'center' }
    });
    
    const presetSelect = DominatorUtils.createElement('select', {
      title: 'Focus mode preset'
    });
    
    ['default', 'video', 'article', 'image'].forEach(preset => {
      const option = DominatorUtils.createElement('option', {
        value: preset
      }, [preset.charAt(0).toUpperCase() + preset.slice(1)]);
      presetSelect.appendChild(option);
    });
    
    presetSelect.addEventListener('change', (e) => {
      dominator.modules.focusMode.applyPreset(e.target.value);
    });
    
    // Intensity slider
    const intensitySlider = createRangeSlider('focus-intensity', 0, 100, 'Dim intensity', 80);
    intensitySlider.addEventListener('input', (e) => {
      dominator.modules.focusMode.updateSettings({
        dimIntensity: e.target.value / 100
      });
    });
    
    container.appendChild(presetSelect);
    container.appendChild(intensitySlider);
    
    return container;
  }
`

// ============ Update selector.js ============
// Add to handleMouseMove to emit hover event:
`
  if (element !== hoveredElement) {
    removeHoverEffect();
    applyHoverEffect(element);
    hoveredElement = element;
    
    // Emit hover event for tutorial
    document.dispatchEvent(new CustomEvent('dominator:elementHovered', {
      detail: { element }
    }));
  }
`

// Add keyboard shortcut for focus mode:
`
  case 'f':
  case 'F':
    if (!e.ctrlKey && !e.metaKey && selectedElement) {
      e.preventDefault();
      dominator.modules.focusMode.toggle();
    }
    break;
`

// ============ Update styles/injected.css ============
`
/* Phase 2 UI elements */
#dominator-history-widget,
#dominator-focus-overlay,
#dominator-handles,
#dominator-tutorial {
  all: initial;
  font-family: system-ui, -apple-system, sans-serif !important;
}

/* Clone indicators */
.dominator-clone-indicator {
  font-family: system-ui, -apple-system, sans-serif !important;
  user-select: none !important;
}

/* Prevent selection of Phase 2 UI */
#dominator-history-widget *,
#dominator-focus-overlay *,
#dominator-handles *,
#dominator-tutorial * {
  user-select: none !important;
  -webkit-user-select: none !important;
}

/* Handle hover states */
.resize-handle:hover {
  transform: scale(1.2) !important;
}

.rotation-wheel:hover {
  filter: brightness(1.2) !important;
}

/* Focus mode active state */
body.dominator-focus-active {
  overflow: hidden !important;
}

/* Smooth transitions for manipulated elements */
[data-dominator-modified="true"] {
  transition: transform 0.2s ease-out !important;
}
`

// ============ Update manifest.json ============
// Add new content script files:
`
"content_scripts": [
  {
    "matches": ["<all_urls>"],
    "js": [
      "content/modules/utils.js",
      "content/modules/storage.js",
      "content/modules/history.js",
      "content/modules/selector.js",
      "content/modules/manipulator.js",
      "content/modules/focus-mode.js",
      "content/modules/duplication.js",
      "content/modules/handles.js",
      "content/modules/tutorial.js",
      "content/modules/ui-manager.js",
      "content/main.js"
    ],
    "css": ["styles/injected.css"],
    "run_at": "document_idle",
    "all_frames": false
  }
]
`

// ============ Update background.js ============
// Add to injectContentScripts function:
`
const scripts = [
  'content/modules/utils.js',
  'content/modules/storage.js',
  'content/modules/history.js',
  'content/modules/selector.js',
  'content/modules/manipulator.js',
  'content/modules/focus-mode.js',
  'content/modules/duplication.js',
  'content/modules/handles.js',
  'content/modules/tutorial.js',
  'content/modules/ui-manager.js',
  'content/main.js'
];
`

// ============ Performance Optimizations ============
// Add to utils.js:
`
  // Request animation frame helper
  function rafSchedule(callback) {
    let scheduled = false;
    return (...args) => {
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          callback(...args);
        });
      }
    };
  }
  
  // Memory-efficient clone tracking
  function createWeakSet() {
    if (typeof WeakSet !== 'undefined') {
      return new WeakSet();
    }
    // Fallback for older browsers
    const weakMap = new WeakMap();
    return {
      add(obj) { weakMap.set(obj, true); },
      has(obj) { return weakMap.has(obj); },
      delete(obj) { return weakMap.delete(obj); }
    };
  }
`

// ============ Keyboard Shortcuts Summary ============
`
Phase 2 Keyboard Shortcuts:
- F: Toggle focus mode
- D: Duplicate selected element
- Ctrl+Z: Undo
- Ctrl+Y: Redo
- Shift (while resizing): Maintain aspect ratio
- Shift (while rotating): Snap to 15° increments
- Esc (in focus mode): Exit focus mode
- Esc (in tutorial): Skip tutorial
`