/**
 * Layout Analyzer Module
 * Analyzes and visualizes page layout structure
 */

class LayoutAnalyzer {
  constructor() {
    this.overlays = new Map();
    this.metrics = {};
  }

  // Analyze page layout
  analyzePage() {
    this.metrics = {
      totalElements: document.querySelectorAll('*').length,
      maxDepth: this.calculateMaxDepth(),
      averageNesting: this.calculateAverageNesting(),
      layoutComplexity: 0,
      gridSystems: this.detectGridSystems(),
      flexContainers: this.detectFlexContainers(),
      zIndexLayers: this.analyzeZIndex(),
      viewportUsage: this.analyzeViewportUsage()
    };

    this.metrics.layoutComplexity = this.calculateComplexity();

    return this.metrics;
  }

  // Calculate maximum DOM depth
  calculateMaxDepth(element = document.body, depth = 0) {
    let maxDepth = depth;

    for (const child of element.children) {
      const childDepth = this.calculateMaxDepth(child, depth + 1);
      maxDepth = Math.max(maxDepth, childDepth);
    }

    return maxDepth;
  }

  // Calculate average nesting level
  calculateAverageNesting() {
    const elements = document.querySelectorAll('*');
    let totalDepth = 0;

    elements.forEach(element => {
      let depth = 0;
      let current = element;

      while (current.parentElement) {
        depth++;
        current = current.parentElement;
      }

      totalDepth += depth;
    });

    return totalDepth / elements.length;
  }

  // Detect CSS Grid systems
  detectGridSystems() {
    const grids = [];
    const elements = document.querySelectorAll('*');

    elements.forEach(element => {
      const display = window.getComputedStyle(element).display;
      if (display === 'grid' || display === 'inline-grid') {
        grids.push({
          element,
          columns: window.getComputedStyle(element).gridTemplateColumns,
          rows: window.getComputedStyle(element).gridTemplateRows,
          childCount: element.children.length
        });
      }
    });

    return grids;
  }

  // Detect Flexbox containers
  detectFlexContainers() {
    const flexContainers = [];
    const elements = document.querySelectorAll('*');

    elements.forEach(element => {
      const display = window.getComputedStyle(element).display;
      if (display === 'flex' || display === 'inline-flex') {
        flexContainers.push({
          element,
          direction: window.getComputedStyle(element).flexDirection,
          wrap: window.getComputedStyle(element).flexWrap,
          childCount: element.children.length
        });
      }
    });

    return flexContainers;
  }

  // Analyze z-index usage
  analyzeZIndex() {
    const layers = new Map();
    const elements = document.querySelectorAll('*');

    elements.forEach(element => {
      const zIndex = window.getComputedStyle(element).zIndex;
      if (zIndex !== 'auto') {
        const z = parseInt(zIndex);
        if (!layers.has(z)) {
          layers.set(z, []);
        }
        layers.get(z).push(element);
      }
    });

    return Array.from(layers.entries()).sort((a, b) => b[0] - a[0]);
  }

  // Analyze viewport usage
  analyzeViewportUsage() {
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight
    };

    const usage = {
      overflowingElements: [],
      viewportUnits: [],
      fixedElements: [],
      stickyElements: []
    };

    const elements = document.querySelectorAll('*');

    elements.forEach(element => {
      const rect = element.getBoundingClientRect();
      const computed = window.getComputedStyle(element);

      // Check for overflow
      if (rect.right > viewport.width || rect.bottom > viewport.height) {
        usage.overflowingElements.push(element);
      }

      // Check for viewport units
      const styles = ['width', 'height', 'fontSize', 'padding', 'margin'];
      styles.forEach(style => {
        if (computed[style] && (computed[style].includes('vw') || computed[style].includes('vh'))) {
          usage.viewportUnits.push({ element, property: style, value: computed[style] });
        }
      });

      // Check positioning
      if (computed.position === 'fixed') {
        usage.fixedElements.push(element);
      } else if (computed.position === 'sticky') {
        usage.stickyElements.push(element);
      }
    });

