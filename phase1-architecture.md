> **Historical, August 2025.** This file was written for this branch when it was active, and it describes more than the code does (for example Firefox support, a polyfill and modules that do not exist). The branch is now frozen as a "before" example. See the [README](README.md) for what is actually here, and `main` for the live project.

# DOMinator - Advanced DOM Manipulation Extension

## Overview

DOMinator is a powerful browser extension that provides comprehensive DOM manipulation capabilities. It allows users to modify any webpage in real-time through an intuitive interface, offering everything from basic style adjustments to complete page deconstruction.

## Current Status

### ✅ Completed Components

1. **Core Architecture**
   - Modular content script system
   - Background service worker
   - Message passing infrastructure
   - Extension manifest (Manifest V3)

2. **Basic Modules**
   - `utils.js` - Helper functions, throttling, DOM utilities
   - `storage.js` - Browser storage API wrapper
   - `selector.js` - Element selection with hover/click detection
   - `manipulator.js` - Basic DOM transformations
   - `class-stripper.js` - CSS class removal functionality
   - `domination-mode.js` - Page structure destruction
   - `ui-manager.js` - Floating toolbar with tabbed interface

3. **Advanced Modules**
   - `advanced-transform.js` - 3D transformations and animations
   - `style-inspector.js` - Deep CSS analysis
   - `element-cloner.js` - Element duplication with patterns

4. **UI Features**
   - Multi-tab toolbar interface
   - Basic transform controls (scale, position, size)
   - 3D rotation controls
   - Style modification panels
   - Clone creation interface
   - Destruction/restoration controls

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser Extension                         │
├─────────────────────────────────────────────────────────────────┤
│  Background Script (background.js)                              │
│  - Extension lifecycle management                               │
│  - Message routing between components                           │
│  - Storage API interface                                        │
│  - Command handling                                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ├──── Messages/Commands
                              │
┌─────────────────────────────────────────────────────────────────┐
│  Content Scripts (content/)                                     │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌─────────────────────┐              │
│  │  main.js            │  │  modules/           │              │
│  │  - Initialization   │  │  ├── selector.js    │              │
│  │  - Module loader    │  │  ├── manipulator.js │              │
│  │  - Event delegation │  │  ├── ui-manager.js  │              │
│  │                     │  │  ├── storage.js     │              │
│  │                     │  │  ├── class-stripper.js│             │
│  │                     │  │  └── utils.js       │              │
│  └─────────────────────┘  └─────────────────────┘              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ├──── DOM Manipulation
                              │
┌─────────────────────────────────────────────────────────────────┐
│  User Interface Layer                                           │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────┐  ┌─────────────────────┐              │
│  │  Popup UI           │  │  Injected UI        │              │
│  │  (popup.html/js)    │  │  - Floating toolbar │              │
│  │  - Toggle extension │  │  - Selection border │              │
│  │  - Basic settings   │  │  - Control handles  │              │
│  └─────────────────────┘  └─────────────────────┘              │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Background Script (`background.js`)

**Purpose**: Central coordinator for the extension

- **Responsibilities**:
  - Initialize extension on browser startup
  - Handle browser action clicks
  - Route messages between content scripts and popup
  - Manage extension-wide settings via storage API
  - Register keyboard shortcut commands
- **Key APIs**: `browser.runtime`, `browser.storage`, `browser.commands`

### 2. Content Scripts

#### 2.1 Main Controller (`content/main.js`)

**Purpose**: Entry point and orchestrator for content script functionality

- **Responsibilities**:
  - Initialize modules when extension is activated
  - Coordinate communication between modules
  - Handle cleanup when extension is deactivated
  - Manage global state and event listeners
- **Key Features**:
  - Lazy loading of modules for performance
  - Event delegation for efficiency
  - Proper cleanup to prevent memory leaks

#### 2.2 Element Selector Module (`content/modules/selector.js`)

**Purpose**: Handle element selection and visual feedback

- **Responsibilities**:
  - Track mouse movement for hover detection
  - Apply colored borders to hovered elements
  - Handle element selection on click
  - Build and display DOM hierarchy breadcrumbs
  - Manage selection state
- **Key Features**:
  - Throttled mousemove handler for performance
  - Z-index management for selection borders
  - Parent/child navigation system
  - Selection event emission for other modules

#### 2.3 Element Manipulator Module (`content/modules/manipulator.js`)

**Purpose**: Execute DOM modifications on selected elements

- **Responsibilities**:
  - Toggle CSS styles on/off
  - Apply size modifications (width/height)
  - Handle element repositioning
  - Manage inline style application
  - Track modification history for undo
- **Key Features**:
  - Non-destructive style modifications
  - Preservation of original styles
  - Intelligent positioning (absolute/relative)
  - Batch DOM updates for performance

#### 2.4 UI Manager Module (`content/modules/ui-manager.js`)

