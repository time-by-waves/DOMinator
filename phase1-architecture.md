> **Historical, June 2025.** Written before the project split into a Chrome branch and this Firefox branch. This branch is now frozen as a "before" example. See the [README](README.md) for what is here, and `main` for the live project.

# DOMinator Phase 1 - High-Level Architecture

## Overview
Phase 1 establishes the core foundation for DOM manipulation with element selection, basic style controls, and simple positioning/resizing capabilities. The architecture prioritizes modularity, performance, and extensibility for future phases.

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
│  └─────────────────────┘  │  └── utils.js       │              │
│                           └─────────────────────┘              │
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
  - Render control widgets (sliders, buttons)
  - Position UI elements intelligently
  - Handle UI interactions
  - Manage keyboard shortcuts
- **Key Features**:
  - Shadow DOM for style isolation
  - Responsive positioning logic
  - Accessible keyboard navigation
  - Minimal, non-intrusive design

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
1. User interacts with control (e.g., size slider)
2. UI Manager captures interaction
3. Command sent to Manipulator with parameters
4. Manipulator applies changes to selected element
5. Changes tracked for potential undo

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
│       └── utils.js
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
- **History/Undo**: Manipulator already tracks changes
- **Advanced controls**: UI Manager supports widget plugins
- **Persistence**: Storage module ready for complex data