/**
 * DOMinator UI Manager Module
 * Creates and manages the floating toolbar and control widgets
 */

// UI Manager module for DOMinator

class UIManager {
  constructor(selector, manipulator, classStripper, dominationMode) {
    this.selector = selector;
    this.manipulator = manipulator;
    this.classStripper = classStripper;
    this.dominationMode = dominationMode;
    this.toolbar = null;
    this.shadowRoot = null;
    this.dragHandle = null;
    this.currentElement = null;
  }

  init() {
    this.createToolbar();
    this.attachEventListeners();
  }

  destroy() {
    if (this.toolbar) {
      this.toolbar.remove();
      this.toolbar = null;
      this.shadowRoot = null;
    }
  }

  createToolbar() {
    // Create toolbar container
    this.toolbar = document.createElement('div');
    this.toolbar.className = 'dominator-ui dominator-toolbar';

    // Create shadow root for style isolation
    this.shadowRoot = this.toolbar.attachShadow({ mode: 'open' });

    // Add styles
    const style = document.createElement('style');
    style.textContent = `
      :host {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 999999;
        font-family: system-ui, -apple-system, sans-serif;
      }

      .toolbar {
        background: rgba(0, 0, 0, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 8px;
        padding: 15px;
        color: white;
        font-size: 12px;
        min-width: 300px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
        display: none;
      }

      .toolbar.active {
        display: block;
      }

      .section {
        margin-bottom: 15px;
        padding-bottom: 15px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      .section:last-child {
        margin-bottom: 0;
        padding-bottom: 0;
        border-bottom: none;
      }

      .section-title {
        font-weight: bold;
        margin-bottom: 10px;
        color: #3A86FF;
      }

      .control-group {
        margin-bottom: 10px;
      }

      label {
        display: block;
        margin-bottom: 5px;
        color: #ccc;
      }

      input[type="range"] {
        width: 100%;
        margin-bottom: 5px;
      }

      input[type="number"] {
        width: 60px;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: white;
        padding: 4px;
        border-radius: 4px;
      }

      button {
        background: #3A86FF;
        color: white;
        border: none;
        padding: 6px 12px;
        border-radius: 4px;
        cursor: pointer;
        margin-right: 5px;
        margin-bottom: 5px;
        font-size: 12px;
      }

      button:hover {
        background: #5B9FFF;
      }

      button.danger {
        background: #FF006E;
      }

      button.danger:hover {
        background: #FF3388;
      }

      .drag-handle {
        position: absolute;
        top: 5px;
        left: 50%;
        transform: translateX(-50%);
        width: 40px;
        height: 4px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 2px;
        cursor: move;
      }

      .close-btn {
        position: absolute;
        top: 10px;
        right: 10px;
        background: transparent;
        border: none;
        color: #999;
        font-size: 20px;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        line-height: 20px;
      }

      .close-btn:hover {
        color: white;
      }
    `;

    // Create toolbar HTML
    const toolbarContent = document.createElement('div');
    toolbarContent.className = 'toolbar';
    toolbarContent.innerHTML = `
      <div class="drag-handle"></div>
      <button class="close-btn">×</button>

      <div class="section">
        <div class="section-title">Transform</div>
        <div class="control-group">
          <label>Scale: <span id="scale-value">1</span></label>
          <input type="range" id="scale-slider" min="0.1" max="3" step="0.1" value="1">
        </div>
      </div>

      <div class="section">
        <div class="section-title">Position</div>
        <div class="control-group">
          <label>X: <input type="number" id="pos-x" value="0"> px</label>
          <label>Y: <input type="number" id="pos-y" value="0"> px</label>
          <button id="drag-btn">Enable Drag</button>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Size</div>
        <div class="control-group">
          <label>Width: <input type="number" id="size-width"> px</label>
          <label>Height: <input type="number" id="size-height"> px</label>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Styles</div>
        <div class="control-group">
          <button id="hide-btn">Hide/Show</button>
          <button id="opacity-btn">Opacity 50%</button>
          <button id="border-btn">Add Border</button>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Destruction</div>
        <div class="control-group">
          <button id="strip-btn" class="danger">Strip Classes</button>
          <button id="strip-tree-btn" class="danger">Strip Tree</button>
          <button id="strip-page-btn" class="danger">Strip Page</button>
          <button id="dominate-btn" class="danger">DOMINATE</button>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Actions</div>
        <div class="control-group">
          <button id="restore-btn">Restore Element</button>
          <button id="restore-all-btn">Restore All</button>
        </div>
      </div>
    `;

    this.shadowRoot.appendChild(style);
    this.shadowRoot.appendChild(toolbarContent);
    document.body.appendChild(this.toolbar);

    // Store reference to toolbar content
    this.toolbarContent = toolbarContent;
  }

  attachEventListeners() {
    // Listen for element selection
    this.selector.on('elementSelected', ({ element }) => {
      this.showToolbar(element);
    });

    this.selector.on('elementDeselected', () => {
      this.hideToolbar();
    });

    // Toolbar controls
    const controls = {
      'scale-slider': (e) => this.handleScale(e.target.value),
      'pos-x': (e) => this.handlePosition('x', e.target.value),
      'pos-y': (e) => this.handlePosition('y', e.target.value),
      'drag-btn': () => this.toggleDrag(),
      'size-width': (e) => this.handleSize('width', e.target.value),
      'size-height': (e) => this.handleSize('height', e.target.value),
      'hide-btn': () => this.toggleVisibility(),
      'opacity-btn': () => this.toggleOpacity(),
      'border-btn': () => this.toggleBorder(),
      'strip-btn': () => this.stripElement(),
      'strip-tree-btn': () => this.stripTree(),
      'strip-page-btn': () => this.stripPage(),
      'dominate-btn': () => this.dominate(),
      'restore-btn': () => this.restoreElement(),
      'restore-all-btn': () => this.restoreAll(),
      'close-btn': () => this.hideToolbar()
    };

    Object.entries(controls).forEach(([id, handler]) => {
      const element = this.shadowRoot.getElementById(id) ||
        this.shadowRoot.querySelector(`.${id}`);
      if (element) {
        element.addEventListener(id.includes('slider') || id.includes('size') || id.includes('pos') ? 'input' : 'click', handler);
      }
    });

    // Drag handle for toolbar
    this.setupToolbarDrag();
  }

