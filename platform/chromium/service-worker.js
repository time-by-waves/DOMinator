/**
 * Chromium background entry point.
 *
 * Chromium runs the MV3 background as a service worker, which can only load
 * one file. This file loads the polyfill (so `browser.*` exists) and then the
 * shared background script. It is the only background code that differs
 * between the two browsers.
 *
 * Paths are relative to this file, which the build copies to background/.
 */
importScripts('../vendor/browser-polyfill.js', 'background.js');
