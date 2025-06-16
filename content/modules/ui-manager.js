/**
 * DOMinator UI Manager Module
 * Creates and manages the floating toolbar and control widgets
 */

window.DominatorUIManager = (() => {
  let dominator;
  let toolbar = null;
  let shadowRoot = null;

  // Initialize the UI manager
  function init(dominatorInstance) {
    dominator = dominatorInstance;
    createToolbar();
  }

  // Create the floating toolbar
  function createToolbar() {
    // Create toolbar container with shadow DOM
    toolbar = DominatorUtils.createElement('div', {
      id: 'dominator-toolbar',
      style: {
        position: 'fixed',
        zIndex: '2147483647',
        display: 'none'
      }
    });

    // Attach shadow DOM for style isolation
    shadowRoot = toolbar.attachShadow({ mode: 'open' });

    // Add styles to shadow DOM
    const styles = `
      :host {
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12px;
      }

      .toolbar {
        background: rgba(30, 30, 30, 0.95);
        border-radius: 8px;
        padding: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        display: flex;
        gap: 8px;
        align-items: center;
      }

      .control-group {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 0 4px;
        border-right: 1px solid rgba(255, 255, 255, 0.1);
      }

      .control-group:last-child {
        border-right: none;
      }

      button {
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        cursor: pointer;
        transition: background 0.2s;
      }

      button:hover {
        background: rgba(255, 255, 255, 0.2);
      }

      button.active {
        background: #4A90E2;
      }

      label {
        color: rgba(255, 255, 255, 0.7);
        margin-right: 4px;
      }

      input[type="range"] {
        width: 80px;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 2px;
        outline: none;
      }

      input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 12px;
        height: 12px;
        background: #4A90E2;
        border-radius: 50%;
        cursor: pointer;
      }

      input[type="range"]::-moz-range-thumb {
        width: 12px;
        height: 12px;
        background: #4A90E2;
        border-radius: 50%;
        border: none;
        cursor: pointer;
      }

      input[type="color"] {
        width: 24px;
        height: 24px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
      }

      .value-display {
        color: #4A90E2;
        font-family: monospace;
        min-width: 40px;
        text-align: right;
      }
    `;

    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    shadowRoot.appendChild(styleSheet);

    // Create toolbar content
    const toolbarContent = DominatorUtils.createElement('div', {
      class: 'toolbar'
    });

    // CSS Toggle button
    const cssGroup = createControlGroup([
      createButton('CSS', 'toggle-css', 'Toggle element CSS')
    ]);

    // Size controls
    const sizeGroup = createControlGroup([
      createLabel('Size:'),
      createRangeSlider('width', 50, 500, 'Width'),
      createRangeSlider('height', 50, 500, 'Height')
    ]);

    // Opacity control
    const opacityGroup = createControlGroup([
      createLabel('Opacity:'),
      createRangeSlider('opacity', 0, 100, 'Opacity', 100)
    ]);

    // Color controls
    const colorGroup = createControlGroup([
      createLabel('Colors:'),
      createColorPicker('bg-color', 'Background color'),
      createColorPicker('text-color', 'Text color')
    ]);

    // Reset button
    const resetGroup = createControlGroup([
      createButton('Reset', 'reset', 'Reset all changes')
    ]);

    // Add all groups to toolbar
    toolbarContent.appendChild(cssGroup);
    toolbarContent.appendChild(sizeGroup);
    toolbarContent.appendChild(opacityGroup);
    toolbarContent.appendChild(colorGroup);
    toolbarContent.appendChild(resetGroup);

    shadowRoot.appendChild(toolbarContent);
  }

  // Create control group
  function createControlGroup(controls) {
    const group = DominatorUtils.createElement('div', {
      class: 'control-group'
    });

    controls.forEach(control => group.appendChild(control));
    return group;
  }

  // Create button
  function createButton(text, action, title) {
    const button = DominatorUtils.createElement('button', {
      'data-action': action,
      title: title
    }, [text]);

    button.addEventListener('click', handleButtonClick);
    return button;
  }

  // Create label
  function createLabel(text) {
    return DominatorUtils.createElement('label', {}, [text]);
  }

  // Create range slider
  function createRangeSlider(property, min, max, title, defaultValue) {
    const container = DominatorUtils.createElement('div', {
      style: { display: 'flex', alignItems: 'center', gap: '4px' }
    });

    const slider = DominatorUtils.createElement('input', {
      type: 'range',
      min: min,
      max: max,
      value: defaultValue || min,
      'data-property': property,
      title: title
    });

    const valueDisplay = DominatorUtils.createElement('span', {
      class: 'value-display'
    }, [defaultValue ? `${defaultValue}` : `${min}`]);

    slider.addEventListener('input', (e) => {
      handleSliderChange(e, valueDisplay);
    });

    container.appendChild(slider);
    container.appendChild(valueDisplay);

    return container;
  }

  // Create color picker
  function createColorPicker(property, title) {
    const picker = DominatorUtils.createElement('input', {
      type: 'color',
      'data-property': property,
      title: title
    });

    picker.addEventListener('change', handleColorChange);
    return picker;
  }

  // Handle button clicks
  function handleButtonClick(event) {
    const action = event.target.dataset.action;
    const element = dominator.selectedElement;

    if (!element) return;

    switch (action) {
      case 'toggle-css':
        dominator.modules.manipulator.toggleCSS(element);
        event.target.classList.toggle('active');
        break;
      case 'reset':
        dominator.modules.manipulator.reset(element);
        resetControls();
        break;
    }
  }

  // Handle slider changes
  function handleSliderChange(event, valueDisplay) {
    const property = event.target.dataset.property;
    const value = event.target.value;
    const element = dominator.selectedElement;

    if (!element) return;

    // Update value display
    if (valueDisplay) {
      valueDisplay.textContent = property === 'opacity' ? `${value}%` : `${value}px`;
    }

    // Apply changes
    switch (property) {
      case 'width':
        dominator.modules.manipulator.resize(element, { width: value });
        break;
      case 'height':
        dominator.modules.manipulator.resize(element, { height: value });
        break;
      case 'opacity':
        dominator.modules.manipulator.setOpacity(element, value / 100);
        break;
    }
  }

  // Handle color changes
  function handleColorChange(event) {
    const property = event.target.dataset.property;
    const value = event.target.value;
    const element = dominator.selectedElement;

    if (!element) return;

    switch (property) {
      case 'bg-color':
        dominator.modules.manipulator.setBackgroundColor(element, value);
        break;
      case 'text-color':
        dominator.modules.manipulator.setTextColor(element, value);
        break;
    }
  }

  // Show toolbar for selected element
  function showToolbar(element) {
    if (!toolbar || !element) return;

    // Add toolbar to page if not already
    if (!document.body.contains(toolbar)) {
      document.body.appendChild(toolbar);
    }

    // Update controls with current element values
    updateControls(element);

    // Position toolbar
    positionToolbar(element);

    // Show toolbar
    toolbar.style.display = 'block';
  }

  // Position toolbar near element
  function positionToolbar(element) {
    const rect = element.getBoundingClientRect();
    const toolbarHeight = 60; // Approximate height
    const margin = 10;

    // Calculate position
    let top = rect.top - toolbarHeight - margin;
    let left = rect.left;

    // Adjust if toolbar would be off-screen
    if (top < margin) {
      top = rect.bottom + margin;
    }

    if (left + 400 > window.innerWidth) { // Approximate toolbar width
      left = window.innerWidth - 400 - margin;
    }

    toolbar.style.top = `${top}px`;
    toolbar.style.left = `${left}px`;
  }

  // Update controls with element's current values
  function updateControls(element) {
    const computed = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();

    // Update sliders
    const widthSlider = shadowRoot.querySelector('[data-property="width"]');
    const heightSlider = shadowRoot.querySelector('[data-property="height"]');
    const opacitySlider = shadowRoot.querySelector('[data-property="opacity"]');

    if (widthSlider) {
      widthSlider.value = Math.round(rect.width);
      widthSlider.nextElementSibling.textContent = `${Math.round(rect.width)}px`;
    }

    if (heightSlider) {
      heightSlider.value = Math.round(rect.height);
      heightSlider.nextElementSibling.textContent = `${Math.round(rect.height)}px`;
    }

    if (opacitySlider) {
      const opacity = parseFloat(computed.opacity) * 100;
      opacitySlider.value = opacity;
      opacitySlider.nextElementSibling.textContent = `${Math.round(opacity)}%`;
    }

    // Update color pickers
    const bgPicker = shadowRoot.querySelector('[data-property="bg-color"]');
    const textPicker = shadowRoot.querySelector('[data-property="text-color"]');

    if (bgPicker) {
      bgPicker.value = rgbToHex(computed.backgroundColor);
    }

    if (textPicker) {
      textPicker.value = rgbToHex(computed.color);
    }
  }

  // Reset all controls
  function resetControls() {
    const cssButton = shadowRoot.querySelector('[data-action="toggle-css"]');
    if (cssButton) {
      cssButton.classList.remove('active');
    }
  }

  // Hide toolbar
  function hideToolbar() {
    if (toolbar) {
      toolbar.style.display = 'none';
    }
  }

  // Hide all UI elements
  function hideAll() {
    hideToolbar();
  }

  // Convert RGB to Hex
  function rgbToHex(rgb) {
    if (rgb.startsWith('#')) return rgb;

    const result = rgb.match(/\d+/g);
    if (!result || result.length < 3) return '#000000';

    const r = parseInt(result[0]).toString(16).padStart(2, '0');
    const g = parseInt(result[1]).toString(16).padStart(2, '0');
    const b = parseInt(result[2]).toString(16).padStart(2, '0');

    return `#${r}${g}${b}`;
  }

  return {
    init,
    showToolbar,
    hideToolbar,
    hideAll
  };
})();