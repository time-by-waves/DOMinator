/**
 * DOMinator Tutorial Module
 * Interactive onboarding for new users
 */

window.DominatorTutorial = (() => {
  let dominator;
  let tutorialOverlay = null;
  let currentStep = 0;
  let tutorialActive = false;

  const tutorialSteps = [
    {
      title: 'Welcome to DOMinator!',
      content: 'DOMinator lets you visually modify any webpage element without coding knowledge. Let\'s take a quick tour!',
      action: null,
      position: 'center'
    },
    {
      title: 'Selecting Elements',
      content: 'Move your mouse over any element on the page. You\'ll see a colored border appear. Click to select an element.',
      action: 'hover',
      highlight: 'body',
      position: 'top-right'
    },
    {
      title: 'The Toolbar',
      content: 'Once you select an element, the toolbar appears here. It contains all the controls for modifying your selection.',
      action: 'select',
      highlight: '#dominator-toolbar',
      position: 'bottom'
    },
    {
      title: 'Basic Controls',
      content: 'Use these sliders to resize elements, adjust opacity, and change colors. Try adjusting the width slider!',
      action: 'interact',
      highlight: '.toolbar',
      position: 'bottom'
    },
    {
      title: 'Keyboard Shortcuts',
      content: 'Press Ctrl+↑ to select parent elements, Ctrl+↓ for children. Press D to duplicate the selected element.',
      action: null,
      position: 'center'
    },
    {
      title: 'Focus Mode',
      content: 'Press F to enter Focus Mode, which centers your selected element and dims everything else. Perfect for videos and articles!',
      action: 'focus',
      position: 'top-right'
    },
    {
      title: 'Visual Handles',
      content: 'When advanced mode is enabled, you\'ll see resize handles and a rotation wheel around selected elements.',
      action: 'handles',
      position: 'center'
    },
    {
      title: 'Undo/Redo',
      content: 'Made a mistake? Use Ctrl+Z to undo and Ctrl+Y to redo. Your action history appears at the bottom right.',
      action: null,
      position: 'bottom-right'
    },
    {
      title: 'You\'re Ready!',
      content: 'That\'s the basics! Remember, you can always press Ctrl+Shift+D to toggle DOMinator on/off. Happy editing!',
      action: null,
      position: 'center'
    }
  ];

  // Initialize tutorial module
  function init(dominatorInstance) {
    dominator = dominatorInstance;
    createTutorialOverlay();
    checkFirstRun();
  }

  // Check if this is the first run
  async function checkFirstRun() {
    const hasSeenTutorial = await dominator.modules.storage.getPreference('hasSeenTutorial');
    if (!hasSeenTutorial && dominator.enabled) {
      setTimeout(() => {
        start();
      }, 1000);
    }
  }

  // Create tutorial overlay
  function createTutorialOverlay() {
    tutorialOverlay = DominatorUtils.createElement('div', {
      id: 'dominator-tutorial',
      style: {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100%',
        height: '100%',
        zIndex: '2147483647',
        display: 'none'
      }
    });

    const shadowRoot = tutorialOverlay.attachShadow({ mode: 'open' });

    const styles = `
      :host {
        font-family: system-ui, -apple-system, sans-serif;
      }

      .tutorial-backdrop {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(2px);
      }

      .tutorial-highlight {
        position: absolute;
        border: 3px solid #4A90E2;
        border-radius: 8px;
        box-shadow: 0 0 0 3000px rgba(0, 0, 0, 0.7);
        transition: all 0.3s ease-out;
        pointer-events: none;
      }

      .tutorial-card {
        position: absolute;
        background: white;
        border-radius: 12px;
        padding: 24px;
        max-width: 400px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        animation: slideIn 0.3s ease-out;
      }

      @keyframes slideIn {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .tutorial-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
      }

      .tutorial-title {
        font-size: 20px;
        font-weight: 600;
        color: #333;
        margin: 0;
      }

      .tutorial-close {
        background: none;
        border: none;
        font-size: 24px;
        color: #999;
        cursor: pointer;
        padding: 0;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: background 0.2s;
      }

      .tutorial-close:hover {
        background: #f0f0f0;
      }

      .tutorial-content {
        font-size: 16px;
        line-height: 1.5;
        color: #666;
        margin-bottom: 24px;
      }

      .tutorial-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .tutorial-progress {
        display: flex;
        gap: 6px;
      }

      .progress-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #ddd;
        transition: background 0.2s;
      }

      .progress-dot.active {
        background: #4A90E2;
      }

      .tutorial-actions {
        display: flex;
        gap: 8px;
      }

      .tutorial-button {
        padding: 8px 16px;
        border: none;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
      }

      .tutorial-button.primary {
        background: #4A90E2;
        color: white;
      }

      .tutorial-button.primary:hover {
        background: #357ABD;
      }

      .tutorial-button.secondary {
        background: #f0f0f0;
        color: #666;
      }

      .tutorial-button.secondary:hover {
        background: #e0e0e0;
      }

      .tutorial-checkbox {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        color: #666;
      }

      .tutorial-checkbox input {
        width: 16px;
        height: 16px;
      }

      .arrow-indicator {
        position: absolute;
        width: 0;
        height: 0;
        border-style: solid;
      }

      .arrow-indicator.top {
        border-width: 0 10px 10px 10px;
        border-color: transparent transparent white transparent;
        bottom: -10px;
        left: 50%;
        transform: translateX(-50%);
      }

      .arrow-indicator.bottom {
        border-width: 10px 10px 0 10px;
        border-color: white transparent transparent transparent;
        top: -10px;
        left: 50%;
        transform: translateX(-50%);
      }

      .arrow-indicator.left {
        border-width: 10px 10px 10px 0;
        border-color: transparent white transparent transparent;
        right: -10px;
        top: 50%;
        transform: translateY(-50%);
      }

      .arrow-indicator.right {
        border-width: 10px 0 10px 10px;
        border-color: transparent transparent transparent white;
        left: -10px;
        top: 50%;
        transform: translateY(-50%);
      }
    `;

    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    shadowRoot.appendChild(styleSheet);

    // Create backdrop
    const backdrop = DominatorUtils.createElement('div', {
      class: 'tutorial-backdrop'
    });
    backdrop.addEventListener('click', handleBackdropClick);
    shadowRoot.appendChild(backdrop);

    document.body.appendChild(tutorialOverlay);
  }

  // Start tutorial
  function start() {
    currentStep = 0;
    tutorialActive = true;
    tutorialOverlay.style.display = 'block';
    showStep(currentStep);
  }

  // Show tutorial step
  function showStep(stepIndex) {
    const step = tutorialSteps[stepIndex];
    const shadowRoot = tutorialOverlay.shadowRoot;

    // Remove existing card and highlight
    const existingCard = shadowRoot.querySelector('.tutorial-card');
    const existingHighlight = shadowRoot.querySelector('.tutorial-highlight');
    if (existingCard) existingCard.remove();
    if (existingHighlight) existingHighlight.remove();

    // Create highlight if needed
    if (step.highlight) {
      createHighlight(step.highlight);
    }

    // Create tutorial card
    const card = createTutorialCard(step, stepIndex);
    shadowRoot.appendChild(card);

    // Position card
    positionCard(card, step.position, step.highlight);

    // Setup step-specific actions
    setupStepAction(step);
  }

  // Create tutorial card
  function createTutorialCard(step, index) {
    const card = DominatorUtils.createElement('div', {
      class: 'tutorial-card'
    });

    // Header
    const header = DominatorUtils.createElement('div', {
      class: 'tutorial-header'
    });

    const title = DominatorUtils.createElement('h2', {
      class: 'tutorial-title'
    }, [step.title]);

    const closeBtn = DominatorUtils.createElement('button', {
      class: 'tutorial-close'
    }, ['×']);
    closeBtn.addEventListener('click', skip);

    header.appendChild(title);
    header.appendChild(closeBtn);

    // Content
    const content = DominatorUtils.createElement('div', {
      class: 'tutorial-content'
    }, [step.content]);

    // Footer
    const footer = DominatorUtils.createElement('div', {
      class: 'tutorial-footer'
    });

    // Progress dots
    const progress = DominatorUtils.createElement('div', {
      class: 'tutorial-progress'
    });

    tutorialSteps.forEach((_, i) => {
      const dot = DominatorUtils.createElement('div', {
        class: `progress-dot ${i === index ? 'active' : ''}`
      });
      progress.appendChild(dot);
    });

    // Actions
    const actions = DominatorUtils.createElement('div', {
      class: 'tutorial-actions'
    });

    if (index > 0) {
      const prevBtn = DominatorUtils.createElement('button', {
        class: 'tutorial-button secondary'
      }, ['Previous']);
      prevBtn.addEventListener('click', previousStep);
      actions.appendChild(prevBtn);
    }

    if (index < tutorialSteps.length - 1) {
      const nextBtn = DominatorUtils.createElement('button', {
        class: 'tutorial-button primary'
      }, ['Next']);
      nextBtn.addEventListener('click', nextStep);
      actions.appendChild(nextBtn);
    } else {
      // Last step
      const dontShowCheckbox = DominatorUtils.createElement('label', {
        class: 'tutorial-checkbox'
      });
      
      const checkbox = DominatorUtils.createElement('input', {
        type: 'checkbox',
        id: 'dont-show-again'
      });
      
      dontShowCheckbox.appendChild(checkbox);
      dontShowCheckbox.appendChild(document.createTextNode('Don\'t show this again'));
      footer.appendChild(dontShowCheckbox);

      const finishBtn = DominatorUtils.createElement('button', {
        class: 'tutorial-button primary'
      }, ['Get Started!']);
      finishBtn.addEventListener('click', finish);
      actions.appendChild(finishBtn);
    }

    footer.appendChild(progress);
    footer.appendChild(actions);

    // Assemble card
    card.appendChild(header);
    card.appendChild(content);
    card.appendChild(footer);

    return card;
  }

  // Create highlight
  function createHighlight(selector) {
    let element;
    if (selector === 'body') {
      // For body, highlight a sample element
      element = document.querySelector('h1, h2, p, div');
    } else {
      element = document.querySelector(selector);
    }

    if (!element) return;

    const rect = element.getBoundingClientRect();
    const highlight = DominatorUtils.createElement('div', {
      class: 'tutorial-highlight',
      style: {
        left: `${rect.left - 5}px`,
        top: `${rect.top - 5}px`,
        width: `${rect.width + 10}px`,
        height: `${rect.height + 10}px`
      }
    });

    tutorialOverlay.shadowRoot.appendChild(highlight);
  }

  // Position tutorial card
  function positionCard(card, position, highlightSelector) {
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight
    };

    // Default center position
    let left = (viewport.width - 400) / 2;
    let top = (viewport.height - card.offsetHeight) / 2;
    let arrowClass = '';

    if (position === 'center') {
      // Already centered
    } else if (highlightSelector) {
      const element = document.querySelector(highlightSelector === 'body' ? 'h1, h2, p, div' : highlightSelector);
      if (element) {
        const rect = element.getBoundingClientRect();

        switch (position) {
          case 'top-right':
            left = rect.right + 20;
            top = rect.top;
            arrowClass = 'left';
            break;
          case 'bottom':
            left = rect.left + (rect.width - 400) / 2;
            top = rect.bottom + 20;
            arrowClass = 'top';
            break;
          case 'bottom-right':
            left = viewport.width - 420;
            top = viewport.height - card.offsetHeight - 40;
            break;
        }
      }
    } else {
      // Position without highlight
      switch (position) {
        case 'top-right':
          left = viewport.width - 420;
          top = 20;
          break;
        case 'bottom-right':
          left = viewport.width - 420;
          top = viewport.height - card.offsetHeight - 40;
          break;
      }
    }

    // Ensure card stays in viewport
    left = Math.max(20, Math.min(left, viewport.width - 420));
    top = Math.max(20, Math.min(top, viewport.height - card.offsetHeight - 20));

    card.style.left = `${left}px`;
    card.style.top = `${top}px`;

    // Add arrow indicator if needed
    if (arrowClass) {
      const arrow = DominatorUtils.createElement('div', {
        class: `arrow-indicator ${arrowClass}`
      });
      card.appendChild(arrow);
    }
  }

  // Setup step-specific actions
  function setupStepAction(step) {
    switch (step.action) {
      case 'hover':
        // Wait for user to hover over an element
        setupHoverDetection();
        break;
      case 'select':
        // Wait for user to select an element
        setupSelectionDetection();
        break;
      case 'interact':
        // Wait for user to interact with toolbar
        setupInteractionDetection();
        break;
      case 'focus':
        // Demo focus mode
        setupFocusDemo();
        break;
      case 'handles':
        // Show handles demo
        setupHandlesDemo();
        break;
    }
  }

  // Setup hover detection
  function setupHoverDetection() {
    let hoverTimeout;
    const hoverHandler = () => {
      clearTimeout(hoverTimeout);
      hoverTimeout = setTimeout(() => {
        document.removeEventListener('dominator:elementHovered', hoverHandler);
        nextStep();
      }, 1000);
    };
    document.addEventListener('dominator:elementHovered', hoverHandler);
  }

  // Setup selection detection
  function setupSelectionDetection() {
    const selectHandler = () => {
      document.removeEventListener('dominator:elementSelected', selectHandler);
      setTimeout(nextStep, 500);
    };
    document.addEventListener('dominator:elementSelected', selectHandler);
  }

  // Setup interaction detection
  function setupInteractionDetection() {
    const interactHandler = () => {
      document.removeEventListener('dominator:elementUpdated', interactHandler);
      setTimeout(nextStep, 500);
    };
    document.addEventListener('dominator:elementUpdated', interactHandler);
  }

  // Setup focus mode demo
  function setupFocusDemo() {
    // Auto-proceed after delay
    setTimeout(nextStep, 3000);
  }

  // Setup handles demo
  function setupHandlesDemo() {
    // Auto-proceed after delay
    setTimeout(nextStep, 3000);
  }

  // Navigation functions
  function nextStep() {
    if (currentStep < tutorialSteps.length - 1) {
      currentStep++;
      showStep(currentStep);
    }
  }

  function previousStep() {
    if (currentStep > 0) {
      currentStep--;
      showStep(currentStep);
    }
  }

  function skip() {
    if (confirm('Skip the tutorial? You can always restart it from the toolbar.')) {
      finish();
    }
  }

  async function finish() {
    const dontShow = tutorialOverlay.shadowRoot.querySelector('#dont-show-again');
    if (dontShow?.checked) {
      await dominator.modules.storage.savePreference('hasSeenTutorial', true);
    }

    tutorialActive = false;
    tutorialOverlay.style.display = 'none';

    // Emit completion event
    document.dispatchEvent(new CustomEvent('dominator:tutorialCompleted'));
  }

  function handleBackdropClick(e) {
    if (e.target.classList.contains('tutorial-backdrop')) {
      skip();
    }
  }

  // Restart tutorial
  function restart() {
    start();
  }

  return {
    init,
    start,
    restart,
    isActive: () => tutorialActive
  };
})();