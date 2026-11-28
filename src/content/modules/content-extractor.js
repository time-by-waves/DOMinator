/**
 * Content Extractor Module
 * Intelligently extracts and manipulates page content
 */

class ContentExtractor {
  constructor() {
    this.extractedContent = new Map();
  }

  // Extract main content using readability heuristics
  extractMainContent() {
    const candidates = this.getContentCandidates();
    const scored = this.scoreNodes(candidates);

    return scored.length > 0 ? scored[0].element : null;
  }

  // Get potential content containers
  getContentCandidates() {
    const tags = ['article', 'main', 'section', 'div'];
    const candidates = [];

    tags.forEach(tag => {
      const elements = document.getElementsByTagName(tag);
      Array.from(elements).forEach(element => {
        const text = element.textContent.trim();
        const wordCount = text.split(/\s+/).length;

        if (wordCount > 50) {
          candidates.push({
            element,
            wordCount,
            score: 0
          });
        }
      });
    });

    return candidates;
  }

  // Score nodes based on content quality indicators
  scoreNodes(candidates) {
    candidates.forEach(candidate => {
      let score = 0;
      const element = candidate.element;

      // Positive indicators
      if (element.tagName === 'ARTICLE') score += 30;
      if (element.tagName === 'MAIN') score += 25;
      if (element.id && element.id.match(/content|article|main|post/i)) score += 15;
      if (element.className && element.className.match(/content|article|main|post/i)) score += 15;

      // Check paragraph density
      const paragraphs = element.getElementsByTagName('p');
      score += paragraphs.length * 3;

      // Negative indicators
      const ads = element.querySelectorAll('[class*="ad"], [id*="ad"]');
      score -= ads.length * 10;

      candidate.score = score;
    });

    return candidates.sort((a, b) => b.score - a.score);
  }

  // Extract all images
  extractImages() {
    const images = Array.from(document.images);
    return images.map(img => ({
      src: img.src,
      alt: img.alt,
      width: img.naturalWidth,
      height: img.naturalHeight,
      element: img
    }));
  }

  // Extract all links
  extractLinks() {
    const links = Array.from(document.links);
    return links.map(link => ({
      href: link.href,
      text: link.textContent.trim(),
      internal: link.hostname === window.location.hostname,
      element: link
    }));
  }

  // Extract structured data
  extractStructuredData() {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    const data = [];

    scripts.forEach(script => {
      try {
        const parsed = JSON.parse(script.textContent);
        data.push(parsed);
      } catch (e) {
        console.error('Failed to parse structured data:', e);
      }
    });

    return data;
  }

  // Extract form data
  extractForms() {
    const forms = Array.from(document.forms);
    return forms.map(form => ({
      action: form.action,
      method: form.method,
      fields: Array.from(form.elements).map(field => ({
        type: field.type,
        name: field.name,
        value: field.value,
        required: field.required
      })),
      element: form
    }));
  }

  // Create reading mode
  createReadingMode() {
    const content = this.extractMainContent();
    if (!content) return null;

    // Create reading container
    const reader = document.createElement('div');
    reader.className = 'dominator-reader';
    reader.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: white;
      z-index: 999999;
      overflow-y: auto;
      padding: 40px;
    `;

    // Create content wrapper
    const wrapper = document.createElement('div');
    wrapper.style.cssText = `
      max-width: 700px;
      margin: 0 auto;
      font-family: Georgia, serif;
      font-size: 18px;
      line-height: 1.6;
      color: #333;
    `;

    // Clone and clean content
    const cleanContent = content.cloneNode(true);
    this.cleanContent(cleanContent);

    wrapper.appendChild(cleanContent);
    reader.appendChild(wrapper);

    // Add close button
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #333;
      color: white;
      border: none;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      font-size: 20px;
      cursor: pointer;
    `;
    closeBtn.onclick = () => reader.remove();

    reader.appendChild(closeBtn);
    document.body.appendChild(reader);

    return reader;
  }

  // Clean content for reading
  cleanContent(element) {
    // Remove scripts, styles, and ads
    const remove = element.querySelectorAll('script, style, iframe, .ad, [class*="ad-"], [id*="ad-"]');
    remove.forEach(el => el.remove());

    // Remove unnecessary attributes
    const allElements = element.querySelectorAll('*');
    allElements.forEach(el => {
      Array.from(el.attributes).forEach(attr => {
        if (!['href', 'src', 'alt'].includes(attr.name)) {
          el.removeAttribute(attr.name);
        }
      });
    });
  }

  // Extract color palette
  extractColorPalette() {
    const colors = new Set();
    const elements = document.querySelectorAll('*');

    elements.forEach(element => {
      const computed = window.getComputedStyle(element);

      ['color', 'backgroundColor', 'borderColor'].forEach(prop => {
        const color = computed[prop];
        if (color && color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') {
          colors.add(color);
        }
      });
    });

    return Array.from(colors);
  }

  // Generate content outline
  generateOutline() {
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const outline = [];

    headings.forEach(heading => {
      outline.push({
        level: parseInt(heading.tagName.charAt(1)),
        text: heading.textContent.trim(),
        element: heading,
        id: heading.id || this.generateId(heading)
      });
    });

    return outline;
  }

  generateId(element) {
    const id = 'dominator-heading-' + Math.random().toString(36).substr(2, 9);
    element.id = id;
    return id;
  }
}

window.ContentExtractor = ContentExtractor;
