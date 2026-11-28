> **Historical, August 2025.** This file was written for this branch when it was active, and it describes more than the code does (for example Firefox support, a polyfill and modules that do not exist). The branch is now frozen as a "before" example. See the [README](../README.md) for what is actually here, and `main` for the live project.

# DOMinator - Advanced DOM Manipulation Extension

DOMinator is a powerful browser extension that provides comprehensive DOM manipulation capabilities. It allows users to modify any webpage in real-time through an intuitive interface, offering everything from basic style adjustments to complete page deconstruction.

## Current Status - Phase 1 Complete ✅

### ✅ Completed Features

**Core Architecture**

- ✅ Modular content script system with proper initialization
- ✅ Background service worker with message routing
- ✅ Extension manifest (Manifest V3) properly configured
- ✅ Browser API compatibility (Chrome/Firefox)

**Element Selection System**

- ✅ Hover detection with colored borders
- ✅ Click-to-select functionality
- ✅ Visual feedback with selection borders
- ✅ DOM hierarchy breadcrumb navigation
- ✅ Parent/child element navigation with keyboard

**Basic DOM Manipulation**

- ✅ Element positioning (drag & drop, manual coordinates)
- ✅ Size modification (width/height controls)
- ✅ Transform operations (scale, rotation)
- ✅ Style toggling (visibility, opacity, borders)
- ✅ Non-destructive modifications with restoration

**Advanced Features**

- ✅ Class Stripper - Remove all CSS classes from elements/page
- ✅ Domination Mode - Progressive page structure destruction
- ✅ Style reset with !important overrides
- ✅ Complete page restoration functionality

**User Interface**

- ✅ Floating toolbar with tabbed interface
- ✅ Shadow DOM isolation for UI elements
- ✅ Responsive positioning and drag-able toolbar
- ✅ Control panels for all manipulation features
- ✅ Extension popup with toggle controls

**Technical Implementation**

- ✅ Proper event handling and throttling
- ✅ Memory management and cleanup
- ✅ Browser storage integration
- ✅ Error handling and fallbacks
- ✅ Performance optimizations

## Installation & Usage

### For Developers

1. Clone this repository
2. Open Chrome/Edge and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the DOMinator directory
5. The extension icon will appear in your toolbar

### Basic Usage

1. Click the DOMinator icon in your browser toolbar
2. Click "Enable" in the popup, or use keyboard shortcut `Ctrl+Shift+D`
3. Hover over elements to see selection borders
4. Click an element to select it and show the control toolbar
5. Use the toolbar controls to manipulate the selected element

### Key Features

**Element Selection**

- Hover to preview selection with dashed border
- Click to select element (solid border appears)
- Use arrow keys to navigate parent/child elements
- Press Esc to deselect

**Basic Controls**

- **Scale**: Adjust element size proportionally
- **Position**: Move elements with precise X/Y coordinates
- **Drag Mode**: Enable/disable drag-and-drop repositioning
- **Size**: Set specific width/height in pixels

**Style Controls**

- **Hide/Show**: Toggle element visibility
- **Opacity**: Set 50% transparency
- **Border**: Add red debug border

**Destruction Tools** ⚠️

- **Strip Element**: Remove all CSS classes from selected element
- **Strip Tree**: Remove classes from element and all children
- **Strip Page**: Remove ALL classes from entire page
- **DOMINATION**: Complete page structure destruction
- **Restore**: Undo modifications to selected element
- **Restore All**: Undo all modifications

## Architecture

The extension uses a modular architecture with the following components:

```
DOMinator/
├── manifest.json              - Extension configuration
├── background/background.js   - Service worker & message routing
├── content/main.js           - Main content script coordinator
├── content/modules/          - Modular functionality
│   ├── selector.js          - Element selection & borders
│   ├── manipulator.js       - DOM transformations
│   ├── ui-manager.js        - Floating toolbar interface
│   ├── class-stripper.js    - CSS class removal
│   ├── domination-mode.js   - Page destruction
│   ├── storage.js           - Browser storage wrapper
│   └── utils.js             - Shared utilities
├── popup/                   - Extension popup interface
└── styles/injected.css      - Minimal page styles
```

## Development Phases

### Phase 1: Core Selection & Basic Manipulation ✅ COMPLETE

- Element selection system with colored borders
- Basic style toggling and manipulation
- Simple resizing and repositioning
- Initial user interface with minimal controls

### Phase 2: Enhanced Controls & UX (Planned)

- Expanded visual controls for element modification
- "Focus Mode" implementation
- Element duplication with z-index management
- Action history with undo/redo functionality
- Onboarding tutorial for new users

### Phase 3: Advanced Features (Planned)

- Event listener management and visualization
- Smart selection assistance
- Website-specific configuration presets
- Performance monitoring and optimization

### Phase 4: Power User Tools (Planned)

- Developer mode with advanced options
- Code viewing/editing for event listeners
- Export/import of user profiles and settings
- Persistent modifications for favorite websites

## Contributing

The codebase is designed for easy extension and contribution:

1. **Modular Architecture**: Each feature is in its own module
2. **Event System**: Modules communicate via events
3. **Clean APIs**: Well-defined interfaces between components
4. **Documentation**: Inline comments and architecture documentation

## License

MIT License - see LICENSE file for details.

## Technical Notes

- Uses Manifest V3 for modern browser compatibility
- Chrome/Firefox compatible with browser API polyfills
- Shadow DOM isolation prevents style conflicts
- Non-destructive modifications with full restoration
- Performance optimized with throttled event handlers
- Comprehensive error handling and fallbacks
