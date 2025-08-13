// Domination mode module for DOMinator

class DominationMode {
  constructor() {
    this.removedElements = [];
    this.isActive = false;
    this.level = 0;
  }

  // Level 1: Remove all divs
  removeAllDivs() {
    const divs = document.querySelectorAll('div:not(.dominator-ui)');

    divs.forEach(div => {
      // Save reference for restoration
      const placeholder = document.createComment('dominator-removed-div');
      const parent = div.parentNode;

      this.removedElements.push({
        element: div,
        parent: parent,
        nextSibling: div.nextSibling,
        placeholder: placeholder
      });

      // Replace div with its contents
      while (div.firstChild) {
        parent.insertBefore(div.firstChild, div);
      }

      parent.replaceChild(placeholder, div);
    });

    this.level = 1;
  }

  // Level 2: Remove all wrapper elements
  removeWrappers() {
    const wrappers = document.querySelectorAll('section, article, aside, nav, header, footer, main');

    wrappers.forEach(wrapper => {
      if (wrapper.classList.contains('dominator-ui')) return;

      const placeholder = document.createComment('dominator-removed-wrapper');
      const parent = wrapper.parentNode;

      this.removedElements.push({
        element: wrapper,
        parent: parent,
        nextSibling: wrapper.nextSibling,
        placeholder: placeholder
      });

      // Move children up
      while (wrapper.firstChild) {
        parent.insertBefore(wrapper.firstChild, wrapper);
      }

      parent.replaceChild(placeholder, wrapper);
    });

    this.level = 2;
  }

  // Level 3: Flatten all containers
  flattenContainers() {
    const containers = document.querySelectorAll('*');
    const contentElements = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'img', 'a', 'span', 'strong', 'em', 'code', 'pre'];

    containers.forEach(container => {
      if (container.classList.contains('dominator-ui')) return;
      if (contentElements.includes(container.tagName.toLowerCase())) return;
      if (container === document.body || container === document.documentElement) return;

      // Check if it has text content directly
      const hasDirectText = Array.from(container.childNodes).some(node =>
        node.nodeType === Node.TEXT_NODE && node.textContent.trim()
      );

      if (!hasDirectText && container.children.length > 0) {
        const placeholder = document.createComment('dominator-flattened');
        const parent = container.parentNode;

        if (parent && parent !== document.body) {
          this.removedElements.push({
            element: container,
            parent: parent,
            nextSibling: container.nextSibling,
            placeholder: placeholder
          });

          while (container.firstChild) {
            parent.insertBefore(container.firstChild, container);
          }

          parent.replaceChild(placeholder, container);
        }
      }
    });

    this.level = 3;
  }

  // Combined destruction with class stripping
  totalDomination(classStripper) {
    this.isActive = true;

    // First strip all classes
    if (classStripper) {
      classStripper.stripPage();
    }

    // Then progressively destroy structure
    setTimeout(() => this.removeAllDivs(), 100);
    setTimeout(() => this.removeWrappers(), 200);
    setTimeout(() => this.flattenContainers(), 300);

    // Apply chaos styles
    setTimeout(() => this.applyChaosStyles(), 400);
  }

  // Apply random chaotic styles
  applyChaosStyles() {
    const elements = document.querySelectorAll('*:not(.dominator-ui)');

    elements.forEach((element, index) => {
      if (Math.random() > 0.7) {
        element.style.transform = `rotate(${Math.random() * 10 - 5}deg)`;
      }
      if (Math.random() > 0.8) {
        element.style.opacity = '0.8';
      }
      if (Math.random() > 0.9) {
        element.style.border = '1px dashed red';
      }
    });
  }

  // Restore everything
  restore() {
    // Restore in reverse order
    this.removedElements.reverse().forEach(({ element, parent, nextSibling, placeholder }) => {
      if (placeholder.parentNode) {
        placeholder.parentNode.replaceChild(element, placeholder);
      } else if (nextSibling && nextSibling.parentNode) {
        nextSibling.parentNode.insertBefore(element, nextSibling);
      } else if (parent) {
        parent.appendChild(element);
      }
    });

    // Clear chaos styles
    const elements = document.querySelectorAll('*');
    elements.forEach(element => {
      if (element.style.transform && element.style.transform.includes('rotate')) {
        element.style.transform = '';
      }
      if (element.style.opacity === '0.8') {
        element.style.opacity = '';
      }
      if (element.style.border === '1px dashed red') {
        element.style.border = '';
      }
    });

    this.removedElements = [];
    this.isActive = false;
    this.level = 0;
  }

  // Get current destruction level
  getLevel() {
    return this.level;
  }

  // Progressive destruction
  increaseDestruction() {
    switch (this.level) {
      case 0:
        this.removeAllDivs();
        break;
      case 1:
        this.removeWrappers();
        break;
      case 2:
        this.flattenContainers();
        break;
      case 3:
        this.applyChaosStyles();
        break;
    }
  }
}

// Export for use in other modules
window.DominationMode = DominationMode;