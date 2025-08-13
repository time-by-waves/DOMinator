/**
 * DOMinator Utilities Module
 * Shared helper functions for all modules
 */

window.DOMUtils = (() => {

  // Generate unique IDs
  let idCounter = 0;
  function generateId(prefix = 'dominator') {
    return `${prefix}-${Date.now()}-${++idCounter}`;
  }

  // Throttle function for performance
  function throttle(func, wait) {
    let timeout;
    let previous = 0;
    return function (...args) {
      const now = Date.now();
      const remaining = wait - (now - previous);
      if (remaining <= 0) {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
        previous = now;
        func.apply(this, args);
      } else if (!timeout) {
        timeout = setTimeout(() => {
          previous = Date.now();
          timeout = null;
          func.apply(this, args);
        }, remaining);
      }
    };
  }

  // Debounce function
  function debounce(func, wait) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  // Get element position relative to viewport
  function getElementPosition(element) {
    const rect = element.getBoundingClientRect();
    return {
      top: rect.top + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
      height: rect.height,
      viewportTop: rect.top,
      viewportLeft: rect.left
    };
  }

  // Get computed styles
  function getComputedStyles(element, properties) {
    const computed = window.getComputedStyle(element);
    const result = {};
    properties.forEach(prop => {
      result[prop] = computed.getPropertyValue(prop);
    });
    return result;
  }

  // Generate color for selection border
  function generateBorderColor(index) {
    const colors = [
      '#FF006E', '#FB5607', '#FFBE0B', '#8338EC', '#3A86FF',
      '#06C', '#40C057', '#E64980', '#F59E0B', '#8B5CF6'
    ];
    return colors[index % colors.length];
  }

  // Check if element is visible
  function isElementVisible(element) {
    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0'
    );
  }

  // Get element path/selector
  function getElementPath(element) {
    const path = [];
    while (element && element.nodeType === Node.ELEMENT_NODE) {
      let selector = element.nodeName.toLowerCase();
      if (element.id) {
        selector += `#${element.id}`;
        path.unshift(selector);
        break;
      } else {
        let sibling = element;
        let nth = 1;
        while (sibling.previousElementSibling) {
          sibling = sibling.previousElementSibling;
          if (sibling.nodeName === element.nodeName) nth++;
        }
        if (nth > 1) selector += `:nth-of-type(${nth})`;
        if (element.className) {
          selector += `.${element.className.split(' ').join('.')}`;
        }
      }
      path.unshift(selector);
      element = element.parentElement;
    }
    return path.join(' > ');
  }

  return {
    generateId,
    throttle,
    debounce,
    getElementPosition,
    getComputedStyles,
    generateBorderColor,
    isElementVisible,
    getElementPath
  };
})();