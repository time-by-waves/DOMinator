/**
 * DOMinator Element Manipulator Module
 * Handles all DOM modifications and style changes
 */

class ElementManipulator {
  constructor() {
    this.modifications = new Map();
    this.originalStyles = new Map();
  }

  // Apply transform to element
  applyTransform(element, transform) {
    this.saveOriginalStyle(element, 'transform');
    element.style.transform = transform;
    this.trackModification(element, 'transform', transform);
  }

  // Update element scale
  setScale(element, scale) {
    const currentTransform = this.getCurrentTransform(element);
    currentTransform.scale = scale;
    this.applyTransform(element, this.buildTransformString(currentTransform));
  }

  // Update element position
  setPosition(element, left, top) {
    this.saveOriginalStyle(element, ['position', 'left', 'top']);

    // Ensure element is positioned
    if (window.getComputedStyle(element).position === 'static') {
      element.style.position = 'relative';
    }

    element.style.left = `${left}px`;
    element.style.top = `${top}px`;

    this.trackModification(element, 'position', { left, top });
  }

  // Update element size
  setSize(element, width, height) {
    this.saveOriginalStyle(element, ['width', 'height']);

    if (width !== null) {
      element.style.width = `${width}px`;
    }
    if (height !== null) {
      element.style.height = `${height}px`;
    }

    this.trackModification(element, 'size', { width, height });
  }

  // Toggle CSS property
  toggleStyle(element, property, value) {
    const currentValue = element.style[property];

    if (currentValue === value) {
      // Restore original
      const original = this.getOriginalStyle(element, property);
      element.style[property] = original || '';
    } else {
      this.saveOriginalStyle(element, property);
      element.style[property] = value;
    }

    this.trackModification(element, property, element.style[property]);
  }

  // Apply multiple styles
  applyStyles(element, styles) {
    const properties = Object.keys(styles);
    this.saveOriginalStyle(element, properties);

    Object.entries(styles).forEach(([property, value]) => {
      element.style[property] = value;
    });

    this.trackModification(element, 'styles', styles);
  }

  // Drag functionality
  enableDrag(element, onMove, onEnd) {
    let isDragging = false;
    let startX, startY;
    let initialLeft, initialTop;

    const handleMouseDown = (e) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;

      const computed = window.getComputedStyle(element);
      initialLeft = parseInt(computed.left) || 0;
      initialTop = parseInt(computed.top) || 0;

      // Ensure element is positioned
      if (computed.position === 'static') {
        element.style.position = 'relative';
      }

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);

      e.preventDefault();
    };

    const handleMouseMove = (e) => {
      if (!isDragging) return;

      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;

      const newLeft = initialLeft + deltaX;
      const newTop = initialTop + deltaY;

      this.setPosition(element, newLeft, newTop);

      if (onMove) {
        onMove({ left: newLeft, top: newTop });
      }
    };

    const handleMouseUp = () => {
      isDragging = false;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);

      if (onEnd) {
        const computed = window.getComputedStyle(element);
        onEnd({
          left: parseInt(computed.left) || 0,
          top: parseInt(computed.top) || 0
        });
      }
    };

    return {
      start: handleMouseDown,
      destroy: () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      }
    };
  }

  // Helper methods
  getCurrentTransform(element) {
    const transform = element.style.transform || '';
    const scale = transform.match(/scale\(([\d.]+)\)/);
    const translateX = transform.match(/translateX\(([-\d.]+)px\)/);
    const translateY = transform.match(/translateY\(([-\d.]+)px\)/);
    const rotate = transform.match(/rotate\(([-\d.]+)deg\)/);

    return {
      scale: scale ? parseFloat(scale[1]) : 1,
      translateX: translateX ? parseFloat(translateX[1]) : 0,
      translateY: translateY ? parseFloat(translateY[1]) : 0,
      rotate: rotate ? parseFloat(rotate[1]) : 0
    };
  }

  buildTransformString(transform) {
    const parts = [];

    if (transform.scale !== 1) {
      parts.push(`scale(${transform.scale})`);
    }
    if (transform.translateX !== 0) {
      parts.push(`translateX(${transform.translateX}px)`);
    }
    if (transform.translateY !== 0) {
      parts.push(`translateY(${transform.translateY}px)`);
    }
    if (transform.rotate !== 0) {
      parts.push(`rotate(${transform.rotate}deg)`);
    }

    return parts.join(' ');
  }

  saveOriginalStyle(element, properties) {
    const elementId = this.getElementId(element);

    if (!this.originalStyles.has(elementId)) {
      this.originalStyles.set(elementId, {});
    }

    const original = this.originalStyles.get(elementId);
    const propsArray = Array.isArray(properties) ? properties : [properties];

    propsArray.forEach(prop => {
      if (!(prop in original)) {
        original[prop] = element.style[prop] || '';
      }
    });
  }

  getOriginalStyle(element, property) {
    const elementId = this.getElementId(element);
    const original = this.originalStyles.get(elementId);
    return original ? original[property] : null;
  }

  trackModification(element, type, value) {
    const elementId = this.getElementId(element);
    const path = DOMUtils.getElementPath(element);

    if (!this.modifications.has(elementId)) {
      this.modifications.set(elementId, {
        element,
        path,
        changes: {}
      });
    }

    const mod = this.modifications.get(elementId);
    mod.changes[type] = value;

    // Save to storage if enabled
    DOMStorage.saveModification(path, mod.changes);
  }

  getElementId(element) {
    if (!element._dominatorId) {
      element._dominatorId = DOMUtils.generateId();
    }
    return element._dominatorId;
  }

  // Restore element to original state
  restore(element) {
    const elementId = this.getElementId(element);
    const original = this.originalStyles.get(elementId);

    if (original) {
      Object.entries(original).forEach(([property, value]) => {
        element.style[property] = value;
      });

      this.originalStyles.delete(elementId);
      this.modifications.delete(elementId);
    }
  }

  // Restore all elements
  restoreAll() {
    this.modifications.forEach((mod, elementId) => {
      this.restore(mod.element);
    });
  }
}

// Export the class instead of the IIFE return value
window.ElementManipulator = ElementManipulator;