/**
 * DOMinator Element Manipulator Module
 * Handles all DOM modifications and style changes
 */

window.DominatorManipulator = (() => {
  let dominator;
  const originalStyles = new WeakMap();
  const modifications = [];

  // Initialize the manipulator module
  function init(dominatorInstance) {
    dominator = dominatorInstance;
  }

  // Toggle CSS for element
  function toggleCSS(element) {
    if (!element) return;

    if (originalStyles.has(element)) {
      // Restore original styles
      const original = originalStyles.get(element);
      if (original === null) {
        element.removeAttribute('style');
      } else {
        element.setAttribute('style', original);
      }
      originalStyles.delete(element);

      // Record modification
      recordModification('restoreCSS', element);
    } else {
      // Save original styles and remove them
      originalStyles.set(element, element.getAttribute('style'));
      element.setAttribute('style', '');

      // Record modification
      recordModification('removeCSS', element);
    }

    // Emit update event
    emitUpdateEvent(element);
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
  // Move element
  function move(element, { x, y }) {
    if (!element) return;

    // Save original styles if not already saved
    saveOriginalStyles(element);

    // Ensure element is positioned
    const position = window.getComputedStyle(element).position;
    if (position === 'static') {
      element.style.position = 'relative';
    }

    // Apply new position
    if (x !== undefined) {
      element.style.left = `${x}px`;
    }
    if (y !== undefined) {
      element.style.top = `${y}px`;
    }

    // Record modification
    recordModification('move', element, { x, y });
    emitUpdateEvent(element);
  }

  // Change element opacity
  function setOpacity(element, opacity) {
    if (!element) return;

    saveOriginalStyles(element);
    element.style.opacity = opacity;

    recordModification('opacity', element, { opacity });
    emitUpdateEvent(element);
  }

  // Change element background color
  function setBackgroundColor(element, color) {
    if (!element) return;

    saveOriginalStyles(element);
    element.style.backgroundColor = color;

    recordModification('backgroundColor', element, { color });
    emitUpdateEvent(element);
  }

  // Change text color
  function setTextColor(element, color) {
    if (!element) return;

    saveOriginalStyles(element);
    element.style.color = color;

    recordModification('textColor', element, { color });
    emitUpdateEvent(element);
  }

  // Reset all modifications
  function reset(element) {
    if (!element || !originalStyles.has(element)) return;

    const original = originalStyles.get(element);
    if (original === null) {
      element.removeAttribute('style');
    } else {
      element.setAttribute('style', original);
    }

    originalStyles.delete(element);
    recordModification('reset', element);
    emitUpdateEvent(element);
  }

  // Save original styles
  function saveOriginalStyles(element) {
    if (!originalStyles.has(element)) {
      originalStyles.set(element, element.getAttribute('style'));
    }
  }

  // Record modification for undo/redo
  function recordModification(action, element, params = {}) {
    modifications.push({
      timestamp: Date.now(),
      action,
      element,
      params
    });

    // Keep only last 50 modifications
    if (modifications.length > 50) {
      modifications.shift();
    }
  }

  // Emit update event
  function emitUpdateEvent(element) {
    document.dispatchEvent(new CustomEvent('dominator:elementUpdated', {
      detail: { element }
    }));
  }

  // Get modification history
  function getHistory() {
    return [...modifications];
  }

  return {
    init,
    toggleCSS,
    resize,
    move,
    setOpacity,
    setBackgroundColor,
    setTextColor,
    reset,
    getHistory
  };
})();