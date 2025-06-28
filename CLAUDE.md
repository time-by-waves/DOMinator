# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DOMinator is a Firefox browser extension (Manifest V3) that provides visual DOM manipulation capabilities for non-technical users. The extension allows users to modify webpage elements through an intuitive visual interface without writing code.

## Architecture

The extension follows a modular architecture with clear separation of concerns:

- **Background Script** (`background/background.js`): Manages extension lifecycle, message routing, and command handling
- **Content Scripts** (`content/`): Core functionality injected into web pages
  - `main.js`: Orchestrator that initializes and coordinates modules
  - `modules/selector.js`: Element selection with visual feedback (colored borders)
  - `modules/manipulator.js`: DOM modification operations
  - `modules/ui-manager.js`: Floating toolbar and control widgets
  - `modules/storage.js`: Browser storage interface
  - `modules/utils.js`: Shared utilities
- **Popup** (`popup/`): Extension control panel with on/off toggle
- **Styles** (`styles/injected.css`): CSS injected into web pages

## Development Commands

This is a pure browser extension without Node.js tooling:

- **Load Extension**: Open Firefox → `about:debugging` → "This Firefox" → "Load Temporary Add-on" → Select manifest.json
- **Reload Extension**: Click "Reload" button in about:debugging after making changes
- **View Console**: Click "Inspect" button in about:debugging to see background script logs
- **Content Script Debugging**: Use browser DevTools console on the target webpage

## Key Technical Details

- **Manifest Version**: 3 (latest Firefox extension format)
- **Minimum Firefox Version**: 109.0
- **Permissions**: storage, activeTab, scripting, <all_urls>
- **Keyboard Shortcuts**:
  - `Ctrl+Shift+D` (Cmd+Shift+D on Mac): Toggle extension
  - `Ctrl+Up/Down`: Navigate parent/child elements
  - `Ctrl+Shift+C`: Toggle CSS for selected element

## Code Guidelines

1. **Module Pattern**: Each module in `content/modules/` exports a single object with init() and cleanup() methods
2. **Event Handling**: Use throttled handlers for performance (mousemove, scroll)
3. **DOM Modifications**: Batch updates and use RequestAnimationFrame for visual changes
4. **Error Handling**: Wrap all module operations in try-catch blocks
5. **State Management**: Selection state managed by selector.js, modifications tracked by manipulator.js
6. **Performance**: Lazy load modules, cache DOM references, use event delegation

## Current Phase

The project is at the end of Phase 1, which includes:
- Basic element selection system
- Simple manipulation controls (size, position, CSS toggle)
- Floating toolbar UI
- Keyboard navigation
- Modular architecture foundation

Future phases (2-4) will add enhanced controls, event management, smart assistance, and persistence features.