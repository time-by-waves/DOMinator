/**
 * DOMinator Visual Handles Module
 * Provides interactive resize, rotate, and margin/padding controls
 */

window.DominatorHandles = (() => {
  let dominator;
  let handleContainer = null;
  let activeElement = null;
  let dragState = null;
  let rotationWheel = null;
  let marginControls = null;

  const handleTypes = {
    nw: { cursor: 'nw-resize', position: 'top-left' },
    n: { cursor: 'n-resize', position: 'top' },
    ne: { cursor: 'ne-resize', position: 'top-right' },
    e: { cursor: 'e-resize', position: 'right' },
    se: { cursor: 'se-resize', position: 'bottom-right' },
    s: { cursor: 's-resize', position: 'bottom' },
    sw: { cursor: 'sw-resize', position: 'bottom-left' },
    w: { cursor: 'w-resize', position: 'left' }
  };

  // Initialize the handles module
  function init(dominatorInstance) {
    dominator = dominatorInstance;
    createHandleContainer();
    setupEventListeners();
  }

  // Create handle container
  function createHandleContainer() {
    handleContainer = DominatorUtils.createElement('div', {
      id: 'dominator-handles',
      style: {
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: '2147483645',
        display: 'none'
      }
    });

    // Create resize handles
    Object.entries(handleTypes).forEach(([type, config]) => {
      const handle = createResizeHandle(type, config);
      handleContainer.appendChild(handle);
    });

    // Create rotation wheel
    rotationWheel = createRotationWheel();
    handleContainer.appendChild(rotationWheel);

    // Create margin/padding controls
    marginControls = createMarginControls();
    handleContainer.appendChild(marginControls);

    document.body.appendChild(handleContainer);
  }

  // Create individual resize handle
  function createResizeHandle(type, config) {
    const handle = DominatorUtils.createElement('div', {
      class: `resize-handle resize-${type}`,
      'data-handle-type': type,
      style: {
        position: 'absolute',
        width: '8px',
        height: '8px',
        background: '#4A90E2',
        border: '1px solid white',
        borderRadius: '50%',
        cursor: config.cursor,
        pointerEvents: 'auto',
        opacity: '0',
        transition: 'opacity 0.2s',
        zIndex: '1'
      }
    });

    // Position based on type
    switch (type) {
      case 'nw':
        Object.assign(handle.style, { top: '-4px', left: '-4px' });
        break;
      case 'n':
        Object.assign(handle.style, { top: '-4px', left: '50%', transform: 'translateX(-50%)' });
        break;
      case 'ne':
        Object.assign(handle.style, { top: '-4px', right: '-4px' });
        break;
      case 'e':
        Object.assign(handle.style, { top: '50%', right: '-4px', transform: 'translateY(-50%)' });
        break;
      case 'se':
        Object.assign(handle.style, { bottom: '-4px', right: '-4px' });
        break;
      case 's':
        Object.assign(handle.style, { bottom: '-4px', left: '50%', transform: 'translateX(-50%)' });
        break;
      case 'sw':
        Object.assign(handle.style, { bottom: '-4px', left: '-4px' });
        break;
      case 'w':
        Object.assign(handle.style, { top: '50%', left: '-4px', transform: 'translateY(-50%)' });
        break;
    }

    // Add drag handling
    handle.addEventListener('mousedown', startResize);

    return handle;
  }

  // Create rotation wheel
  function createRotationWheel() {
    const wheel = DominatorUtils.createElement('div', {
      class: 'rotation-wheel',
      style: {
        position: 'absolute',
        width: '24px',
        height: '24px',
        top: '-32px',
        left: '50%',
        transform: 'translateX(-50%)',
        cursor: 'grab',
        pointerEvents: 'auto',
        opacity: '0',
        transition: 'opacity 0.2s'
      }
    });

    // Create wheel SVG
    wheel.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" stroke="#4A90E2" stroke-width="2"/>
        <path d="M12 2 L14 6 L10 6 Z" fill="#4A90E2"/>
        <circle cx="12" cy="12" r="3" fill="white" stroke="#4A90E2" stroke-width="1"/>
      </svg>
    `;

    wheel.addEventListener('mousedown', startRotation);

    return wheel;
  }

  // Create margin/padding controls
  function createMarginControls() {
    const controls = DominatorUtils.createElement('div', {
      class: 'margin-controls',
      style: {
        position: 'absolute',
        pointerEvents: 'none',
        opacity: '0',
        transition: 'opacity 0.2s'
      }
    });

    // Create margin handles for each side
    ['top', 'right', 'bottom', 'left'].forEach(side => {
      const handle = DominatorUtils.createElement('div', {
        class: `margin-handle margin-${side}`,
        'data-side': side,
        style: {
          position: 'absolute',
          background: 'rgba(255, 152, 0, 0.3)',
          border: '1px dashed #FF9800',
          pointerEvents: 'auto',
          cursor: side === 'top' || side === 'bottom' ? 'ns-resize' : 'ew-resize'
        }
      });

      // Position and size based on side
      switch (side) {
        case 'top':
          Object.assign(handle.style, {
            top: '-20px',
            left: '0',
            right: '0',
            height: '20px'
          });
          break;
        case 'right':
          Object.assign(handle.style, {
            top: '0',
            right: '-20px',
            bottom: '0',
            width: '20px'
          });
          break;
        case 'bottom':
          Object.assign(handle.style, {
            bottom: '-20px',
            left: '0',
            right: '0',
            height: '20px'
          });
          break;
        case 'left':
          Object.assign(handle.style, {
            top: '0',
            left: '-20px',
            bottom: '0',
            width: '20px'
          });
          break;
      }

      handle.addEventListener('mousedown', startMarginDrag);
      controls.appendChild(handle);
    });

    return controls;
  }

  // Show handles for element
  function showHandles(element) {
    if (!element) return;

    activeElement = element;
    updateHandlePosition();

    // Show container
    handleContainer.style.display = 'block';

    // Fade in handles
    requestAnimationFrame(() => {
      handleContainer.querySelectorAll('.resize-handle, .rotation-wheel, .margin-controls').forEach(handle => {
        handle.style.opacity = '1';
      });
    });
  }

  // Hide handles
  function hideHandles() {
    handleContainer.querySelectorAll('.resize-handle, .rotation-wheel, .margin-controls').forEach(handle => {
      handle.style.opacity = '0';
    });

    setTimeout(() => {
      handleContainer.style.display = 'none';
      activeElement = null;
    }, 200);
  }

  // Update handle positions
  function updateHandlePosition() {
    if (!activeElement) return;

    const rect = activeElement.getBoundingClientRect();
    
    // Position container
    Object.assign(handleContainer.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`
    });

    // Update margin control positions based on current margins
    const computed = window.getComputedStyle(activeElement);
    const margins = {
      top: parseFloat(computed.marginTop) || 0,
      right: parseFloat(computed.marginRight) || 0,
      bottom: parseFloat(computed.marginBottom) || 0,
      left: parseFloat(computed.marginLeft) || 0
    };

    marginControls.querySelectorAll('.margin-handle').forEach(handle => {
      const side = handle.dataset.side;
      const margin = margins[side];
      
      switch (side) {
        case 'top':
          handle.style.height = `${Math.max(20, margin)}px`;
          handle.style.top = `${-Math.max(20, margin)}px`;
          break;
        case 'right':
          handle.style.width = `${Math.max(20, margin)}px`;
          handle.style.right = `${-Math.max(20, margin)}px`;
          break;
        case 'bottom':
          handle.style.height = `${Math.max(20, margin)}px`;
          handle.style.bottom = `${-Math.max(20, margin)}px`;
          break;
        case 'left':
          handle.style.width = `${Math.max(20, margin)}px`;
          handle.style.left = `${-Math.max(20, margin)}px`;
          break;
      }
    });
  }

  // Start resize drag
  function startResize(e) {
    e.preventDefault();
    e.stopPropagation();

    const handle = e.target;
    const type = handle.dataset.handleType;
    const rect = activeElement.getBoundingClientRect();
    const computed = window.getComputedStyle(activeElement);

    dragState = {
      type: 'resize',
      handleType: type,
      startX: e.clientX,
      startY: e.clientY,
      startWidth: rect.width,
      startHeight: rect.height,
      startLeft: parseFloat(computed.left) || 0,
      startTop: parseFloat(computed.top) || 0,
      aspectRatio: rect.width / rect.height
    };

    document.addEventListener('mousemove', handleDrag);
    document.addEventListener('mouseup', stopDrag);
    handle.style.cursor = 'grabbing';
  }

  // Start rotation
  function startRotation(e) {
    e.preventDefault();
    e.stopPropagation();

    const rect = activeElement.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const currentRotation = getCurrentRotation(activeElement);

    dragState = {
      type: 'rotate',
      centerX,
      centerY,
      startAngle: Math.atan2(e.clientY - centerY, e.clientX - centerX),
      startRotation: currentRotation
    };

    document.addEventListener('mousemove', handleDrag);
    document.addEventListener('mouseup', stopDrag);
    rotationWheel.style.cursor = 'grabbing';
  }

  // Start margin drag
  function startMarginDrag(e) {
    e.preventDefault();
    e.stopPropagation();

    const handle = e.target;
    const side = handle.dataset.side;
    const computed = window.getComputedStyle(activeElement);

    dragState = {
      type: 'margin',
      side,
      startX: e.clientX,
      startY: e.clientY,
      startMargin: parseFloat(computed[`margin${side.charAt(0).toUpperCase() + side.slice(1)}`]) || 0
    };

    document.addEventListener('mousemove', handleDrag);
    document.addEventListener('mouseup', stopDrag);
  }

  // Handle drag
  function handleDrag(e) {
    if (!dragState || !activeElement) return;

    requestAnimationFrame(() => {
      switch (dragState.type) {
        case 'resize':
          handleResize(e);
          break;
        case 'rotate':
          handleRotate(e);
          break;
        case 'margin':
          handleMarginResize(e);
          break;
      }
    });
  }

  // Handle resize
  function handleResize(e) {
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    let newWidth = dragState.startWidth;
    let newHeight = dragState.startHeight;
    let newLeft = dragState.startLeft;
    let newTop = dragState.startTop;

    // Calculate new dimensions based on handle type
    switch (dragState.handleType) {
      case 'e':
        newWidth = dragState.startWidth + dx;
        break;
      case 'w':
        newWidth = dragState.startWidth - dx;
        newLeft = dragState.startLeft + dx;
        break;
      case 's':
        newHeight = dragState.startHeight + dy;
        break;
      case 'n':
        newHeight = dragState.startHeight - dy;
        newTop = dragState.startTop + dy;
        break;
      case 'se':
        newWidth = dragState.startWidth + dx;
        newHeight = dragState.startHeight + dy;
        break;
      case 'sw':
        newWidth = dragState.startWidth - dx;
        newHeight = dragState.startHeight + dy;
        newLeft = dragState.startLeft + dx;
        break;
      case 'ne':
        newWidth = dragState.startWidth + dx;
        newHeight = dragState.startHeight - dy;
        newTop = dragState.startTop + dy;
        break;
      case 'nw':
        newWidth = dragState.startWidth - dx;
        newHeight = dragState.startHeight - dy;
        newLeft = dragState.startLeft + dx;
        newTop = dragState.startTop + dy;
        break;
    }

    // Maintain aspect ratio if shift is held
    if (e.shiftKey) {
      const ratio = dragState.aspectRatio;
      if (dragState.handleType.includes('e') || dragState.handleType.includes('w')) {
        newHeight = newWidth / ratio;
      } else {
        newWidth = newHeight * ratio;
      }
    }

    // Apply minimum dimensions
    newWidth = Math.max(50, newWidth);
    newHeight = Math.max(50, newHeight);

    // Apply changes
    const changes = {
      width: `${newWidth}px`,
      height: `${newHeight}px`
    };

    if (dragState.handleType.includes('w')) {
      changes.left = `${newLeft}px`;
    }
    if (dragState.handleType.includes('n')) {
      changes.top = `${newTop}px`;
    }

    dominator.modules.manipulator.resize(activeElement, changes);
    updateHandlePosition();
  }

  // Handle rotation
  function handleRotate(e) {
    const angle = Math.atan2(
      e.clientY - dragState.centerY,
      e.clientX - dragState.centerX
    );
    let rotation = dragState.startRotation + (angle - dragState.startAngle) * 180 / Math.PI;

    // Snap to 15-degree increments if shift is held
    if (e.shiftKey) {
      rotation = Math.round(rotation / 15) * 15;
    }

    activeElement.style.transform = `rotate(${rotation}deg)`;
    
    // Record in history
    const command = new DominatorHistory.StyleCommand(
      activeElement,
      'transform',
      `rotate(${dragState.startRotation}deg)`,
      `rotate(${rotation}deg)`,
      'Rotate element'
    );
    dominator.modules.history.execute(command);
  }

  // Handle margin resize
  function handleMarginResize(e) {
    const { side, startMargin } = dragState;
    let delta;

    switch (side) {
      case 'top':
        delta = dragState.startY - e.clientY;
        break;
      case 'bottom':
        delta = e.clientY - dragState.startY;
        break;
      case 'left':
        delta = dragState.startX - e.clientX;
        break;
      case 'right':
        delta = e.clientX - dragState.startX;
        break;
    }

    const newMargin = Math.max(0, startMargin + delta);
    activeElement.style[`margin${side.charAt(0).toUpperCase() + side.slice(1)}`] = `${newMargin}px`;
    
    updateHandlePosition();
  }

  // Stop drag
  function stopDrag() {
    document.removeEventListener('mousemove', handleDrag);
    document.removeEventListener('mouseup', stopDrag);
    
    if (dragState?.type === 'rotate') {
      rotationWheel.style.cursor = 'grab';
    }
    
    dragState = null;
  }

  // Get current rotation of element
  function getCurrentRotation(element) {
    const transform = window.getComputedStyle(element).transform;
    if (transform === 'none') return 0;

    const values = transform.split('(')[1].split(')')[0].split(',');
    const a = values[0];
    const b = values[1];
    const angle = Math.atan2(b, a) * (180 / Math.PI);
    
    return angle;
  }

  // Setup event listeners
  function setupEventListeners() {
    // Show handles when element is selected
    document.addEventListener('dominator:elementSelected', (e) => {
      showHandles(e.detail.element);
    });

    // Hide handles when selection is cleared
    document.addEventListener('dominator:selectionCleared', () => {
      hideHandles();
    });

    // Update handles on window resize
    window.addEventListener('resize', DominatorUtils.debounce(() => {
      if (activeElement) {
        updateHandlePosition();
      }
    }, 100));
  }

  return {
    init,
    showHandles,
    hideHandles,
    updateHandlePosition
  };
})();