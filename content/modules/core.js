/**
 * DOMinator Core Module
 * Combines utilities and storage functions into a single namespace
 */
window.DOMCore = (() => {
  // Ensure utils and storage are loaded
  const utils = window.DOMUtils || {};
  const storage = window.DOMStorage || {};
  return {
    ...utils,
    ...storage
  };
})();
