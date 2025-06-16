/**
 * DOMinator Utilities Module
 * Shared helper functions for all modules
 */

window.DominatorUtils = (() => {

  // Generate unique IDs
  let idCounter = 0;
  function generateId(prefix = 'dominator') {
    return `${prefix}-${Date.now()}-${++idCounter}`;
  }

  // Throttle function for performance
  function throttle(func, delay) {
    let timeoutId;
    let lastExecTime = 0;
    return function (...args) {
      const currentTime = Date.now();
      if (currentTime - lastExecTime > delay) {
        func.apply(this, args);
        lastExecTime = currentTime;
      } else {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          func.apply(this, args);
          lastExecTime = Date.now();
        }, delay - (currentTime - lastExecTime));
      }
    };
  }

  // Debounce function
  function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  }

  // Get element's computed styles
  function getComputedStyles(element) {
    return window.getComputedStyle(element);
  }

  // Get element's position relative to viewport
  function getElementPosition(element) {
    const rect = element.getBoundingClientRect();
    return {
      top: rect.top + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
      height: rect.height,
      bottom: rect.bottom + window.scrollY,
      right: rect.right + window.scrollX
    };
  }

  // Build DOM path for element
  function getDOMPath(element) {
    const path = [];
    let current = element;

    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();

      // Add ID if present
      if (current.id) {
        selector += `#${current.id}`;
      }

      // Add classes
      if (current.className && typeof current.className === 'string') {
        const classes = current.className.trim().split(/\s+/);
        selector += classes.map(c => `.${c}`).join('');
      }

      path.unshift(selector);
      current = current.parentElement;
    }

    return path;
  }

  // Check if element is visible
  function isElementVisible(element) {
    const rect = element.getBoundingClientRect();
    const styles = getComputedStyles(element);

    return (
      rect.width > 0 &&
      rect.height > 0 &&
      styles.display !== 'none' &&
      styles.visibility !== 'hidden' &&
      styles.opacity !== '0'
    );
  }

  // Generate color for selection border
  function generateBorderColor(depth = 0) {
    const colors = [
      '#4A90E2', // Blue
      '#7ED321', // Green
      '#F5A623', // Orange
      '#BD10E0', // Purple
      '#50E3C2', // Teal
      '#B8E986', // Light green
      '#FF6B6B', // Red
      '#4ECDC4'  // Cyan
    ];
    return colors[depth % colors.length];
  }

  // Create element with attributes
  function createElement(tag, attributes = {}, children = []) {
    const element = document.createElement(tag);

    for (const [key, value] of Object.entries(attributes)) {
      if (key === 'style' && typeof value === 'object') {
        Object.assign(element.style, value);
      } else if (key === 'dataset') {
        Object.assign(element.dataset, value);
      } else {
        element.setAttribute(key, value);
      }
    }

    children.forEach(child => {
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else {
        element.appendChild(child);
      }
    });

    return element;
  }

  return {
    generateId,
    throttle,
    debounce,
    getComputedStyles,
    getElementPosition,
    getDOMPath,
    isElementVisible,
    generateBorderColor,
    createElement
  };
})();