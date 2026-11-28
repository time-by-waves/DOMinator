// Class stripper module for DOMinator

class ClassStripper {
  constructor() {
    this.strippedElements = new Map();
    this.isActive = false;
  }

  // Strip classes from single element
  stripElement(element) {
    if (!element) return;

    const originalClasses = element.className;
    const elementId = this.getElementId(element);

    // Store original classes for restoration
    this.strippedElements.set(elementId, {
      element,
      originalClasses,
      originalStyles: this.captureInlineStyles(element)
    });

    // Remove all classes
    element.className = '';

    // Apply reset styles with !important
    this.applyResetStyles(element);
  }

  // Strip classes from element and all children
  stripTree(rootElement) {
    const elements = [rootElement, ...rootElement.querySelectorAll('*')];
    elements.forEach(element => this.stripElement(element));
  }

  // Nuclear option - strip entire page
  stripPage() {
    this.isActive = true;
    const allElements = document.querySelectorAll('*');

    allElements.forEach(element => {
      // Skip our own UI elements
      if (element.classList.contains('dominator-ui')) return;

      this.stripElement(element);
    });
  }

  // Apply aggressive reset styles
  applyResetStyles(element) {
    const resetStyles = {
      'margin': '0 !important',
      'padding': '0 !important',
      'border': 'none !important',
      'background': 'transparent !important',
      'color': 'inherit !important',
      'font-family': 'inherit !important',
      'font-size': 'inherit !important',
      'font-weight': 'normal !important',
      'text-decoration': 'none !important',
      'text-transform': 'none !important',
      'line-height': 'normal !important',
      'letter-spacing': 'normal !important',
      'display': 'block !important',
      'position': 'static !important',
      'float': 'none !important',
      'clear': 'both !important',
      'width': 'auto !important',
      'height': 'auto !important',
      'min-width': '0 !important',
      'min-height': '0 !important',
      'max-width': 'none !important',
      'max-height': 'none !important'
    };

    // Apply each style
    Object.entries(resetStyles).forEach(([property, value]) => {
      element.style.setProperty(property.replace(/([A-Z])/g, '-$1').toLowerCase(), value);
    });
  }

  // Void all styles (more aggressive)
  voidAllStyles(element) {
    // Get all computed styles
    const computed = window.getComputedStyle(element);
    const allProperties = Array.from(computed);

    // Reset every single property
    allProperties.forEach(property => {
      try {
        element.style.setProperty(property, 'initial', 'important');
      } catch (e) {
        // Some properties might throw errors
      }
    });
  }

  // Restore single element
  restoreElement(element) {
    const elementId = this.getElementId(element);
    const data = this.strippedElements.get(elementId);

    if (data) {
      element.className = data.originalClasses;

      // Remove all inline styles we added
      element.style.cssText = data.originalStyles;

      this.strippedElements.delete(elementId);
    }
  }

  // Restore all elements
  restoreAll() {
    this.strippedElements.forEach((data, elementId) => {
      this.restoreElement(data.element);
    });

    this.strippedElements.clear();
    this.isActive = false;
  }

  // Helper methods
  captureInlineStyles(element) {
    return element.style.cssText || '';
  }

  getElementId(element) {
    if (!element._dominatorStripId) {
      element._dominatorStripId = DominatorUtils.generateId();
    }
    return element._dominatorStripId;
  }

  // Toggle stripping on element
  toggleStrip(element) {
    const elementId = this.getElementId(element);

    if (this.strippedElements.has(elementId)) {
      this.restoreElement(element);
    } else {
      this.stripElement(element);
    }
  }

  // Get statistics
  getStats() {
    return {
      strippedCount: this.strippedElements.size,
      isActive: this.isActive
    };
  }
}

// Export for use in other modules
window.ClassStripper = ClassStripper;