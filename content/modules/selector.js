/**
 * DOMinator Element Selector Module
 * Handles element selection, hover effects, and hierarchy navigation
 */

window.ElementSelector = class {
  constructor() {
    this.selectedElement = null;
    this.hoveredElement = null;
    this.selectionBorder = null;
    this.hoverBorder = null;
    this.breadcrumb = null;
    this.listeners = new Map();
    this.isActive = false;
  }

  // Initialize the selector module
  init() {
    this.createBorders();
    this.createBreadcrumb();
    this.attachEventListeners();
    this.isActive = true;
  }

  // Destroy the selector module
  destroy() {
    this.isActive = false;
    this.removeEventListeners();
    this.removeBorders();
    this.removeBreadcrumb();
    this.selectedElement = null;
    this.hoveredElement = null;
  }

  // Create border elements for selection and hover effects
  createBorders() {
    // Create hover border
    this.hoverBorder = document.createElement('div');
    this.hoverBorder.className = 'dominator-hover-border';
    this.hoverBorder.style.cssText = `
      position: absolute;
      pointer-events: none;
      z-index: 999999;
      border: 2px dashed ${DOMUtils.generateBorderColor(0)};
      display: none;
    `;
    document.body.appendChild(this.hoverBorder);

    // Create selection border
    this.selectionBorder = document.createElement('div');
    this.selectionBorder.className = 'dominator-selection-border';
    this.selectionBorder.style.cssText = `
      position: absolute;
      pointer-events: none;
      z-index: 999998;
      border: 3px solid ${DOMUtils.generateBorderColor(1)};
      display: none;
    `;
    document.body.appendChild(this.selectionBorder);
  }

  // Remove border elements
  removeBorders() {
    if (this.hoverBorder) {
      this.hoverBorder.remove();
      this.hoverBorder = null;
    }
    if (this.selectionBorder) {
      this.selectionBorder.remove();
      this.selectionBorder = null;
    }
  }

  // Create breadcrumb element for displaying element path
  createBreadcrumb() {
    this.breadcrumb = document.createElement('div');
    this.breadcrumb.className = 'dominator-breadcrumb';
    this.breadcrumb.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 10px 15px;
      border-radius: 5px;
      font-family: monospace;
      font-size: 12px;
      z-index: 999999;
      max-width: 80%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      display: none;
    `;
    document.body.appendChild(this.breadcrumb);
  }

  // Remove breadcrumb element
  removeBreadcrumb() {
    if (this.breadcrumb) {
      this.breadcrumb.remove();
      this.breadcrumb = null;
    }
  }

  // Attach event listeners for mouse movement, clicks, and keyboard navigation
  attachEventListeners() {
    // Throttled mousemove handler
    this.handleMouseMove = DOMUtils.throttle((e) => {
      if (!this.isActive) return;

      const element = document.elementFromPoint(e.clientX, e.clientY);
      if (element && element !== this.hoveredElement &&
        !element.classList.contains('dominator-ui')) {
        this.hoveredElement = element;
        this.updateHoverBorder(element);
        this.updateBreadcrumb(element);
      }
    }, 50);

    // Click handler
    this.handleClick = (e) => {
      if (!this.isActive) return;

      const element = e.target;
      if (element.classList.contains('dominator-ui')) return;

      e.preventDefault();
      e.stopPropagation();

      this.selectElement(element);
    };

    // Keyboard handler
    this.handleKeyboard = (e) => {
      if (!this.isActive || !this.selectedElement) return;

      switch (e.key) {
        case 'Escape':
          this.deselectElement();
          break;
        case 'ArrowUp':
          if (this.selectedElement.parentElement) {
            e.preventDefault();
            this.selectElement(this.selectedElement.parentElement);
          }
          break;
        case 'ArrowDown':
          if (this.selectedElement.firstElementChild) {
            e.preventDefault();
            this.selectElement(this.selectedElement.firstElementChild);
          }
          break;
      }
    };

    document.addEventListener('mousemove', this.handleMouseMove);
    document.addEventListener('click', this.handleClick, true);
    document.addEventListener('keydown', this.handleKeyboard);
  }

  // Remove event listeners
  removeEventListeners() {
    document.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('click', this.handleClick, true);
    document.removeEventListener('keydown', this.handleKeyboard);
  }

  // Update hover border position and size
  updateHoverBorder(element) {
    if (!this.hoverBorder) return;

    const rect = element.getBoundingClientRect();
    this.hoverBorder.style.top = `${rect.top + window.scrollY}px`;
    this.hoverBorder.style.left = `${rect.left + window.scrollX}px`;
    this.hoverBorder.style.width = `${rect.width}px`;
    this.hoverBorder.style.height = `${rect.height}px`;
    this.hoverBorder.style.display = 'block';
  }

  // Update selection border position and size
  updateSelectionBorder(element) {
    if (!this.selectionBorder) return;

    const rect = element.getBoundingClientRect();
    this.selectionBorder.style.top = `${rect.top + window.scrollY}px`;
    this.selectionBorder.style.left = `${rect.left + window.scrollX}px`;
    this.selectionBorder.style.width = `${rect.width}px`;
    this.selectionBorder.style.height = `${rect.height}px`;
    this.selectionBorder.style.display = 'block';
  }

  // Update breadcrumb text and display
  updateBreadcrumb(element) {
    if (!this.breadcrumb) return;

    const path = DOMUtils.getElementPath(element);
    this.breadcrumb.textContent = path;
    this.breadcrumb.style.display = 'block';
  }

  // Select an element and update borders and breadcrumb
  selectElement(element) {
    this.selectedElement = element;
    this.updateSelectionBorder(element);
    this.updateBreadcrumb(element);

    // Hide hover border when element is selected
    if (this.hoverBorder) {
      this.hoverBorder.style.display = 'none';
    }

    // Emit selection event
    this.emit('elementSelected', { element });
  }

  // Deselect the currently selected element
  deselectElement() {
    this.selectedElement = null;
    if (this.selectionBorder) {
      this.selectionBorder.style.display = 'none';
    }

    // Emit deselection event
    this.emit('elementDeselected');
  }

  // Event emitter functionality
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (!this.listeners.has(event)) return;

    const callbacks = this.listeners.get(event);
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }

  emit(event, data) {
    if (!this.listeners.has(event)) return;

    this.listeners.get(event).forEach(callback => {
      callback(data);
    });
  }

  // Get the currently selected element
  getSelectedElement() {
    return this.selectedElement;
  }
};