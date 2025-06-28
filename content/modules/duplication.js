/**
 * DOMinator Element Duplication Module
 * Handles intelligent element cloning and arrangement
 */

window.DominatorDuplication = (() => {
  let dominator;
  let clonedElements = new Set();
  let lastClonePosition = { x: 0, y: 0 };
  
  const arrangements = {
    offset: { name: 'Offset', icon: '↘' },
    grid: { name: 'Grid', icon: '⊞' },
    cascade: { name: 'Cascade', icon: '◳' },
    circle: { name: 'Circle', icon: '○' },
    stack: { name: 'Stack', icon: '▦' }
  };

  // Initialize the duplication module
  function init(dominatorInstance) {
    dominator = dominatorInstance;
  }

  // Duplicate element
  function duplicate(element = dominator.selectedElement, options = {}) {
    if (!element) return null;

    const defaults = {
      offsetX: 20,
      offsetY: 20,
      includeStyles: true,
      includeEvents: false,
      markAsClone: true
    };

    const settings = { ...defaults, ...options };

    // Create clone
    const clone = cloneElement(element, settings);

    // Position clone
    positionClone(clone, element, settings);

    // Manage z-index
    ensureTopZIndex(clone);

    // Mark as clone
    if (settings.markAsClone) {
      markAsClone(clone);
    }

    // Track clone
    clonedElements.add(clone);

    // Insert into DOM
    element.parentNode.insertBefore(clone, element.nextSibling);

    // Record in history
    const historyCommand = new DominatorHistory.Command(
      clone,
      `Duplicated ${element.tagName.toLowerCase()}`
    );
    historyCommand.execute = () => {
      element.parentNode.insertBefore(clone, element.nextSibling);
      clonedElements.add(clone);
    };
    historyCommand.undo = () => {
      clone.remove();
      clonedElements.delete(clone);
    };
    dominator.modules.history.execute(historyCommand);

    // Emit duplication event
    document.dispatchEvent(new CustomEvent('dominator:elementDuplicated', {
      detail: { original: element, clone }
    }));

    return clone;
  }

  // Clone element with all children and styles
  function cloneElement(element, settings) {
    const clone = element.cloneNode(true);

    // Generate unique IDs
    regenerateIds(clone);

    // Clone computed styles if requested
    if (settings.includeStyles) {
      cloneComputedStyles(element, clone);
    }

    // Remove event listeners unless requested
    if (!settings.includeEvents) {
      removeEventListeners(clone);
    }

    return clone;
  }

  // Regenerate IDs for clone and children
  function regenerateIds(element) {
    const allElements = [element, ...element.querySelectorAll('*')];
    const idMap = new Map();

    allElements.forEach(el => {
      if (el.id) {
        const newId = `${el.id}-clone-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        idMap.set(el.id, newId);
        el.id = newId;
      }
    });

    // Update ID references in attributes
    allElements.forEach(el => {
      ['href', 'for', 'aria-labelledby', 'aria-describedby'].forEach(attr => {
        const value = el.getAttribute(attr);
        if (value && value.startsWith('#')) {
          const oldId = value.substring(1);
          if (idMap.has(oldId)) {
            el.setAttribute(attr, `#${idMap.get(oldId)}`);
          }
        }
      });
    });
  }

  // Clone computed styles
  function cloneComputedStyles(source, target) {
    const sourceStyles = window.getComputedStyle(source);
    const targetStyles = window.getComputedStyle(target);

    // Get all computed properties
    const properties = Array.from(sourceStyles);

    properties.forEach(prop => {
      if (sourceStyles[prop] !== targetStyles[prop]) {
        target.style[prop] = sourceStyles[prop];
      }
    });

    // Clone styles for all children
    const sourceChildren = source.querySelectorAll('*');
    const targetChildren = target.querySelectorAll('*');

    sourceChildren.forEach((sourceChild, index) => {
      if (targetChildren[index]) {
        const childSourceStyles = window.getComputedStyle(sourceChild);
        targetChildren[index].style.cssText = childSourceStyles.cssText;
      }
    });
  }

  // Remove event listeners from clone
  function removeEventListeners(element) {
    // Create new element with same properties but no listeners
    const newElement = element.cloneNode(false);
    while (element.firstChild) {
      newElement.appendChild(element.firstChild);
    }
    element.parentNode.replaceChild(newElement, element);
    return newElement;
  }

  // Position clone
  function positionClone(clone, original, settings) {
    const rect = original.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(original);
    const position = computedStyle.position;

    // Ensure clone is positioned
    if (position === 'static') {
      clone.style.position = 'relative';
    }

    // Calculate offset position
    const offsetX = lastClonePosition.x + settings.offsetX;
    const offsetY = lastClonePosition.y + settings.offsetY;

    // Check if position would be off-screen
    const cloneRect = clone.getBoundingClientRect();
    const maxX = window.innerWidth - cloneRect.width - 20;
    const maxY = window.innerHeight - cloneRect.height - 20;

    lastClonePosition.x = offsetX > maxX ? 0 : offsetX;
    lastClonePosition.y = offsetY > maxY ? 0 : offsetY;

    // Apply position
    if (position === 'absolute' || position === 'fixed') {
      clone.style.left = `${parseFloat(computedStyle.left || 0) + lastClonePosition.x}px`;
      clone.style.top = `${parseFloat(computedStyle.top || 0) + lastClonePosition.y}px`;
    } else {
      clone.style.transform = `translate(${lastClonePosition.x}px, ${lastClonePosition.y}px)`;
    }
  }

  // Ensure element has highest z-index
  function ensureTopZIndex(element) {
    const allElements = document.querySelectorAll('*');
    let maxZ = 0;

    allElements.forEach(el => {
      const z = parseInt(window.getComputedStyle(el).zIndex) || 0;
      if (z > maxZ && z < 2147483640) { // Exclude our own UI elements
        maxZ = z;
      }
    });

    element.style.zIndex = maxZ + 1;
  }

  // Mark element as clone
  function markAsClone(element) {
    element.dataset.dominatorClone = 'true';
    element.dataset.dominatorCloneTime = Date.now();

    // Add visual indicator
    const indicator = DominatorUtils.createElement('div', {
      class: 'dominator-clone-indicator',
      style: {
        position: 'absolute',
        top: '0',
        right: '0',
        background: '#4A90E2',
        color: 'white',
        padding: '2px 6px',
        fontSize: '10px',
        borderRadius: '0 0 0 4px',
        pointerEvents: 'none',
        zIndex: '1000'
      }
    }, ['CLONE']);

    element.style.position = element.style.position || 'relative';
    element.appendChild(indicator);
  }

  // Duplicate multiple times with arrangement
  function duplicateMultiple(element, count, arrangement = 'grid') {
    if (!element || count < 1) return [];

    const clones = [];
    const rect = element.getBoundingClientRect();

    for (let i = 0; i < count; i++) {
      const clone = duplicate(element, {
        offsetX: 0,
        offsetY: 0
      });

      // Position based on arrangement
      positionInArrangement(clone, i, count, arrangement, rect);
      clones.push(clone);
    }

    return clones;
  }

  // Position clone in arrangement pattern
  function positionInArrangement(clone, index, total, arrangement, originalRect) {
    let x = 0, y = 0;
    const spacing = 20;
    const cloneRect = clone.getBoundingClientRect();

    switch (arrangement) {
      case 'grid': {
        const cols = Math.ceil(Math.sqrt(total));
        const row = Math.floor(index / cols);
        const col = index % cols;
        x = col * (cloneRect.width + spacing);
        y = row * (cloneRect.height + spacing);
        break;
      }

      case 'cascade': {
        x = index * 30;
        y = index * 30;
        break;
      }

      case 'circle': {
        const radius = Math.max(cloneRect.width, cloneRect.height) * 1.5;
        const angle = (index / total) * Math.PI * 2;
        x = Math.cos(angle) * radius + radius;
        y = Math.sin(angle) * radius + radius;
        break;
      }

      case 'stack': {
        x = index * 5;
        y = index * 5;
        clone.style.zIndex = parseInt(clone.style.zIndex || 0) + index;
        break;
      }

      case 'offset':
      default: {
        x = index * 30;
        y = index * 30;
        break;
      }
    }

    // Apply position
    if (clone.style.position === 'absolute' || clone.style.position === 'fixed') {
      clone.style.left = `${parseFloat(clone.style.left || 0) + x}px`;
      clone.style.top = `${parseFloat(clone.style.top || 0) + y}px`;
    } else {
      clone.style.transform = `translate(${x}px, ${y}px)`;
    }
  }

  // Get all clones of an element
  function getClones(element) {
    const clones = [];
    clonedElements.forEach(clone => {
      if (clone.parentNode === element.parentNode) {
        clones.push(clone);
      }
    });
    return clones;
  }

  // Remove all clones
  function removeAllClones() {
    clonedElements.forEach(clone => {
      if (document.body.contains(clone)) {
        clone.remove();
      }
    });
    clonedElements.clear();
    lastClonePosition = { x: 0, y: 0 };
  }

  // Create duplication UI
  function createDuplicationUI() {
    const container = DominatorUtils.createElement('div', {
      class: 'duplication-controls'
    });

    // Quick duplicate button
    const duplicateBtn = DominatorUtils.createElement('button', {
      title: 'Duplicate element (D)'
    }, ['Duplicate']);
    duplicateBtn.addEventListener('click', () => duplicate());

    // Multiple duplication
    const multiContainer = DominatorUtils.createElement('div', {
      class: 'multi-duplicate',
      style: { display: 'flex', gap: '4px', alignItems: 'center' }
    });

    const countInput = DominatorUtils.createElement('input', {
      type: 'number',
      min: '2',
      max: '20',
      value: '3',
      style: { width: '40px' }
    });

    const arrangementSelect = DominatorUtils.createElement('select');
    Object.entries(arrangements).forEach(([key, value]) => {
      const option = DominatorUtils.createElement('option', {
        value: key
      }, [`${value.icon} ${value.name}`]);
      arrangementSelect.appendChild(option);
    });

    const multiBtn = DominatorUtils.createElement('button', {}, ['Multi']);
    multiBtn.addEventListener('click', () => {
      const count = parseInt(countInput.value);
      const arrangement = arrangementSelect.value;
      duplicateMultiple(dominator.selectedElement, count, arrangement);
    });

    multiContainer.appendChild(countInput);
    multiContainer.appendChild(arrangementSelect);
    multiContainer.appendChild(multiBtn);

    // Clear clones button
    const clearBtn = DominatorUtils.createElement('button', {
      title: 'Remove all clones'
    }, ['Clear Clones']);
    clearBtn.addEventListener('click', removeAllClones);

    container.appendChild(duplicateBtn);
    container.appendChild(multiContainer);
    container.appendChild(clearBtn);

    return container;
  }

  // Keyboard shortcuts
  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (!dominator.enabled || !dominator.selectedElement) return;

      // D key for duplicate
      if (e.key.toLowerCase() === 'd' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        duplicate();
      }
    });
  }

  return {
    init,
    duplicate,
    duplicateMultiple,
    getClones,
    removeAllClones,
    createDuplicationUI,
    setupKeyboardShortcuts,
    arrangements
  };
})();