**Purpose**: Create and manage injected UI elements

- **Responsibilities**:
  - Create floating toolbar near selected elements
  - Render control widgets (sliders, buttons, toggles)
  - Position UI elements intelligently
  - Handle UI interactions
  - Manage keyboard shortcuts
  - Implement drag-and-drop for element repositioning
- **Key Features**:
  - Shadow DOM for style isolation
  - Responsive positioning logic
  - Accessible keyboard navigation
  - Minimal, non-intrusive design
  - Drag handle for element movement
  - Transform controls (scale, rotate)

#### 2.5 Storage Module (`content/modules/storage.js`)

**Purpose**: Interface with browser storage API

- **Responsibilities**:
  - Save user preferences
  - Store element modifications temporarily
  - Manage settings sync
  - Handle storage quota limits
- **Key Features**:
  - Async storage operations
  - Graceful fallbacks
  - Data compression for complex modifications

#### 2.6 Utilities Module (`content/modules/utils.js`)

**Purpose**: Shared helper functions

- **Includes**:
  - DOM traversal helpers
  - CSS computation utilities
  - Element position calculations
  - Throttle/debounce functions
  - Unique ID generation
  - Color generation for borders

#### 2.7 Class Stripper Module (`content/modules/class-stripper.js`)

**Purpose**: Remove all CSS classes and override styles

- **Responsibilities**:
  - Strip all classes from selected elements or entire page
  - Apply !important inline styles to override existing CSS
  - Preserve original classes for restoration
  - Provide nuclear option to void all styles
- **Key Features**:
  - Selective stripping (element vs page-wide)
  - Undo/restore functionality
  - Override cascade with !important
  - Performance-optimized batch operations

#### 2.8 Domination Mode Module (`content/modules/domination-mode.js`)

**Purpose**: Aggressive DOM manipulation for deconstructing pages

- **Responsibilities**:
  - Remove all div elements to collapse layout
  - Strip wrapper elements while preserving content
  - Combine with class stripper for maximum effect
  - Provide visual feedback during destruction
- **Key Features**:
  - Progressive destruction levels
  - Content preservation options
  - Real-time preview mode
  - Emergency restore function

#### 2.9 Advanced Transform Module (`content/modules/advanced-transform.js`)

**Purpose**: Complex transformation and animation capabilities

- **Responsibilities**:
  - 3D transformations (rotateX, rotateY, perspective)
  - Animation creation and timeline management
  - Keyframe-based animations
  - Transform origin manipulation
  - Matrix transformations
- **Key Features**:
  - Real-time 3D rotation controls
  - Animation preview and export
  - Easing function library
  - Transform chaining

#### 2.10 Style Inspector Module (`content/modules/style-inspector.js`)

**Purpose**: Deep CSS inspection and manipulation

- **Responsibilities**:
  - Show all computed styles
  - CSS rule source tracking
  - Style inheritance visualization
  - Pseudo-element manipulation
  - CSS variable editing
- **Key Features**:
  - Live CSS editing
  - Style diff comparison
  - Export styles as CSS
  - Copy CSS declarations

#### 2.11 Layout Analyzer Module (`content/modules/layout-analyzer.js`)

**Purpose**: Analyze and visualize page layout

- **Responsibilities**:
  - Box model visualization
  - Flexbox/Grid debugging
  - Z-index layer visualization
  - Overflow detection
  - Layout performance metrics
- **Key Features**:
  - Interactive box model overlay
  - Grid/flex container highlighting
  - Stacking context visualization
  - Layout shift detection

#### 2.12 Element Cloner Module (`content/modules/element-cloner.js`)

**Purpose**: Duplicate and multiply elements

- **Responsibilities**:
  - Deep clone elements with styles
  - Array-based multiplication
  - Pattern-based distribution
  - Clone modification templates
- **Key Features**:
  - Grid/circular/custom arrangements
  - Incremental property changes
  - Batch clone operations
  - Clone grouping

#### 2.13 Code Generator Module (`content/modules/code-generator.js`)

**Purpose**: Generate code from modifications

- **Responsibilities**:
  - Export modifications as CSS
  - Generate JavaScript snippets
  - Create bookmarklets
  - Export as Chrome extension
- **Key Features**:
  - Multiple output formats
  - Minification options
  - Framework-specific code
  - Copy to clipboard

#### 2.14 Preset Manager Module (`content/modules/preset-manager.js`)

**Purpose**: Save and apply transformation presets

- **Responsibilities**:
  - Save current modifications as preset
  - Apply presets to elements
  - Share presets via URL
  - Import/export preset packs
- **Key Features**:
  - Categorized preset library
  - Preview before apply
  - Preset chaining
  - Cloud sync support

#### 2.15 Accessibility Enhancer Module (`content/modules/accessibility-enhancer.js`)