    return usage;
  }

  // Calculate layout complexity score
  calculateComplexity() {
    const factors = {
      elements: this.metrics.totalElements * 0.1,
      depth: this.metrics.maxDepth * 5,
      nesting: this.metrics.averageNesting * 10,
      grids: this.metrics.gridSystems.length * 3,
      flexbox: this.metrics.flexContainers.length * 2,
      zLayers: this.metrics.zIndexLayers.length * 4
    };

    return Object.values(factors).reduce((sum, val) => sum + val, 0);
  }

  // Visualize layout grid
  visualizeGrid(spacing = 20) {
    const overlay = document.createElement('div');
    overlay.className = 'dominator-grid-overlay';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      z-index: 999999;
    `;

    // Create grid lines
    const gridSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    gridSvg.style.cssText = 'width: 100%; height: 100%;';

    // Vertical lines
    for (let x = 0; x <= window.innerWidth; x += spacing) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x);
      line.setAttribute('y1', 0);
      line.setAttribute('x2', x);
      line.setAttribute('y2', window.innerHeight);
      line.setAttribute('stroke', 'rgba(255, 0, 255, 0.2)');
      line.setAttribute('stroke-width', '1');
      gridSvg.appendChild(line);
    }

    // Horizontal lines
    for (let y = 0; y <= window.innerHeight; y += spacing) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', 0);
      line.setAttribute('y1', y);
      line.setAttribute('x2', window.innerWidth);
      line.setAttribute('y2', y);
      line.setAttribute('stroke', 'rgba(255, 0, 255, 0.2)');
      line.setAttribute('stroke-width', '1');
      gridSvg.appendChild(line);
    }

    overlay.appendChild(gridSvg);
    document.body.appendChild(overlay);

    this.overlays.set('grid', overlay);

    return overlay;
  }

  // Visualize element boundaries
  visualizeBoundaries() {
    const overlay = document.createElement('div');
    overlay.className = 'dominator-boundaries-overlay';
    overlay.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 999998;
    `;

    const elements = document.querySelectorAll('*');
    const colors = ['#FF006E', '#FB5607', '#FFBE0B', '#8338EC', '#3A86FF'];

    elements.forEach((element, index) => {
      if (element.classList.contains('dominator-ui')) return;

      const rect = element.getBoundingClientRect();
      const depth = this.getElementDepth(element);

      const border = document.createElement('div');
      border.style.cssText = `
        position: absolute;
        top: ${rect.top + window.scrollY}px;
        left: ${rect.left + window.scrollX}px;
        width: ${rect.width}px;
        height: ${rect.height}px;
        border: 1px solid ${colors[depth % colors.length]};
        pointer-events: none;
      `;

      overlay.appendChild(border);
    });

    document.body.appendChild(overlay);
    this.overlays.set('boundaries', overlay);

    return overlay;
  }

  // Get element depth
  getElementDepth(element) {
    let depth = 0;
    let current = element;

    while (current.parentElement) {
      depth++;
      current = current.parentElement;
    }

    return depth;
  }

  // Show spacing analysis
  visualizeSpacing() {
    const elements = document.querySelectorAll('*');

    elements.forEach(element => {
      if (element.classList.contains('dominator-ui')) return;

      const computed = window.getComputedStyle(element);
      const margin = {
        top: parseInt(computed.marginTop),
        right: parseInt(computed.marginRight),
        bottom: parseInt(computed.marginBottom),
        left: parseInt(computed.marginLeft)
      };
      const padding = {
        top: parseInt(computed.paddingTop),
        right: parseInt(computed.paddingRight),
        bottom: parseInt(computed.paddingBottom),
        left: parseInt(computed.paddingLeft)
      };

      // Create margin visualization
      if (Object.values(margin).some(v => v > 0)) {
        this.createSpacingVisual(element, margin, 'margin', 'rgba(255, 0, 0, 0.2)');
      }

      // Create padding visualization
      if (Object.values(padding).some(v => v > 0)) {
        this.createSpacingVisual(element, padding, 'padding', 'rgba(0, 255, 0, 0.2)');
      }
    });
  }

  // Create spacing visual
  createSpacingVisual(element, spacing, type, color) {
    const rect = element.getBoundingClientRect();
    const visual = document.createElement('div');
    visual.className = `dominator-${type}-visual`;

    if (type === 'margin') {
      visual.style.cssText = `
        position: absolute;
        top: ${rect.top + window.scrollY - spacing.top}px;
        left: ${rect.left + window.scrollX - spacing.left}px;
        width: ${rect.width + spacing.left + spacing.right}px;
        height: ${rect.height + spacing.top + spacing.bottom}px;
        background: ${color};
        pointer-events: none;
        z-index: 999997;
      `;
    } else {
      visual.style.cssText = `
        position: absolute;
        top: ${rect.top + window.scrollY}px;
        left: ${rect.left + window.scrollX}px;
        width: ${rect.width}px;
        height: ${rect.height}px;
        box-shadow: inset 0 0 0 ${spacing.top}px ${color};
        pointer-events: none;
        z-index: 999997;
      `;
    }

    document.body.appendChild(visual);

    if (!this.overlays.has('spacing')) {
      this.overlays.set('spacing', []);
    }
    this.overlays.get('spacing').push(visual);
  }

  // Clear all overlays
  clearOverlays() {
    this.overlays.forEach((overlay, key) => {
      if (Array.isArray(overlay)) {
        overlay.forEach(el => el.remove());
      } else {
        overlay.remove();
      }
    });
    this.overlays.clear();
  }

  // Generate layout report
  generateReport() {
    const report = {
      ...this.metrics,
      recommendations: this.generateRecommendations()
    };

    return report;
  }

  // Generate layout recommendations
  generateRecommendations() {
    const recommendations = [];

    if (this.metrics.maxDepth > 15) {
      recommendations.push({
        type: 'warning',
        message: 'DOM tree is very deep. Consider flattening structure.',
        severity: 'high'
      });
    }

    if (this.metrics.totalElements > 1500) {
      recommendations.push({
        type: 'warning',
        message: 'Page has many elements. May impact performance.',
        severity: 'medium'
      });
    }

    if (this.metrics.viewportUsage.overflowingElements.length > 0) {
      recommendations.push({
        type: 'issue',
        message: `${this.metrics.viewportUsage.overflowingElements.length} elements overflow viewport.`,
        severity: 'low'
      });
    }

    return recommendations;
  }
}

window.LayoutAnalyzer = LayoutAnalyzer;
