/**
 * DOMinator Focus Mode Module
 * Isolates selected elements with dimming/blur effects
 */

window.DominatorFocusMode = (() => {
  let dominator;
  let isActive = false;
  let focusOverlay = null;
  let focusedElement = null;
  let originalStyles = new Map();
  let settings = {
    dimIntensity: 0.8,
    blurAmount: 3,
    animationDuration: 300,
    zoomToFit: true,
    preset: 'default'
  };

  const presets = {
    default: { dimIntensity: 0.8, blurAmount: 3, zoomToFit: true },
    video: { dimIntensity: 0.95, blurAmount: 5, zoomToFit: false },
    article: { dimIntensity: 0.7, blurAmount: 2, zoomToFit: true },
    image: { dimIntensity: 0.9, blurAmount: 4, zoomToFit: true }
  };

  // Initialize the focus mode module
  function init(dominatorInstance) {
    dominator = dominatorInstance;
    createFocusOverlay();
    setupEventListeners();
  }

  // Create focus overlay
  function createFocusOverlay() {
    focusOverlay = DominatorUtils.createElement('div', {
      id: 'dominator-focus-overlay',
      style: {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: '2147483640',
        display: 'none'
      }
    });

    // Create backdrop element
    const backdrop = DominatorUtils.createElement('div', {
      class: 'focus-backdrop',
      style: {
        position: 'absolute',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        background: 'rgba(0, 0, 0, 0)',
        backdropFilter: 'blur(0px)',
        transition: `all ${settings.animationDuration}ms ease-out`
      }
    });

    focusOverlay.appendChild(backdrop);
  }

  // Toggle focus mode
  function toggle(element = dominator.selectedElement) {
    if (!element) return;

    if (isActive && focusedElement === element) {
      deactivate();
    } else {
      activate(element);
    }
  }

  // Activate focus mode
  function activate(element) {
    if (!element) return;

    focusedElement = element;
    isActive = true;

    // Save original styles
    saveOriginalStyles(element);

    // Add overlay to page
    if (!document.body.contains(focusOverlay)) {
      document.body.appendChild(focusOverlay);
    }

    // Show overlay
    focusOverlay.style.display = 'block';

    // Use RAF for smooth animation
    requestAnimationFrame(() => {
      // Apply backdrop effects
      const backdrop = focusOverlay.querySelector('.focus-backdrop');
      backdrop.style.background = `rgba(0, 0, 0, ${settings.dimIntensity})`;
      backdrop.style.backdropFilter = `blur(${settings.blurAmount}px)`;

      // Position and style the focused element
      positionFocusedElement(element);

      // Emit activation event
      document.dispatchEvent(new CustomEvent('dominator:focusModeActivated', {
        detail: { element }
      }));
    });
  }

  // Deactivate focus mode
  function deactivate() {
    if (!isActive) return;

    isActive = false;

    // Animate out
    const backdrop = focusOverlay.querySelector('.focus-backdrop');
    backdrop.style.background = 'rgba(0, 0, 0, 0)';
    backdrop.style.backdropFilter = 'blur(0px)';

    // Restore original styles
    if (focusedElement) {
      restoreOriginalStyles(focusedElement);
    }

    // Hide overlay after animation
    setTimeout(() => {
      focusOverlay.style.display = 'none';
      focusedElement = null;

      // Emit deactivation event
      document.dispatchEvent(new CustomEvent('dominator:focusModeDeactivated'));
    }, settings.animationDuration);
  }

  // Position focused element
  function positionFocusedElement(element) {
    const rect = element.getBoundingClientRect();
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight
    };

    // Calculate center position
    let scale = 1;
    let translateX = 0;
    let translateY = 0;

    if (settings.zoomToFit) {
      // Calculate scale to fit element in viewport with padding
      const padding = 40;
      const maxWidth = viewport.width - padding * 2;
      const maxHeight = viewport.height - padding * 2;

      const scaleX = maxWidth / rect.width;
      const scaleY = maxHeight / rect.height;
      scale = Math.min(scaleX, scaleY, 2); // Max 2x zoom

      // Calculate translation to center
      const scaledWidth = rect.width * scale;
      const scaledHeight = rect.height * scale;
      
      translateX = (viewport.width - scaledWidth) / 2 - rect.left;
      translateY = (viewport.height - scaledHeight) / 2 - rect.top;
    } else {
      // Just center without scaling
      translateX = (viewport.width - rect.width) / 2 - rect.left;
      translateY = (viewport.height - rect.height) / 2 - rect.top;
    }

    // Apply transformations
    element.style.position = 'relative';
    element.style.zIndex = '2147483641';
    element.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    element.style.transition = `transform ${settings.animationDuration}ms ease-out`;
    element.style.transformOrigin = 'top left';

    // Make element clickable through overlay
    element.style.pointerEvents = 'auto';

    // Create highlight box
    createHighlightBox(element, rect, translateX, translateY, scale);
  }

  // Create highlight box around focused element
  function createHighlightBox(element, rect, translateX, translateY, scale) {
    let highlightBox = focusOverlay.querySelector('.focus-highlight');
    
    if (!highlightBox) {
      highlightBox = DominatorUtils.createElement('div', {
        class: 'focus-highlight',
        style: {
          position: 'absolute',
          border: '2px solid #4A90E2',
          borderRadius: '4px',
          pointerEvents: 'none',
          transition: `all ${settings.animationDuration}ms ease-out`
        }
      });
      focusOverlay.appendChild(highlightBox);
    }

    // Position highlight box
    highlightBox.style.left = `${rect.left + translateX}px`;
    highlightBox.style.top = `${rect.top + translateY}px`;
    highlightBox.style.width = `${rect.width * scale}px`;
    highlightBox.style.height = `${rect.height * scale}px`;
  }

  // Save original styles
  function saveOriginalStyles(element) {
    if (!originalStyles.has(element)) {
      originalStyles.set(element, {
        position: element.style.position,
        zIndex: element.style.zIndex,
        transform: element.style.transform,
        transition: element.style.transition,
        transformOrigin: element.style.transformOrigin,
        pointerEvents: element.style.pointerEvents
      });
    }
  }

  // Restore original styles
  function restoreOriginalStyles(element) {
    const original = originalStyles.get(element);
    if (original) {
      Object.entries(original).forEach(([prop, value]) => {
        element.style[prop] = value || '';
      });
      originalStyles.delete(element);
    }
  }

  // Update settings
  function updateSettings(newSettings) {
    settings = { ...settings, ...newSettings };
    
    if (isActive && focusedElement) {
      // Re-apply focus with new settings
      const backdrop = focusOverlay.querySelector('.focus-backdrop');
      backdrop.style.background = `rgba(0, 0, 0, ${settings.dimIntensity})`;
      backdrop.style.backdropFilter = `blur(${settings.blurAmount}px)`;
      
      positionFocusedElement(focusedElement);
    }
  }

  // Apply preset
  function applyPreset(presetName) {
    if (presets[presetName]) {
      updateSettings({ ...presets[presetName], preset: presetName });
    }
  }

  // Setup event listeners
  function setupEventListeners() {
    // Handle window resize
    window.addEventListener('resize', DominatorUtils.debounce(() => {
      if (isActive && focusedElement) {
        positionFocusedElement(focusedElement);
      }
    }, 100));

    // Handle escape key
    document.addEventListener('keydown', (e) => {
      if (isActive && e.key === 'Escape') {
        deactivate();
      }
    });

    // Handle scroll (reposition if needed)
    document.addEventListener('scroll', DominatorUtils.throttle(() => {
      if (isActive && focusedElement) {
        const rect = focusedElement.getBoundingClientRect();
        const highlightBox = focusOverlay.querySelector('.focus-highlight');
        if (highlightBox) {
          const transform = focusedElement.style.transform;
          const matches = transform.match(/translate\(([^,]+),\s*([^)]+)\)/);
          if (matches) {
            const translateX = parseFloat(matches[1]);
            const translateY = parseFloat(matches[2]);
            highlightBox.style.left = `${rect.left + translateX}px`;
            highlightBox.style.top = `${rect.top + translateY}px`;
          }
        }
      }
    }, 50));
  }

  // Get current settings
  function getSettings() {
    return { ...settings };
  }

  // Check if active
  function getIsActive() {
    return isActive;
  }

  return {
    init,
    toggle,
    activate,
    deactivate,
    updateSettings,
    applyPreset,
    getSettings,
    getIsActive,
    presets: Object.keys(presets)
  };
})();