  setupToolbarDrag() {
    const dragHandle = this.shadowRoot.querySelector('.drag-handle');
    let isDragging = false;
    let startX, startY;
    let initialTop, initialRight;

    dragHandle.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;

      const rect = this.toolbar.getBoundingClientRect();
      initialTop = rect.top;
      initialRight = window.innerWidth - rect.right;

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    });

    const handleMouseMove = (e) => {
      if (!isDragging) return;

      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;

      this.toolbar.style.top = `${initialTop + deltaY}px`;
      this.toolbar.style.right = `${initialRight - deltaX}px`;
    };

    const handleMouseUp = () => {
      isDragging = false;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }

  showToolbar(element) {
    this.currentElement = element;
    this.toolbarContent.classList.add('active');

    // Update controls with current values
    this.updateControlValues(element);
  }

  hideToolbar() {
    this.toolbarContent.classList.remove('active');
    this.currentElement = null;
  }

  updateControlValues(element) {
    const computed = window.getComputedStyle(element);
    const transform = this.manipulator.getCurrentTransform(element);

    // Update scale
    this.shadowRoot.getElementById('scale-slider').value = transform.scale;
    this.shadowRoot.getElementById('scale-value').textContent = transform.scale;

    // Update position
    this.shadowRoot.getElementById('pos-x').value = parseInt(computed.left) || 0;
    this.shadowRoot.getElementById('pos-y').value = parseInt(computed.top) || 0;

    // Update size
    this.shadowRoot.getElementById('size-width').value = parseInt(computed.width) || '';
    this.shadowRoot.getElementById('size-height').value = parseInt(computed.height) || '';
  }

  // Control handlers
  handleScale(value) {
    if (!this.currentElement) return;
    this.manipulator.setScale(this.currentElement, parseFloat(value));
    this.shadowRoot.getElementById('scale-value').textContent = value;
  }

  handlePosition(axis, value) {
    if (!this.currentElement) return;

    const currentX = parseInt(this.shadowRoot.getElementById('pos-x').value) || 0;
    const currentY = parseInt(this.shadowRoot.getElementById('pos-y').value) || 0;

    const left = axis === 'x' ? parseInt(value) : currentX;
    const top = axis === 'y' ? parseInt(value) : currentY;

    this.manipulator.setPosition(this.currentElement, left, top);
  }

  handleSize(dimension, value) {
    if (!this.currentElement || !value) return;

    const width = dimension === 'width' ? parseInt(value) : null;
    const height = dimension === 'height' ? parseInt(value) : null;

    this.manipulator.setSize(this.currentElement, width, height);
  }

  toggleDrag() {
    if (!this.currentElement) return;

    const button = this.shadowRoot.getElementById('drag-btn');

    if (this.dragHandle) {
      this.dragHandle.destroy();
      this.dragHandle = null;
      this.currentElement.style.cursor = '';
      button.textContent = 'Enable Drag';
    } else {
      this.currentElement.style.cursor = 'move';
      this.dragHandle = this.manipulator.enableDrag(
        this.currentElement,
        (pos) => {
          this.shadowRoot.getElementById('pos-x').value = pos.left;
          this.shadowRoot.getElementById('pos-y').value = pos.top;
        }
      );

      this.currentElement.addEventListener('mousedown', this.dragHandle.start);
      button.textContent = 'Disable Drag';
    }
  }

  toggleVisibility() {
    if (!this.currentElement) return;
    this.manipulator.toggleStyle(this.currentElement, 'display', 'none');
  }

  toggleOpacity() {
    if (!this.currentElement) return;
    this.manipulator.toggleStyle(this.currentElement, 'opacity', '0.5');
  }

  toggleBorder() {
    if (!this.currentElement) return;
    this.manipulator.toggleStyle(this.currentElement, 'border', '3px solid red');
  }

  stripElement() {
    if (!this.currentElement) return;
    this.classStripper.stripElement(this.currentElement);
  }

  stripTree() {
    if (!this.currentElement) return;
    this.classStripper.stripTree(this.currentElement);
  }

  stripPage() {
    if (confirm('This will strip ALL classes from the entire page. Continue?')) {
      this.classStripper.stripPage();
    }
  }

  dominate() {
    if (confirm('TOTAL DOMINATION will destroy the page structure. Continue?')) {
      this.dominationMode.totalDomination(this.classStripper);
    }
  }

  restoreElement() {
    if (!this.currentElement) return;
    this.manipulator.restore(this.currentElement);
    this.classStripper.restoreElement(this.currentElement);
    this.updateControlValues(this.currentElement);
  }

  restoreAll() {
    this.manipulator.restoreAll();
    this.classStripper.restoreAll();
    this.dominationMode.restore();
  }
}

// Export for use in other modules
window.UIManager = UIManager;