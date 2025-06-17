/**
 * DOMinator Element Selector Module
 * Handles element selection, hover effects, and hierarchy navigation
 */

window.DominatorSelector = (() => {
  let dominator;
  let enabled = false;
  let hoveredElement = null;
  let selectedElement = null;
  let selectionBox = null;
  let breadcrumbs = null;

  // Throttled mousemove handler
  const handleMouseMove = DominatorUtils.throttle((event) => {
    if (!enabled || event.target === selectionBox) return;

    const element = event.target;
    if (element !== hoveredElement) {
      removeHoverEffect();
      applyHoverEffect(element);
      hoveredElement = element;
    }
  }, 50);

  // Initialize the selector module
  function init(dominatorInstance) {
    dominator = dominatorInstance;
    createSelectionUI();
  }

  // Enable selector
  function enable() {
    enabled = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('keydown', handleKeyboard);
  }

  // Disable selector
  function disable() {
    enabled = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('click', handleClick, true);
    document.removeEventListener('keydown', handleKeyboard);
    removeHoverEffect();
    removeSelection();
  }

  // Create selection UI elements
  function createSelectionUI() {
    // Selection box
    selectionBox = DominatorUtils.createElement('div', {
      id: 'dominator-selection-box',
      style: {
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: '2147483646',
        border: `${dominator.preferences.borderWidth || 2}px solid ${dominator.preferences.borderColor || '#4A90E2'}`,
        borderRadius: '2px',
        transition: 'all 0.1s ease-out'
      }
    });

    // Breadcrumbs
    breadcrumbs = DominatorUtils.createElement('div', {
      id: 'dominator-breadcrumbs',
      style: {
        position: 'fixed',
        top: '10px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '8px 16px',
        borderRadius: '4px',
        fontSize: '12px',
        fontFamily: 'monospace',
        zIndex: '2147483647',
        display: 'none',
        maxWidth: '80vw',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap'
      }
    });
  }

  // Apply hover effect
  function applyHoverEffect(element) {
    if (!element || !DominatorUtils.isElementVisible(element)) return;

    const rect = element.getBoundingClientRect();

    if (!document.body.contains(selectionBox)) {
      document.body.appendChild(selectionBox);
    }

    Object.assign(selectionBox.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      display: 'block',
      borderStyle: 'dashed'
    });
  }

  // Remove hover effect
  function removeHoverEffect() {
    if (selectionBox) {
      selectionBox.style.display = 'none';
    }
    hoveredElement = null;
  }

  // Handle element click
  function handleClick(event) {
    if (!enabled) return;

    // Prevent default link behavior and form submissions
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const element = event.target;
    if (element === selectionBox || element === breadcrumbs) return;

    selectElement(element);

    // Return false to ensure link navigation is prevented
    return false;
  }

  // Select an element
  function selectElement(element) {
    if (!element) return;

    selectedElement = element;

    // Update selection box to solid border
    const rect = element.getBoundingClientRect();
    Object.assign(selectionBox.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      borderStyle: 'solid',
      borderWidth: '3px'
    });

    // Update breadcrumbs
    updateBreadcrumbs(element);

    // Emit selection event
    document.dispatchEvent(new CustomEvent('dominator:elementSelected', {
      detail: { element }
    }));
  }

  // Update breadcrumbs display
  function updateBreadcrumbs(element) {
    const path = DominatorUtils.getDOMPath(element);
    breadcrumbs.textContent = path.join(' > ');

    if (!document.body.contains(breadcrumbs)) {
      document.body.appendChild(breadcrumbs);
    }

    breadcrumbs.style.display = 'block';
  }

  // Remove selection
  function removeSelection() {
    selectedElement = null;
    if (selectionBox) {
      selectionBox.style.display = 'none';
    }
    if (breadcrumbs) {
      breadcrumbs.style.display = 'none';
    }
  }

  // Handle keyboard navigation
  function handleKeyboard(event) {
    if (!enabled || !selectedElement) return;

    switch (event.key) {
      case 'Escape':
        removeSelection();
        break;
    }
  }

  // Select parent element
  function selectParent() {
    if (!selectedElement || !selectedElement.parentElement) return;
    selectElement(selectedElement.parentElement);
  }

  // Select first child element
  function selectChild() {
    if (!selectedElement || !selectedElement.firstElementChild) return;
    selectElement(selectedElement.firstElementChild);
  }

  return {
    init,
    enable,
    disable,
    selectElement,
    selectParent,
    selectChild,
    getSelectedElement: () => selectedElement
  };
})();