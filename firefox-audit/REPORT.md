# Firefox Technical Capability Audit & Neovim Browser Feasibility Report

**Date:** September 14, 2026  
**Platform:** Omarchy 4.0.3 (Arch Linux, Kernel 7.2.3, Hyprland Wayland Compositor)  
**Target Application:** Mozilla Firefox 155.0.1 (`/usr/bin/firefox`, Release Channel)  
**Audit Artifacts Directory:** [`/home/test/Work/firefox-audit/`](file:///home/test/Work/firefox-audit/)

---

## Executive Summary

This report delivers the results of an empirical technical capability audit conducted to determine whether Mozilla Firefox can serve as the foundational engine for a heavily customized, keyboard-driven, Neovim-inspired browser integrated into a modern Linux/Hyprland desktop rice.

**Key Verdict:**  
**We do NOT need to fork or rebuild the Firefox source code.**  
A complete Neovim browser workflow—featuring modal navigation (`NORMAL`, `INSERT`, `VISUAL`, `HINT`, `COMMAND`), zero-chrome or minimalist floating chrome, tree/buffer sidebar management, link hint overlays, fuzzy finding across tabs and history, and bidirectional integration with Hyprland and Linux shell utilities—is **100% achievable** using a tri-layer architecture:
1. **`userChrome.css`**: Completely collapses the native horizontal tab bar, toolbars, and borders, or restyles them into a floating Neovim-style command palette.
2. **WebExtension (Standard Sandbox)**: Implements modal state machines, link hints (`f`), multi-key buffers (`gg`, `dd`, `yy`), buffer switching (`:b`), and page scrolling (`j`/`k`/`d`/`u`).
3. **Native Messaging Daemon (Python/stdio)**: Bridges the browser extension to the host operating system, Hyprland IPC (`hyprctl`), clipboard, D-Bus, and shell utilities.

---

## 1. Firefox Environment & Configuration

* **Version:** Mozilla Firefox 155.0.1 (x86_64).
* **Package Type:** Native Arch Linux package (`pacman`). Application files reside in `/usr/lib/firefox/`.
* **Display Server:** Native Wayland client (`WAYLAND_DISPLAY=wayland-1`, running on Hyprland). Verified using `hyprctl clients` and ImageMagick/Grim screen capture.
* **Profile System:** Isolated profiles can be spawned on demand via `firefox --profile <path>`. User preferences reside in `user.js` and `prefs.js`.
* **Customization Preferences:**
  * `toolkit.legacyUserProfileCustomizations.stylesheets = true`: Required and verified working to load `chrome/userChrome.css` and `chrome/userContent.css`.
  * `layout.css.backdrop-filter.enabled = true`: Enables glassmorphic blur effects on Wayland.
* **Extension Signing & Testing:** The standard release binary enforces signature checks for permanent `.xpi` installation, but `web-ext run --source-dir ... --keep-profile-changes` or temporary installation via `about:debugging` permits unrestricted testing of unpackaged extensions.

---

## 2. Firefox UI Architecture

Firefox's desktop interface is an XHTML document defined in `chrome/browser/content/browser/browser.xhtml` inside `/usr/lib/firefox/browser/omni.ja`.
* **Root Container:** `<html id="main-window" windowtype="navigator:browser">` containing 3,050 elements with explicit IDs.
* **Toolbox Container:** `<toolbox id="navigator-toolbox">` encapsulates:
  * `#TabsToolbar`: Contains `<tabbrowser-tabs>` and window control buttons.
  * `#nav-bar`: Contains the URL bar (`<html:moz-urlbar id="urlbar">`), navigation controls, and extension action buttons.
  * `#PersonalToolbar`: Bookmarks bar.
* **Content Container:** `<hbox id="browser">` encapsulates:
  * `#sidebar-box` and `<browser id="sidebar">`: The native collapsible sidebar panel.
  * `<tabpanels id="tabbrowser-tabpanels">`: The container holding `<browser>` web page content viewports.
* **Architectural Boundaries:**
  * **CSS (`userChrome.css`)**: Can restyle, collapse (`visibility: collapse`), hide (`display: none`), re-position (`position: absolute`/`fixed`), or animate any element in `browser.xhtml`.
  * **Extensions**: Cannot directly inject scripts into `browser.xhtml`. They communicate exclusively through WebExtension APIs (`tabs`, `windows`, `sidebarAction`, `commands`).
  * **Privileged Chrome (`userChrome.js` / Autoconfig)**: Can execute arbitrary JavaScript directly inside `browser.xhtml` via enterprise autoconfig (`firefox.cfg`), permitting runtime modification of DOM and event listeners.

---

## 3. Empirical `userChrome.css` & `userContent.css` Tests

Empirical tests were executed on a dedicated test profile with real window captures under Hyprland. All test stylesheets and resulting screenshots are stored in [`userChrome/`](file:///home/test/Work/firefox-audit/userChrome/) and [`screenshots/`](file:///home/test/Work/firefox-audit/screenshots/).

| Experiment | Status | Visual Artifact | Technical Finding |
| :--- | :---: | :--- | :--- |
| **Hide Tab Bar** | **POSSIBLE** | [`test-01-hide-tabbar.png`](file:///home/test/Work/firefox-audit/screenshots/test-01-hide-tabbar.png) | `#TabsToolbar { visibility: collapse !important; }` cleanly eliminates the tab bar without collapsing window control buttons or breaking tab state. |
| **Hide Navigation Bar** | **POSSIBLE** | [`test-02-hide-navbar.png`](file:///home/test/Work/firefox-audit/screenshots/test-02-hide-navbar.png) | `#nav-bar { visibility: collapse !important; }` removes the URL bar entirely. |
| **Zero-Chrome Frame** | **POSSIBLE** | [`test-03-hide-all-chrome.png`](file:///home/test/Work/firefox-audit/screenshots/test-03-hide-all-chrome.png) | `#navigator-toolbox { display: none !important; }` renders an edge-to-edge frameless web viewport matching a tiling window manager. |
| **Autohide Navbar** | **POSSIBLE** | [`test-04-autohide-navbar.png`](file:///home/test/Work/firefox-audit/screenshots/test-04-autohide-navbar.png) | Negative top margin on `#nav-bar` with CSS transitions reveals the navbar smoothly upon hovering `#navigator-toolbox` or focusing input. |
| **Floating Command URL Bar** | **POSSIBLE** | [`test-05-floating-commandline-urlbar.png`](file:///home/test/Work/firefox-audit/screenshots/test-05-floating-commandline-urlbar.png) | Restyled `#urlbar` with fixed 700px width, monospace fonts, custom border radius, and dark theme creates a Neovim/Doom-Emacs command palette appearance. |
| **Wayland Blur / Transparency** | **POSSIBLE** | [`test-06-transparent-rice.png`](file:///home/test/Work/firefox-audit/screenshots/test-06-transparent-rice.png) | Background transparency via `rgba(24, 24, 37, 0.75)` on `#main-window` blends with Hyprland background blur. |
| **`userContent.css` on Internal Pages** | **POSSIBLE WITH LIMITATIONS** | [`test-usercontent-aboutblank.png`](file:///home/test/Work/firefox-audit/screenshots/test-usercontent-aboutblank.png) | `@-moz-document url("about:blank")` works reliably. Privileged pages (`about:config`, `about:addons`) can be styled if `layout.css.moz-document.content.enabled = true`. |

---

## 4. WebExtension API Audit

Analysis of the 67 official API schema definitions extracted from `/usr/lib/firefox/omni.ja` ([`research/api_summary.json`](file:///home/test/Work/firefox-audit/research/api_summary.json)):

* **Tabs API (`tabs.json` - 35 methods, 10 events):**
  * `tabs.create`, `tabs.remove`, `tabs.update`, `tabs.duplicate`, `tabs.move`, `tabs.reload`.
  * `tabs.hide` & `tabs.show`: Fully supported when the `"tabHide"` permission is declared. Essential for hiding background or grouped tabs from native UI.
  * `tabs.group` & `tabs.ungroup`: Supported in Firefox 155 via the new `tabGroups` API.
* **Contextual Identities (`contextualIdentities.json` - Firefox Exclusive):**
  * Provides complete programmatic isolation of cookies, cache, and session data per tab (ideal for multi-account workflows).
* **Sidebar API (`sidebar_action.json`):**
  * Enables mounting custom HTML/JS interfaces into the browser sidebar. Used to build our Neovim buffer list prototype.
* **History & Bookmarks:**
  * `history.search` and `bookmarks.search` allow querying browser records for fuzzy finder integration.
* **Commands API (`commands.json`):**
  * Registers global browser-level shortcuts (`suggested_key`). Limited to 4 active shortcut combinations unless modified via `about:addons`.

---

## 5. Keyboard & Input System

### Interception Findings
1. **In-Page Interception (`window.addEventListener('keydown', fn, true)`):**
   * Using the event **capture phase** (`useCapture = true`), our prototype successfully intercepts keystrokes **before** host website scripts or SPAs handle them.
   * Calling `e.preventDefault()` and `e.stopPropagation()` prevents default website actions (e.g. Google Docs, YouTube hotkeys).
2. **Modal States:**
   * Proven working in [`extension/prototype/content.js`](file:///home/test/Work/firefox-audit/extension/prototype/content.js):
     * `NORMAL`: Modal movement (`j`, `k`, `d`, `u`, `gg`, `G`), buffer commands (`dd`, `gt`, `gT`), link hints (`f`), command bar (`:`).
     * `INSERT`: Native typing passed through. Auto-entered when focusing `<input>`, `<textarea>`, or `[contenteditable]`. Exited via `Escape` or `Ctrl+[`.
     * `HINT`: Captures alphanumeric keys to trigger labeled links.
     * `COMMAND`: Injects a floating `: ` prompt at the bottom of the screen.
3. **Multi-Key Buffers:**
   * Sequences such as `gg` (scroll to top), `dd` (close tab), `yy` (yank URL to clipboard) operate cleanly using a 250ms–1000ms sliding window timer.
4. **Hard Security Limits:**
   * Extensions **cannot** intercept keys when:
     * Focus is inside the native URL bar (`#urlbar`) or browser chrome.
     * The active tab is a privileged URL (`about:config`, `about:addons`, `about:preferences`, or `addons.mozilla.org`).
     * The user triggers reserved browser shortcuts (e.g., `Ctrl+W`, `Ctrl+N`, `Ctrl+T`, `Ctrl+Tab`, `Alt+F4`).
   * **Solution for Hard Limits:**
     1. Set a custom blank/start new tab page (`newtab.html`) to eliminate `about:newtab` dead zones.
     2. Route reserved keys through Hyprland keybindings (`bind = SUPER, W, ...` or `bind = SUPER, B, ...`) directly to the Native Messaging daemon or via `wtype`.

---

## 6. Page Interaction & Link Hinting (`f` Mode)

Empirical testing confirmed that link hints can be generated and rendered with negligible latency:
* **Algorithm:** Query all visible interactive nodes (`a`, `button`, `input`, `select`, `[role="button"]`), compute bounding boxes via `getBoundingClientRect()`, and assign bijective two-letter labels (`aa`, `as`, `df`).
* **Performance Benchmark ([`experiments/link-hints/hint_benchmark.py`](file:///home/test/Work/firefox-audit/experiments/link-hints/hint_benchmark.py)):**
  * 500 DOM elements: **3.7 ms**
  * 2,000 DOM elements: **5.9 ms**
  * 10,000 DOM elements: **11.0 ms**
  * 50,000 DOM elements (massive SPA): **54.8 ms**
* **Verification:** Captured in [`test-extension-hints-active.png`](file:///home/test/Work/firefox-audit/screenshots/test-extension-hints-active.png).

---

## 7. Tab & Buffer Management

Our prototype implements a full tab management system:
* Horizontal tabs can be completely hidden using `userChrome.css`.
* An extension sidebar ([`sidebar.html`](file:///home/test/Work/firefox-audit/extension/prototype/sidebar.html)) renders an interactive Neovim buffer list reflecting live tab lifecycle events (`onCreated`, `onRemoved`, `onActivated`).
* Tabs can be programmatically created, activated, duplicated, or removed using `:tabnew <url>`, `:b <idx>`, and `:q`.
* The `tabHide` API allows extensions to hide background tabs from the browser session without discarding them from memory.

---

## 8. Native Messaging & Linux / Hyprland Integration

We constructed and verified a complete Native Messaging bridge between Firefox and Hyprland ([`experiments/native-messaging/bridge.py`](file:///home/test/Work/firefox-audit/experiments/native-messaging/bridge.py)):
* **Protocol:** Standard 4-byte length-prefixed JSON over `stdin`/`stdout`.
* **Manifest Location:** `~/.mozilla/native-messaging-hosts/neovim_bridge.json`.
* **Empirical Capabilities Verified:**
  * Querying active Hyprland workspaces and window layouts (`hyprctl workspaces -j`).
  * Dispatching Hyprland window actions (`hyprctl dispatch`).
  * Interacting with Linux system statistics, clipboard, and notifications (`notify-send`).
  * Spawning external CLI utilities (e.g. launching Neovim in a terminal to edit a webpage textarea).

---

## 9. Existing Projects Analysis & Technical Lessons

1. **Tridactyl:**
   * Proves that a dual architecture (WebExtension + Native Messenger) is the most robust approach to bringing Vim workflows to Firefox.
   * Technique: Uses custom HTML pages to bypass `about:*` dead zones.
2. **Sidebery / Tree Style Tab:**
   * Proves that `userChrome.css` (`#TabsToolbar { visibility: collapse !important; }`) is the standard, production-grade technique for replacing Firefox's top tab strip with a custom vertical tab system.
3. **Vimium C / Surfingkeys:**
   * Proves that isolating injected UI inside a closed Shadow DOM (`attachShadow({mode: 'closed'})`) prevents page styles from corrupting link hints and status lines.
4. **Zen Browser / Floorp:**
   * Proves that modern Firefox can be completely redesigned visually without touching Gecko C++ engine internals, relying primarily on XHTML/CSS chrome modifications.

---

## 10. Hard Security Limits & Boundaries

Firefox enforces rigid security boundaries that must be accounted for in our architecture:
1. **Restricted Pages:** WebExtensions cannot execute content scripts on `about:config`, `about:addons`, `about:debugging`, or `addons.mozilla.org`.
2. **Chrome Isolation:** Extensions running inside web pages cannot touch `browser.xhtml` elements directly.
3. **Reserved Shortcuts:** Browser engine shortcuts (`Ctrl+W`, `Ctrl+N`, `Ctrl+T`) consume input before WebExtension event listeners receive the event.
4. **`file://` Protocol:** Extensions require explicit user approval in `about:addons` to execute on local `file://` URLs.

---

## 11. Recommended Architecture for Neovim Browser

Based on this empirical audit, the recommended architecture consists of three integrated layers:

```text
┌─────────────────────────────────────────────────────────────┐
│                       HYPRLAND / OS                         │
│  - Global hotkeys (Super+b, Super+p)                        │
│  - Window rules (no border, blur, opacity)                  │
└──────────────┬──────────────────────────────▲───────────────┘
               │                              │
               ▼                              │
┌──────────────────────────────┐              │
│       FIREFOX CHROME         │              │
│  - userChrome.css:           │              │
│    * #TabsToolbar collapsed  │              │
│    * Minimal/floating navbar │              │
│  - Native Gecko Engine       │              │
└──────────────┬───────────────┘              │
               │                              │
               ▼                              │
┌──────────────────────────────┐              │
│    NEOVIM WEBEXTENSION       │              │
│  - Modal Engine (N, I, V, C) │              │
│  - Link Hints (f)            │              │
│  - Buffer Sidebar (SidebarUI)│              │
│  - Command Palette (: )      │              │
└──────────────┬───────────────┘              │
               │ stdio JSON                   │
               ▼                              │
┌─────────────────────────────────────────────┴───────────────┐
│              NATIVE MESSAGING DAEMON (Python)               │
│  - Dispatches hyprctl commands                              │
│  - Spawns terminal / Neovim for textareas                   │
│  - Accesses filesystem, fuzzy finders (fzf/ripgrep)         │
└─────────────────────────────────────────────────────────────┘
```

---

## 12. Neovim Browser Feasibility Map

### 1. We Can Definitely Implement (Clean & Native)
* Complete removal or autohiding of the horizontal tab bar and toolbars via `userChrome.css`.
* Modal navigation engine (`NORMAL`, `INSERT`, `VISUAL`, `HINT`, `COMMAND`) in content scripts.
* Fast link hint navigation (`f` mode) on arbitrary web pages (<12ms execution).
* Smooth keyboard scrolling (`j`, `k`, `d`, `u`, `gg`, `G`).
* Custom buffer/tab manager in the sidebar or an injected overlay.
* Tab hiding (`browser.tabs.hide`) with `tabHide` permission.
* Multi-account container integration (`browser.contextualIdentities`).
* History and bookmark fuzzy finding via WebExtension APIs.
* Two-way IPC between the browser and Hyprland / Linux shell via Native Messaging.

### 2. We Can Implement With Limitations (Compromises Needed)
* **Custom Command Line (`:`):** Injected page overlays cannot display on privileged `about:*` pages. Solution: host a dedicated command dashboard on a custom newtab page.
* **Replacing Address Bar Dropdown:** WebExtensions cannot replace the native URL bar dropdown; however, `userChrome.css` can restyle it, or an injected command palette can replace it entirely.
* **Global Keystroke Interception:** WebExtensions cannot capture keys when URL bar is focused. Solution: Hyprland compositor shortcuts forward commands to the native messenger.

### 3. Requires Privileged Integration (`autoconfig.js` / `userChrome.js`)
* Intercepting keystrokes directly within the browser chrome window before Firefox internal command dispatchers run.
* Injecting custom JavaScript directly into `browser.xhtml`.

### 4. Requires Native Helper
* Interacting with Hyprland IPC (`hyprctl`), reading system stats, spawning external Neovim editors for textarea input, and writing to local files outside the browser sandbox.

### 5. Requires Modifying / Rebuilding Firefox
* **None.** There is no functional requirement in the Neovim browser specification that warrants maintaining a custom fork or building Firefox from C++ source.

### 6. Fundamentally Impossible
* Executing WebExtension content scripts on `about:config` or `addons.mozilla.org` without modifying the Gecko engine or using `userChrome.js`.
* Overriding OS-level window manager signals from within an unprivileged web page.

---

## 13. Audit Verification Directory Structure

All testbeds, stylesheets, research schemas, and visual screenshots have been preserved in the workspace:

```text
firefox-audit/
├── REPORT.md                         <- This comprehensive report
├── CAPABILITY_MATRIX.md              <- Full capability matrix table
├── userChrome/
│   ├── test-01-hide-tabbar.css       <- Tabbar collapse stylesheet
│   ├── test-02-hide-navbar.css       <- Navbar collapse stylesheet
│   ├── test-03-hide-all-chrome.css   <- Zero-chrome stylesheet
│   ├── test-04-autohide-navbar.css   <- Autohiding navbar stylesheet
│   ├── test-05-floating-commandline-urlbar.css <- Centered command palette stylesheet
│   └── test-06-transparent-rice.css  <- Wayland blur/transparency stylesheet
├── userContent/
│   └── test-usercontent.css          <- userContent styling test
├── extension/
│   ├── prototype/                    <- Working extension testbed
│   │   ├── manifest.json
│   │   ├── background.js
│   │   ├── content.js
│   │   ├── styles.css
│   │   ├── sidebar.html
│   │   ├── sidebar.js
│   │   └── icon.png
│   └── firefox_neovim_capability_audit_prototype-1.0.0.zip
├── experiments/
│   ├── keyboard/                     <- Key capture testbed & test page
│   ├── browser-ui/                   <- userChrome & userContent automated test runners
│   ├── link-hints/                   <- DOM hint scanning benchmarks
│   ├── tabs/                         <- Tab management benchmarks
│   └── native-messaging/             <- Tested Python Native Messaging bridge
├── research/
│   ├── browser.xhtml                 <- Extracted Firefox UI architecture DOM
│   ├── firefox_keys.json             <- All 84 hardcoded Firefox shortcut keys
│   ├── firefox_default_prefs.json    <- 2,785 parsed default preferences
│   └── api_summary.json              <- Parsed schemas of 67 WebExtension APIs
└── screenshots/                      <- 11 empirical screenshots captured on Wayland
```

