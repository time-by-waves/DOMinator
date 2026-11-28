/**
 * DOMinator History Module
 * Implements command pattern for undo/redo functionality
 */

window.DominatorHistory = (() => {
  let dominator;
  let history = [];
  let currentIndex = -1;
  const maxHistorySize = 50;
  let historyWidget = null;

  // Command base class
  class Command {
    constructor(element, description) {
      this.element = element;
      this.description = description;
      this.timestamp = Date.now();
      this.elementPath = DominatorUtils.getDOMPath(element).join(' > ');
    }

    execute() {
      throw new Error('Execute method must be implemented');
    }

    undo() {
      throw new Error('Undo method must be implemented');
    }
  }

  // Style command for CSS changes
  class StyleCommand extends Command {
    constructor(element, property, oldValue, newValue, description) {
      super(element, description);
      this.property = property;
      this.oldValue = oldValue;
      this.newValue = newValue;
    }

    execute() {
      if (this.property === 'style') {
        if (this.newValue === null) {
          this.element.removeAttribute('style');
        } else {
          this.element.setAttribute('style', this.newValue);
        }
      } else {
        this.element.style[this.property] = this.newValue;
      }
    }

    undo() {
      if (this.property === 'style') {
        if (this.oldValue === null) {
          this.element.removeAttribute('style');
        } else {
          this.element.setAttribute('style', this.oldValue);
        }
      } else {
        this.element.style[this.property] = this.oldValue;
      }
    }
  }

  // Transform command for position/size changes
  class TransformCommand extends Command {
    constructor(element, transformData, description) {
      super(element, description);
      this.oldTransform = {
        width: element.style.width,
        height: element.style.height,
        left: element.style.left,
        top: element.style.top,
        transform: element.style.transform,
        position: element.style.position,
        display: element.style.display
      };
      this.newTransform = { ...this.oldTransform, ...transformData };
    }

    execute() {
      Object.entries(this.newTransform).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          this.element.style[key] = value;
        }
      });
    }

    undo() {
      Object.entries(this.oldTransform).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          this.element.style[key] = value;
        } else {
          this.element.style[key] = '';
        }
      });
    }
  }

  // Compound command for multiple operations
  class CompoundCommand extends Command {
    constructor(commands, description) {
      super(commands[0]?.element, description);
      this.commands = commands;
    }

    execute() {
      this.commands.forEach(cmd => cmd.execute());
    }

    undo() {
      // Undo in reverse order
      for (let i = this.commands.length - 1; i >= 0; i--) {
        this.commands[i].undo();
      }
    }
  }

  // Initialize the history module
  function init(dominatorInstance) {
    dominator = dominatorInstance;
    createHistoryWidget();
    setupKeyboardShortcuts();
  }

  // Create history timeline widget
  function createHistoryWidget() {
    historyWidget = DominatorUtils.createElement('div', {
      id: 'dominator-history-widget',
      style: {
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        background: 'rgba(30, 30, 30, 0.95)',
        borderRadius: '8px',
        padding: '12px',
        maxWidth: '300px',
        maxHeight: '200px',
        overflow: 'auto',
        display: 'none',
        zIndex: '2147483646'
      }
    });

    const shadowRoot = historyWidget.attachShadow({ mode: 'open' });
    
    const styles = `
      :host {
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 12px;
        color: white;
      }
      
      .history-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      }
      
      .history-title {
        font-weight: 500;
      }
      
      .history-controls {
        display: flex;
        gap: 4px;
      }
      
      button {
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 11px;
      }
      
      button:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.2);
      }
      
      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      
      .history-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      
      .history-item {
        padding: 4px 8px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 4px;
        cursor: pointer;
        transition: background 0.2s;
        font-size: 11px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .history-item:hover {
        background: rgba(255, 255, 255, 0.1);
      }
      
      .history-item.current {
        background: #4A90E2;
      }
      
      .history-item.future {
        opacity: 0.5;
      }
      
      .history-time {
        font-size: 10px;
        opacity: 0.7;
      }
    `;

    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    shadowRoot.appendChild(styleSheet);

    updateHistoryWidget();
  }

  // Update history widget display
  function updateHistoryWidget() {
    if (!historyWidget || !dominator.selectedElement) return;

    const shadowRoot = historyWidget.shadowRoot;
    shadowRoot.innerHTML = '';
    
    // Re-add styles
    const styleSheet = document.createElement('style');
    styleSheet.textContent = shadowRoot.host.querySelector('style')?.textContent || '';
    shadowRoot.appendChild(styleSheet);

    // Create widget content
    const container = DominatorUtils.createElement('div', { class: 'history-container' });

    // Header
    const header = DominatorUtils.createElement('div', { class: 'history-header' });
    const title = DominatorUtils.createElement('div', { class: 'history-title' }, ['History']);
    const controls = DominatorUtils.createElement('div', { class: 'history-controls' });

    const undoBtn = DominatorUtils.createElement('button', {
      disabled: !canUndo()
    }, ['Undo']);
    undoBtn.addEventListener('click', undo);

    const redoBtn = DominatorUtils.createElement('button', {
      disabled: !canRedo()
    }, ['Redo']);
    redoBtn.addEventListener('click', redo);

    const clearBtn = DominatorUtils.createElement('button', {}, ['Clear']);
    clearBtn.addEventListener('click', clear);

    controls.appendChild(undoBtn);
    controls.appendChild(redoBtn);
    controls.appendChild(clearBtn);
    header.appendChild(title);
    header.appendChild(controls);

    // History list
    const list = DominatorUtils.createElement('div', { class: 'history-list' });

    history.forEach((cmd, index) => {
      const item = DominatorUtils.createElement('div', {
        class: `history-item ${index === currentIndex ? 'current' : ''} ${index > currentIndex ? 'future' : ''}`
      });

      const desc = DominatorUtils.createElement('span', {}, [cmd.description]);
      const time = DominatorUtils.createElement('span', { class: 'history-time' }, [
        formatTime(cmd.timestamp)
      ]);

      item.appendChild(desc);
      item.appendChild(time);
      item.addEventListener('click', () => jumpToIndex(index));
      list.appendChild(item);
    });

    container.appendChild(header);
    container.appendChild(list);
    shadowRoot.appendChild(container);
  }

  // Execute a command and add to history
  function execute(command) {
    // Remove any commands after current index
    if (currentIndex < history.length - 1) {
      history = history.slice(0, currentIndex + 1);
    }

    // Add new command
    history.push(command);
    currentIndex++;

    // Limit history size
    if (history.length > maxHistorySize) {
      history.shift();
      currentIndex--;
    }

    // Execute the command
    command.execute();

    // Update UI
    updateHistoryWidget();
    emitHistoryChange();
  }

  // Undo last command
  function undo() {
    if (!canUndo()) return;

    const command = history[currentIndex];
    command.undo();
    currentIndex--;

    updateHistoryWidget();
    emitHistoryChange();
  }

  // Redo next command
  function redo() {
    if (!canRedo()) return;

    currentIndex++;
    const command = history[currentIndex];
    command.execute();

    updateHistoryWidget();
    emitHistoryChange();
  }

  // Jump to specific history index
  function jumpToIndex(targetIndex) {
    if (targetIndex === currentIndex) return;

    if (targetIndex < currentIndex) {
      // Undo commands
      while (currentIndex > targetIndex) {
        history[currentIndex].undo();
        currentIndex--;
      }
    } else {
      // Redo commands
      while (currentIndex < targetIndex) {
        currentIndex++;
        history[currentIndex].execute();
      }
    }

    updateHistoryWidget();
    emitHistoryChange();
  }

  // Clear history
  function clear() {
    history = [];
    currentIndex = -1;
    updateHistoryWidget();
    emitHistoryChange();
  }

  // Check if can undo
  function canUndo() {
    return currentIndex >= 0;
  }

  // Check if can redo
  function canRedo() {
    return currentIndex < history.length - 1;
  }

  // Setup keyboard shortcuts
  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (!dominator.enabled) return;

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
        switch (e.key.toLowerCase()) {
          case 'z':
            e.preventDefault();
            undo();
            break;
          case 'y':
            e.preventDefault();
            redo();
            break;
        }
      }
    });
  }

  // Show/hide history widget
  function showWidget() {
    if (!document.body.contains(historyWidget)) {
      document.body.appendChild(historyWidget);
    }
    historyWidget.style.display = 'block';
    updateHistoryWidget();
  }

  function hideWidget() {
    if (historyWidget) {
      historyWidget.style.display = 'none';
    }
  }

  // Format timestamp
  function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Emit history change event
  function emitHistoryChange() {
    document.dispatchEvent(new CustomEvent('dominator:historyChanged', {
      detail: {
        canUndo: canUndo(),
        canRedo: canRedo(),
        historyLength: history.length,
        currentIndex
      }
    }));
  }

  return {
    init,
    execute,
    undo,
    redo,
    clear,
    canUndo,
    canRedo,
    showWidget,
    hideWidget,
    Command,
    StyleCommand,
    TransformCommand,
    CompoundCommand
  };
})();