**Purpose**: Improve page accessibility

- **Responsibilities**:
  - Add ARIA attributes
  - Enhance contrast ratios
  - Add keyboard navigation
  - Screen reader optimization
- **Key Features**:
  - Automatic ARIA labeling
  - Focus indicator enhancement
  - Color blind mode simulation
  - Accessibility score reporting

#### 2.16 Performance Monitor Module (`content/modules/performance-monitor.js`)

**Purpose**: Monitor impact of modifications

- **Responsibilities**:
  - Track reflow/repaint counts
  - Measure render performance
  - Memory usage monitoring
  - FPS counter
- **Key Features**:
  - Real-time performance graphs
  - Performance impact warnings
  - Optimization suggestions
  - Before/after comparisons

#### 2.17 History Manager Module (`content/modules/history-manager.js`)

**Purpose**: Advanced undo/redo with branching

- **Responsibilities**:
  - Track all modifications
  - Branch history timeline
  - Visual history browser
  - Selective undo/redo
- **Key Features**:
  - Time-travel debugging
  - History snapshots
  - Action grouping
  - History search

#### 2.18 Collaboration Module (`content/modules/collaboration.js`)

**Purpose**: Share and collaborate on modifications

- **Responsibilities**:
  - Generate shareable links
  - Real-time collaboration
  - Comment on modifications
  - Version control
- **Key Features**:
  - Live cursor tracking
  - Change attribution
  - Conflict resolution
  - Export as documentation

### 3. Popup Interface (`popup/`)

**Purpose**: Extension control panel

- **Components**:
  - On/off toggle
  - Basic settings (border colors, etc.)
  - Quick help/shortcuts reference
- **Features**:
  - Minimal, clean interface
  - Real-time state sync with content scripts
  - Keyboard shortcut configuration

## Data Flow

### Selection Flow

1. User hovers over element → `selector.js` detects mousemove
2. Selector applies colored border to hovered element
3. User clicks → element becomes selected
4. Selection event emitted → UI Manager shows toolbar
5. Breadcrumb trail updated with element hierarchy

### Manipulation Flow

1. User interacts with control (e.g., size slider, drag handle)
2. UI Manager captures interaction
3. Command sent to Manipulator with parameters
4. Manipulator applies changes to selected element
5. Changes tracked for potential undo
6. For drag operations: real-time position updates with transform

### State Management

- **Selection State**: Current element, hierarchy path, selection box
- **Modification State**: Applied changes, original values
- **UI State**: Toolbar position, active controls
- **Preference State**: User settings, shortcuts

## Technical Considerations

### Performance Optimizations

- Throttled event handlers (mousemove, scroll, resize)
- Delegated event listeners where possible
- Lazy module loading
- Minimal DOM queries (cache references)
- RequestAnimationFrame for visual updates
- Batch DOM modifications

### Security & Isolation

- Content scripts run in isolated context
- No eval() or innerHTML usage
- Input sanitization for any user data
- Proper CSP compliance
- Shadow DOM for UI isolation

### Cross-Site Compatibility

- Feature detection before using APIs
- Graceful handling of iframes
- Special handling for SPA navigation
- Respect site CSP policies
- Clean removal of all modifications

### Development Principles

- **Modularity**: Each module has single responsibility
- **Extensibility**: Easy to add new features in later phases
- **Performance**: Optimized for smooth 60fps interactions
- **Accessibility**: Keyboard navigation support
- **Reliability**: Comprehensive error handling

## File Structure

```
DOMinator/
├── manifest.json
├── background/
│   └── background.js
├── content/
│   ├── main.js
│   └── modules/
│       ├── selector.js
│       ├── manipulator.js
│       ├── ui-manager.js
│       ├── storage.js
│       ├── class-stripper.js
│       ├── utils.js
│       ├── advanced-transform.js
│       ├── style-inspector.js
│       ├── layout-analyzer.js
│       ├── element-cloner.js
│       ├── code-generator.js
│       ├── preset-manager.js
│       ├── accessibility-enhancer.js
│       ├── performance-monitor.js
│       ├── history-manager.js
│       └── collaboration.js
├── popup/
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── styles/
│   └── injected.css
└── icons/
    ├── icon-16.png
    ├── icon-32.png
    ├── icon-48.png
    └── icon-128.png
```

## Phase 1 Deliverables Mapping

- **Basic framework**: Modular architecture with clear separation
- **Simple controls**: Size/position sliders, CSS toggle
- **Initial UI**: Floating toolbar, selection borders
- **Core documentation**: Inline code comments + architecture doc

## Future Extensibility

The architecture is designed to easily accommodate Phase 2+ features:

- **Event system**: New module can hook into selector events
- **History/Undo**: Manipulator already tacks changes
- **Advanced controls**: UI Manager supports widget plugins
- **Persistence**: Storage module ready for complex data
