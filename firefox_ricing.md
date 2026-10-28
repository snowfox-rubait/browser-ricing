
# Firefox Neovim Environment

## Technical Architecture & Product Specification

**Project status:** Design specification
**Target environment:** Firefox on Linux / Hyprland
**Primary design reference:** LazyVim / Neovim interaction model
**UI philosophy:** Minimal, keyboard-first, transient UI
**Implementation philosophy:** WebExtension + userChrome/userContent + native Linux bridge; avoid Firefox source modification unless empirical testing proves a requirement impossible otherwise.

---

# 1. Executive Summary

Build a customized Firefox environment that behaves psychologically and operationally like a **Neovim/LazyVim workspace**, rather than merely adding Vim-style keyboard shortcuts to Firefox.

The browser should feel like:

> **Neovim is the interface. Firefox is the rendering/runtime environment.**

The user should be able to perform the majority of browser operations without reaching for the mouse, while still retaining normal browser functionality whenever desired.

The system must prioritize:

1. Keyboard-first interaction.
2. Minimal persistent UI.
3. Modal interaction.
4. Fast transient interfaces.
5. Fuzzy-finder/picker workflows.
6. LazyVim-compatible keybinding philosophy.
7. Predictable command semantics.
8. Browser tabs treated conceptually like buffers.
9. Browser windows/workspaces treated as higher-level containers.
10. Linux/Hyprland integration where useful.
11. Real functionality rather than decorative "cyber-security" UI.
12. Portability: configuration should ideally be transferable as a collection of extension/configuration files rather than requiring a custom Firefox fork.

The system should **not** attempt to turn every Firefox interaction into a Vim imitation.

Instead, preserve the underlying Neovim mental model and adapt its concepts to browser-native objects.

---

# 2. Design Philosophy

## 2.1 The browser is a workspace

Do not conceptualize the application as:

```text
Firefox
 ├── toolbar
 ├── tabs
 ├── webpage
 └── bookmarks
```

Conceptualize it as:

```text
Firefox Workspace
│
├── Buffers
│   └── Tabs
│
├── Windows
│   └── Firefox windows
│
├── Pages
│   ├── links
│   ├── forms
│   ├── text
│   ├── media
│   └── interactive elements
│
├── Resources
│   ├── history
│   ├── bookmarks
│   ├── downloads
│   └── sessions
│
└── Commands
    ├── navigation
    ├── search
    ├── tabs
    ├── windows
    ├── page interaction
    └── system integration
```

The keyboard is the primary interface to these objects.

---

# 3. Relationship to LazyVim

The user's current Neovim environment relies primarily on LazyVim's established defaults rather than a large custom keymap layer.

Therefore:

**Do not invent an entirely new keyboard language.**

Where a LazyVim convention has a sensible browser equivalent, preserve the convention.

The goal is for the user's existing Neovim muscle memory to transfer naturally.

For example:

```text
Neovim                     Firefox

buffer                  → browser tab
window                  → browser window / future split
Telescope/Snacks picker → browser picker
which-key                → browser key-discovery overlay
search                   → page/web/history search
marks                    → page/browser locations
registers                → browser data/text/URLs
commands                 → browser command language
leader                    → browser command namespace
```

The mapping does not have to be literal.

The **mental model** should be literal.

---

# 4. Core UX Principle: Minimal by Default

The browser must remain visually quiet.

The default state should contain approximately:

```text
┌───────────────────────────────────────────────┐
│                                               │
│                                               │
│                                               │
│                 WEB PAGE                      │
│                                               │
│                                               │
│                                               │
│                                               │
└───────────────────────────────────────────────┘
```

Do not permanently display:

* large tab bars
* large address bars
* permanent sidebars
* permanent command palettes
* excessive status information
* permanent keyboard hints
* CPU/RAM/network dashboards
* decorative cyber-security graphics
* unnecessary borders
* unnecessary animations

The user specifically wants to avoid UI being crammed onto a small screen.

### Principle

> **If information is not needed right now, it should not occupy screen space.**

Keyboard commands should summon temporary interfaces.

For example:

```text
Normal state
     │
     │ <leader>fb
     ▼
┌─────────────────────────────┐
│ Find Buffer                 │
│                             │
│ > github                    │
│                             │
│  GitHub                     │
│  GitHub Issues              │
│  GitHub Pull Requests       │
└─────────────────────────────┘
     │
     │ <Esc>
     ▼
Normal state
```

The picker disappears immediately after selection.

---

# 5. Visual Design

## 5.1 Overall appearance

The browser should visually belong to the user's existing Linux/Hyprland environment.

Target aesthetic:

* dark
* minimal
* transparent/translucent where useful
* low visual noise
* sharp typography
* subtle borders
* restrained accent color
* strong focus indication
* no unnecessary decoration

The user's Neovim configuration uses Catppuccin and transparency-oriented highlight customization. The browser should therefore be designed to coexist with that visual language rather than introducing a completely unrelated theme.

---

# 6. Browser Chrome

The default Firefox chrome should be aggressively minimized.

The normal browser should ideally have:

```text
[ webpage ]
```

rather than:

```text
┌───────────────────────────────────────┐
│ tabs                                  │
├───────────────────────────────────────┤
│ back forward URL bar extensions       │
├───────────────────────────────────────┤
│ bookmarks                             │
├───────────────────────────────────────┤
│                                       │
│ webpage                               │
│                                       │
└───────────────────────────────────────┘
```

The tab bar and navigation bar should normally be hidden.

The URL bar should remain accessible through keyboard interaction.

If the URL bar is temporarily summoned:

```text
┌─────────────────────────────────────────┐
│ > https://example.com                   │
└─────────────────────────────────────────┘
```

then disappear when the action completes.

A floating/transient URL bar is preferred over permanently consuming vertical space.

---

# 7. Persistent UI

The persistent UI should be extremely small.

Potential persistent elements:

* tiny focus indicator
* extremely minimal status indicator if genuinely useful
* optional workspace/window indicator
* nothing else unless proven useful

Avoid permanent status bars unless they provide information the user repeatedly needs.

The user should not need to visually parse the interface before interacting with it.

---

# 8. Modal System

The browser should have explicit modes.

Initial modes:

```text
NORMAL
INSERT
VISUAL
HINT
COMMAND
```

Additional modes may be introduced later only when they solve a real interaction problem.

---

## 8.1 NORMAL

Normal mode is the default.

Purpose:

* navigation
* page movement
* tab manipulation
* commands
* hints
* pickers
* browser control

Typing ordinary characters should not accidentally modify the webpage.

Example:

```text
j/k       scroll
gg        page top
G         page bottom
Ctrl-d    half-page down
Ctrl-u    half-page up
f         link hints
/         page search
```

Exact mappings should be finalized after the complete LazyVim keymap audit.

---

# 9. INSERT Mode

INSERT mode means:

> "The keyboard belongs to the webpage/input field."

When entering a text field:

```text
NORMAL
   │
   │ focus text input
   ▼
INSERT
```

The extension must not interfere with normal typing.

Escape returns to NORMAL where appropriate.

Important:

Do not globally capture every keyboard event.

The browser must recognize input contexts.

---

# 10. VISUAL Mode

VISUAL mode should provide browser-native selection functionality where technically possible.

Potential operations:

* select text
* copy
* search selected text
* open selected URL
* search selected text on web
* send selected text to command/picker
* copy selected text/URL
* inspect selected element

Do not force a fake Vim selection model onto every webpage if Firefox's native selection system provides a better experience.

---

# 11. HINT Mode

HINT mode is the browser equivalent of Vimium's link hints.

Pressing the hint key should scan actionable page elements and overlay short labels:

```text
┌────────────────────────────────────────────┐
│                                            │
│ [a] Home                                   │
│                                            │
│ [s] Documentation                          │
│                                            │
│ [d] GitHub                                 │
│                                            │
│ [f] Download                               │
│                                            │
└────────────────────────────────────────────┘
```

Typing the hint sequence activates the corresponding element.

Requirements:

* links
* buttons
* form controls
* relevant interactive elements
* dynamically generated content
* iframe awareness where possible
* correct handling of hidden/non-actionable elements

The existing audit demonstrated that DOM scanning is fast enough for large pages, but implementation should remain lazy and avoid unnecessary rescans.

---

# 12. COMMAND Mode

Command mode is one of the most important parts of the system.

It should feel like a browser version of:

```text
:
```

from Neovim.

Example:

```text
:open github.com
```

```text
:history
```

```text
:tabclose
```

```text
:reload
```

```text
:bookmark
```

```text
:downloads
```

```text
:workspace
```

The command system should eventually support:

* command completion
* command descriptions
* command history
* aliases
* arguments
* fuzzy matching
* keyboard navigation
* discoverability

Example:

```text
:
┌─────────────────────────────────────────────┐
│ :tab                                        │
│                                             │
│ tabnew          Create new tab              │
│ tabclose        Close current tab           │
│ tabnext         Next tab                    │
│ tabprevious     Previous tab                │
│ tabmove         Move tab                    │
└─────────────────────────────────────────────┘
```

---

# 13. Leader-Key System

The leader key should become the primary namespace for higher-level browser actions.

Do not bind every conceivable function directly to a single key.

Instead:

```text
<leader>
    │
    ├── f  → find
    ├── b  → buffers/tabs
    ├── h  → history/help depending on final convention
    ├── w  → windows
    ├── s  → search
    ├── g  → web/navigation
    ├── d  → downloads
    └── ...
```

The exact hierarchy should be derived from LazyVim's actual default conventions before implementation.

---

# 14. Which-Key / Key Discovery

The system must support discoverability.

When the user presses the leader key and pauses:

```text
┌──────────────────────────────────────┐
│ f   Find                              │
│ b   Buffers                           │
│ h   History                           │
│ w   Windows                           │
│ s   Search                            │
│ d   Downloads                         │
└──────────────────────────────────────┘
```

This interface should:

* appear only when requested
* disappear immediately after action/Escape
* never become a permanent UI element
* support nested namespaces
* show descriptions
* show available next keys
* optionally show current mode

This is the browser equivalent of which-key.

---

# 15. Pickers

Pickers are a core component.

Do not create separate visually unrelated interfaces for:

* tabs
* history
* bookmarks
* downloads
* commands
* windows
* workspaces
* open URLs

They should share a common picker framework.

Conceptually:

```text
Picker
├── query
├── results
├── preview (optional)
├── selection
├── action
└── history
```

Example:

```text
<leader>fb

┌────────────────────────────────────────────┐
│ Find Buffer                                │
│ > github                                   │
│                                            │
│  github.com                                │
│  github.com/issues                         │
│  github.com/pulls                          │
│  github.com/repositories                   │
└────────────────────────────────────────────┘
```

The picker should be fast enough to invoke repeatedly throughout normal browsing.

---

# 16. Tabs as Buffers

Tabs should be treated as **buffers**.

Do not think:

> "I have twelve tabs."

Think:

> "I have twelve browser buffers."

This should influence the vocabulary and UI.

Potential operations:

```text
buffer next
buffer previous
buffer close
buffer pick
buffer move
buffer duplicate
buffer reload
buffer pin
buffer group
buffer hide
```

The horizontal Firefox tab bar should therefore not be the primary tab-management interface.

A temporary buffer picker/sidebar should be available when needed.

---

# 17. Tab Picker

Example:

```text
<leader>fb
```

opens:

```text
┌──────────────────────────────────────────────┐
│ Buffers                                      │
│ >                                            │
│                                              │
│  1  GitHub — Firefox                         │
│  2  Arch Wiki                                │
│  3  Neovim Documentation                     │
│  4  YouTube                                  │
│  5  Stack Overflow                           │
└──────────────────────────────────────────────┘
```

The currently selected tab should be clearly identifiable.

Do not permanently show this list.

---

# 18. Tab Hiding

Background tabs may be hidden from the visible interface while remaining alive.

This is conceptually similar to hiding buffers.

Example:

```text
:hide
```

or an appropriate leader mapping.

The tab remains open but does not visually occupy UI.

It can be recovered through:

```text
<leader>fb
```

This is particularly important for users who keep many tabs open.

---

# 19. Browser Windows

Firefox windows should be treated as a higher-level object than tabs.

Conceptually:

```text
Workspace
 ├── Window A
 │    ├── Tab
 │    ├── Tab
 │    └── Tab
 │
 └── Window B
      ├── Tab
      └── Tab
```

Future integration with Hyprland should allow:

```text
Firefox window
      ↕
Hyprland workspace
```

where useful.

Do not force a 1:1 mapping initially.

Implement the browser-level abstraction first.

---

# 20. Page Navigation

Normal mode should provide Vim-like navigation.

Core targets:

```text
h/j/k/l
gg
G
Ctrl-u
Ctrl-d
```

Potential additions:

```text
H      back
L      forward
r      reload
```

Exact conflicts with Firefox and webpage behavior must be tested.

Page navigation should never break ordinary websites.

---

# 21. Search

There should be several distinct searches.

## Page search

Equivalent to:

```text
/
```

Search current page.

## Web search

A command/picker for searching the web.

## History search

Fuzzy search browser history.

## Bookmark search

Fuzzy search bookmarks.

## Tab search

Fuzzy search currently open tabs.

These must not be conflated.

---

# 22. URL / Web Search Interface

The URL/search interface should behave more like a Neovim command/picker than a traditional address bar.

For example:

```text
<leader>sg
```

could open a search interface.

Potential input:

```text
> rust async traits
```

and then:

```text
Enter → search engine
Ctrl-o → open result in new tab
Ctrl-shift-o → background tab
```

Exact behavior should be designed after the picker framework exists.

---

# 23. History

History should be accessible without opening Firefox's conventional history UI.

Example:

```text
<leader>fh
```

opens:

```text
┌─────────────────────────────────────────────┐
│ History                                     │
│ > arch linux                                │
│                                             │
│  Arch Linux                                 │
│  Arch Wiki                                  │
│  Arch installation guide                    │
│  Arch forums                                │
└─────────────────────────────────────────────┘
```

Actions should include:

* open current tab
* open new tab
* open background tab
* delete history entry where supported
* preview metadata where useful

---

# 24. Bookmarks

Bookmarks should be another picker-backed resource.

Potential operations:

```text
<leader>bm
```

or equivalent LazyVim-compatible namespace.

Support:

* fuzzy search
* open
* open new tab
* create bookmark
* delete
* organize
* bookmark current page

Do not require the user to interact with Firefox's conventional bookmark sidebar.

---

# 25. Downloads

Downloads should use the same picker philosophy.

Example:

```text
<leader>fd
```

or an equivalent final mapping.

Picker:

```text
┌──────────────────────────────────────────────┐
│ Downloads                                    │
│ >                                            │
│                                              │
│  firefox.tar.xz                              │
│  notes.pdf                                   │
│  image.png                                   │
└──────────────────────────────────────────────┘
```

Possible actions:

* open
* reveal
* copy path
* delete/cancel where supported
* open containing directory

---

# 26. Media

Browser media should have keyboard controls.

Potential operations:

```text
space       play/pause
j/k         seek or page behavior depending context
< / >       previous/next
m           mute
```

However, media controls must not interfere with webpage text fields or sites with their own keyboard systems.

Context awareness is mandatory.

---

# 27. Forms and Inputs

When a form field is focused:

```text
NORMAL → INSERT
```

The extension should largely get out of the way.

The system must not destroy normal:

* typing
* Ctrl/Cmd shortcuts
* text editing
* browser autofill
* password managers
* contenteditable editors
* web applications

Specialized integrations can be added later.

---

# 28. Escape as a Universal Exit

Escape should be treated as a fundamental state-reset operation.

Where appropriate:

```text
Esc
 ↓
close picker
exit hint mode
exit command mode
exit visual mode
exit temporary UI
return to normal mode
```

Avoid situations where the user becomes trapped in a custom UI.

---

# 29. Counts and Repetition

The interaction model should eventually support Vim-style counts.

Example:

```text
5j
```

scroll five units.

```text
3l
```

where applicable.

Counts should be implemented centrally rather than independently inside every command.

Architecture:

```text
Keyboard
   ↓
Input parser
   ↓
Count parser
   ↓
Command parser
   ↓
Action executor
```

---

# 30. Multi-Key Sequences

The system must support sequences such as:

```text
gg
dd
yy
leader + sequence
```

Use a centralized key-sequence state machine.

It must handle:

* timeout
* invalid sequence
* partial sequence
* mode-specific bindings
* nested leader sequences
* cancellation with Escape

Never implement multi-key sequences as a collection of unrelated timers.

---

# 31. Operators / Motions

Do not immediately reproduce Vim's entire operator-pending system.

Instead, determine which browser operations genuinely benefit from the model.

Potential browser objects:

```text
page
link
tab
window
history item
bookmark
download
selection
URL
domain
```

Potential future syntax:

```text
operator + object
```

For example:

```text
delete + tab
open + link
copy + URL
```

The implementation should remain extensible.

---

# 32. Registers

Registers are a potential advanced feature.

Useful browser-specific register contents could include:

```text
URL
selected text
page title
tab identifier
domain
download path
search query
```

Example conceptual workflow:

```text
copy current URL
        ↓
browser register
        ↓
later paste into command/picker
```

Do not implement a complex register system until core interaction is stable.

---

# 33. Marks

Marks could represent:

* page positions
* frequently accessed URLs
* tabs
* browser locations

Potential future concept:

```text
m a
```

sets mark `a`.

```text
' a
```

returns to it.

Again, defer until the core system is stable.

---

# 34. Macros

Macros are a later-stage feature.

The browser environment could eventually record sequences such as:

```text
open link
new tab
copy URL
switch tab
search URL
```

and replay them.

However:

**Do not implement macros in V1.**

They depend on having a stable command/event architecture.

---

# 35. Command Architecture

All high-level operations should eventually converge on a command registry.

Example conceptual structure:

```text
commands/
├── navigation
├── tabs
├── windows
├── history
├── bookmarks
├── downloads
├── search
├── page
├── media
├── system
└── debug
```

Each command should have metadata:

```text
name
aliases
description
arguments
completion
allowed modes
handler
```

Example:

```text
tabclose
aliases: tc
description: Close current browser buffer
args: none
modes: NORMAL, COMMAND
handler: tabs.closeCurrent()
```

---

# 36. Event / Action Architecture

Separate input interpretation from browser actions.

Bad architecture:

```text
keydown → directly call browser API
```

Preferred architecture:

```text
Keyboard Event
      ↓
Mode Manager
      ↓
Key Sequence Parser
      ↓
Command Resolver
      ↓
Command
      ↓
Action Dispatcher
      ↓
Firefox API / Content Script / Native Bridge
```

This is critical for future extensibility.

---

# 37. State Architecture

Maintain a central state model.

Example:

```text
BrowserState
├── mode
├── pendingKeySequence
├── count
├── leaderActive
├── activeTab
├── tabs
├── windows
├── picker
├── hintMode
├── commandMode
└── focusedContext
```

The UI should be a representation of state rather than independently maintaining its own state.

---

# 38. Focus Context

Every key event should be classified into a context.

At minimum:

```text
PAGE
TEXT_INPUT
CONTENTEDITABLE
URL_BAR
FIREFOX_CHROME
PDF
VIDEO
IFRAME
EXTENSION_UI
UNKNOWN
```

Then apply the appropriate keymap.

Example:

```text
PAGE
 └── Vim/browser keymap

TEXT_INPUT
 └── native typing

URL_BAR
 └── Firefox/native URL interaction

PDF
 └── specialized PDF behavior

VIDEO
 └── media behavior
```

This prevents the extension from becoming hostile to normal browser behavior.

---

# 39. Firefox Chrome Dead Zones

The audit identified an important technical limitation:

A normal WebExtension cannot reliably intercept every event occurring in Firefox's privileged browser chrome, especially when the native URL bar/browser chrome has focus.

Therefore the architecture must explicitly acknowledge that Firefox has multiple security/privilege domains.

Do not attempt to fake complete control if Firefox prevents it.

Instead use:

```text
WebExtension
+
userChrome.css
+
optional privileged JS/autoconfig
+
Hyprland/native integration
```

where appropriate.

The system should degrade gracefully.

---

# 40. Privileged Firefox Integration

If ordinary WebExtension APIs are insufficient, investigate privileged mechanisms such as:

* userChrome.js/autoconfig
* browser chrome JavaScript
* userChrome styling
* Firefox policies/configuration

These should be treated as **optional privileged layers**, not assumed dependencies.

The portable version should work with the least privileged architecture possible.

---

# 41. Native Linux Integration

The native bridge should provide functionality unavailable to normal WebExtensions.

Architecture:

```text
Firefox Extension
      │
      │ Native Messaging
      ▼
Python / native host
      │
      ├── hyprctl
      ├── workspace information
      ├── system information
      ├── notifications
      ├── application launching
      └── other explicitly approved operations
```

The existing bridge already demonstrates this architectural direction.

Do not expose arbitrary shell execution to webpage content.

Native operations must only be reachable through explicit extension commands.

---

# 42. Hyprland Integration

Hyprland integration should be functional rather than decorative.

Useful capabilities:

* inspect current workspace
* inspect Firefox window
* move/switch workspace
* dispatch Hyprland commands
* spawn applications
* notifications
* synchronize browser state with desktop state

Possible future concept:

```text
Firefox workspace 3
       ↕
Hyprland workspace 3
```

But do not force synchronization unless it improves workflow.

---

# 43. Cyber-Security Visual Layer

The project may have a cyber-security aesthetic, but visuals must represent real information.

Do NOT implement fake:

```text
"1337 packets intercepted"
"ENCRYPTION: █████████"
"THREAT LEVEL: 97%"
```

unless those values correspond to real data.

Prefer useful information such as:

```text
network connection
actual destination
protocol
local process
current workspace
VPN status if available
browser profile
tab domain
download state
```

And even then:

**display it only when requested.**

For example:

```text
<leader>si
```

could summon a system/network information panel.

Then:

```text
Esc
```

removes it.

---

# 44. Transient Information Panels

All secondary interfaces should behave like Neovim floating windows.

Examples:

```text
command palette
which-key
tab picker
history picker
bookmark picker
downloads
system information
network information
help
debug information
```

They should:

* float above the webpage
* consume minimal screen space
* disappear after action
* support keyboard navigation
* use consistent styling
* share the same component framework

---

# 45. Animation Policy

Animations should be minimal.

The user's Neovim configuration explicitly disables animated scrolling.

Therefore:

* no animated page transitions
* no excessive picker animations
* no large sliding panels
* no decorative motion
* no animation that delays interaction

Prefer:

```text
instant appearance
instant disappearance
subtle opacity/focus changes
```

Animation must never make the browser feel slower than native Firefox.

---

# 46. Performance Requirements

The system must feel instantaneous.

Target:

```text
keypress → visual response
```

should normally be effectively immediate.

Avoid:

* scanning the DOM continuously
* polling tabs unnecessarily
* constantly rebuilding UI
* expensive React-style rendering loops for simple state
* unnecessary native bridge calls
* persistent network monitoring
* large background processes

Hint generation should be event-driven and cached where possible.

---

# 47. Architecture Layers

Final architecture:

```text
┌──────────────────────────────────────────────┐
│                  USER                        │
│             keyboard / mouse                │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│              INPUT SYSTEM                    │
│ mode manager                                 │
│ key parser                                   │
│ leader parser                                │
│ count parser                                 │
│ context detection                            │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│             COMMAND SYSTEM                   │
│ commands                                     │
│ aliases                                      │
│ completion                                   │
│ command history                              │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│             ACTION SYSTEM                    │
│ navigation                                   │
│ tabs                                         │
│ windows                                      │
│ history                                      │
│ bookmarks                                    │
│ downloads                                    │
│ page interaction                             │
│ media                                        │
└───────────────┬───────────────────┬──────────┘
                │                   │
                ▼                   ▼
┌────────────────────────┐ ┌───────────────────┐
│ Firefox WebExtension   │ │ Native Messaging  │
│ APIs/content scripts   │ │ Linux/Hyprland    │
└────────────┬───────────┘ └─────────┬─────────┘
             │                       │
             ▼                       ▼
       Firefox runtime          Linux system
```

---

# 48. UI Component Architecture

Create a common UI system rather than individual implementations.

```text
ui/
├── picker
├── command_palette
├── which_key
├── hints
├── notification
├── status
├── help
└── system_panel
```

All should share:

```text
theme
typography
spacing
border rules
focus state
keyboard navigation
animation policy
```

This ensures that the browser feels like one environment.

---

# 49. Suggested Project Structure

```text
firefox-neovim/
│
├── extension/
│   ├── manifest.json
│   │
│   ├── background/
│   │   ├── main
│   │   ├── commands
│   │   ├── tabs
│   │   ├── history
│   │   ├── bookmarks
│   │   ├── downloads
│   │   └── native
│   │
│   ├── content/
│   │   ├── input
│   │   ├── modes
│   │   ├── hints
│   │   ├── page_navigation
│   │   └── selection
│   │
│   ├── ui/
│   │   ├── picker
│   │   ├── command
│   │   ├── which_key
│   │   └── notifications
│   │
│   └── config/
│       ├── keymaps
│       ├── commands
│       └── settings
│
├── firefox/
│   ├── userChrome.css
│   ├── userContent.css
│   └── optional-privileged/
│
├── native/
│   └── host/
│       └── bridge
│
├── docs/
│   ├── architecture.md
│   ├── keymap.md
│   ├── commands.md
│   ├── modes.md
│   └── browser-objects.md
│
└── install/
    └── setup scripts
```

The actual structure may differ based on implementation constraints.

---

# 50. Configuration Philosophy

Configuration should be data-driven wherever possible.

Instead of:

```javascript
if (key === "x") ...
```

throughout the codebase, use a keymap definition:

```text
NORMAL:
  j       → scrollDown
  k       → scrollUp
  gg      → pageTop
  G       → pageBottom
  f       → enterHintMode
  /       → pageSearch
```

Likewise:

```text
LEADER:
  f → find namespace
  b → buffer namespace
  h → history
  ...
```

This makes the system easy to port and modify.

---

# 51. Portability Requirement

The final system should ideally be portable as:

```text
Firefox profile/config
+
WebExtension
+
userChrome.css
+
optional userContent.css
+
optional privileged integration
+
native messaging host
```

Do not require compiling Firefox from source for the normal installation.

The Firefox audit indicates the envisioned system is achievable without a Gecko rebuild, although some privileged/chrome-level behavior may require additional integration.

---

# 52. Installation Philosophy

A fresh machine should ideally require something conceptually like:

```text
install extension
install Firefox chrome configuration
install native host
enable userChrome
restart Firefox
```

Then:

```text
Firefox
→ immediately behaves according to the environment
```

Do not make the user manually reproduce dozens of configuration steps.

---

# 53. Failure Handling

Every feature must fail gracefully.

Examples:

If native bridge unavailable:

```text
system command unavailable
```

but browser remains fully functional.

If a page blocks content script:

```text
normal Firefox behavior
```

rather than broken input.

If Firefox chrome cannot be intercepted:

```text
native Firefox behavior
```

rather than trapping the user.

If a command doesn't exist:

```text
Unknown command: xyz
```

with suggestions if possible.

---

# 54. Security Requirements

Native integration is a major security boundary.

Never allow arbitrary webpage JavaScript to invoke:

```text
shell commands
hyprctl
filesystem access
process spawning
```

The permission chain must be:

```text
User keyboard
 ↓
Extension command
 ↓
validated command
 ↓
native host
 ↓
specific approved operation
```

Never:

```text
Webpage
 ↓
content script
 ↓
arbitrary shell
```

Commands should be allowlisted.

Arguments should be validated.

---

# 55. Development Strategy

Do NOT build everything simultaneously.

Implement in stages.

## Phase 1 — Interaction Core

Implement:

* NORMAL mode
* INSERT detection
* Escape
* basic navigation
* key sequence parser
* leader parser
* counts
* command architecture

No fancy UI.

---

## Phase 2 — Browser Buffers

Implement:

* tab-as-buffer model
* next/previous tab
* close tab
* create tab
* buffer picker
* tab hiding
* tab movement

---

## Phase 3 — Picker Framework

Build one reusable picker system.

Then implement:

```text
tabs
history
bookmarks
downloads
commands
```

---

## Phase 4 — Hints

Implement:

* hint generation
* keyboard selection
* dynamic page support
* iframe handling where possible
* performance optimization

---

## Phase 5 — Browser Chrome

Implement:

* hidden tab bar
* hidden navigation bar
* floating URL bar
* minimal browser chrome
* transient UI

Only after the interaction system works.

---

## Phase 6 — Command System

Implement:

* `:`
* completion
* command history
* aliases
* arguments
* descriptions

---

## Phase 7 — Native Integration

Implement:

* native messaging
* Hyprland querying
* controlled Hyprland commands
* notifications
* application spawning

---

## Phase 8 — Advanced Features

Potential:

* marks
* registers
* macros
* browser objects
* repeat
* workspace integration
* richer system/network panels

Only implement features that have demonstrated workflow value.

---

# 56. What NOT to Build

Do not build:

* permanent dashboards
* fake hacker graphics
* excessive animations
* decorative terminal text
* unnecessary system statistics
* a giant always-visible command palette
* permanent tab lists
* permanent keyboard hints
* a custom browser engine
* a Firefox fork without demonstrated necessity
* Vim emulation for its own sake

The browser should be **minimal first, powerful second, decorative third**.

---

# 57. User Experience Target

The ideal workflow should feel like this:

User launches Firefox.

There is almost no browser chrome.

They press:

```text
f
```

Links appear.

They type:

```text
sd
```

and navigate.

They press:

```text
<leader>fb
```

A small picker appears.

They type:

```text
github
```

and select a tab.

The picker disappears.

They press:

```text
gg
```

Page jumps to top.

They press:

```text
/
```

Search appears.

They type a query.

Escape.

They press:

```text
:
```

and see available commands.

They type:

```text
:history
```

History picker appears.

They select an old page.

It opens.

The picker disappears.

At no point does the user need to permanently expose:

```text
tabs
toolbar
sidebar
history panel
bookmark panel
```

The browser itself becomes the workspace.

---

# 58. Mental Model

The final experience should be:

```text
                FIREFOX
                   │
                   ▼
          ┌─────────────────┐
          │    NORMAL       │
          │                 │
          │   webpage       │
          └────────┬────────┘
                   │
       ┌───────────┼────────────┐
       │           │            │
       ▼           ▼            ▼
     HINT       LEADER       COMMAND
       │           │            │
       ▼           ▼            ▼
    links       actions       commands
                   │
                   ▼
                PICKER
                   │
       ┌───────────┼───────────┐
       ▼           ▼           ▼
     tabs       history     bookmarks
       │           │           │
       └───────────┼───────────┘
                   ▼
                ACTION
```

Everything revolves around **state → command → transient interface → action**.

---

# 59. Design Rule for Every New Feature

Before implementing any feature, ask:

### Question 1

Does this improve the user's ability to interact with Firefox?

### Question 2

Can it be keyboard-driven?

### Question 3

Does it need persistent screen space?

If no, make it transient.

### Question 4

Can it use an existing Neovim/LazyVim concept?

If yes, reuse the concept.

### Question 5

Does it need a new mode?

Avoid adding one unless necessary.

### Question 6

Can it be represented as a command?

Prefer commands for higher-level operations.

### Question 7

Can it be represented as a picker?

Prefer pickers for collections of objects.

### Question 8

Can it share existing UI infrastructure?

If yes, do so.

---

# 60. Final Product Definition

This project is **not**:

> Firefox with Vim keybindings.

It is:

> **A keyboard-first Firefox operating environment modeled after the interaction architecture and muscle memory of LazyVim.**

The browser should feel like a graphical workspace controlled through:

```text
modes
+
motions
+
commands
+
leader namespaces
+
pickers
+
hints
+
buffers
+
transient interfaces
```

while retaining Firefox's normal web compatibility underneath.

The visual environment should remain almost invisible until requested.

The user should be able to browse normally with the keyboard, summon powerful interfaces when necessary, perform complex operations without leaving the keyboard, and return to a clean webpage immediately afterward.

The final system should therefore optimize for:

```text
MUSCLE MEMORY
      ↓
KEYBOARD
      ↓
COMMAND / MOTION
      ↓
BROWSER OBJECT
      ↓
ACTION
```

rather than:

```text
LOOK AT UI
      ↓
FIND BUTTON
      ↓
MOVE MOUSE
      ↓
CLICK
      ↓
WAIT
```

That distinction is the central design requirement of the project.

<html><head></head><body><h1>61. V1 Acceptance Criteria</h1><h2>61.1 Definition of V1</h2><p>V1 is considered complete when the browser provides a <strong>stable, keyboard-first, minimal Firefox environment</strong> that supports the core LazyVim-inspired workflow without requiring permanent browser chrome.</p><p>V1 is <strong>not</strong> required to implement:</p><ul><li><p>registers</p></li><li><p>marks</p></li><li><p>macros</p></li><li><p>full Vim operator-pending semantics</p></li><li><p>browser splits</p></li><li><p>advanced Hyprland synchronization</p></li><li><p>complex network/security dashboards</p></li><li><p>every Firefox keyboard shortcut</p></li><li><p>every LazyVim feature</p></li></ul><p>Those are post-V1 features.</p><p>V1 must instead establish the foundation correctly.</p><hr><h1>62. Acceptance Test Environment</h1><p>All acceptance tests must be performed on the actual target environment:</p><pre><code class="language-text">OS: Linux
Compositor: Hyprland
Browser: Firefox
Configuration: user's actual Firefox profile
Display: user's normal small-screen display
</code></pre><p>Do not validate only in a development browser/profile.</p><p>The final V1 must work in the environment in which the user will actually use it.</p><hr><h1>63. AT-01 — Clean Launch</h1><h3>Given</h3><p>Firefox is launched normally.</p><h3>Expected</h3><p>The browser opens with:</p><ul><li><p>horizontal tab bar hidden</p></li><li><p>unnecessary navigation chrome hidden</p></li><li><p>no permanent sidebar</p></li><li><p>no permanent command palette</p></li><li><p>no permanent hint labels</p></li><li><p>no permanent dashboard</p></li><li><p>webpage receiving the majority of available screen space</p></li></ul><p>The interface must look visually quiet.</p><h3>Pass condition</h3><p>A screenshot of a normal browsing session should show the webpage as the dominant visual element with no unnecessary persistent browser UI.</p><hr><h1>64. AT-02 — Normal Mode</h1><h3>Given</h3><p>Firefox is displaying a normal webpage and no text input is focused.</p><h3>When</h3><p>The user presses normal-mode navigation keys.</p><h3>Expected</h3><p>The browser responds without requiring a mouse.</p><p>At minimum:</p><pre><code class="language-text">j          scroll down
k          scroll up
gg         page top
G          page bottom
Ctrl-d     half-page down
Ctrl-u     half-page up
</code></pre><p>Exact scrolling distance may be tuned, but the behavior must be predictable.</p><h3>Pass condition</h3><p>The user can navigate vertically through a normal webpage entirely from NORMAL mode.</p><hr><h1>65. AT-03 — Insert Safety</h1><h3>Given</h3><p>A webpage contains a text input or textarea.</p><h3>When</h3><p>The user focuses the input.</p><h3>Expected</h3><p>The browser enters INSERT behavior.</p><p>Characters such as:</p><pre><code class="language-text">j
k
g
f
/
:
</code></pre><p>must type normally rather than triggering browser commands.</p><h3>Pass condition</h3><p>Typing into:</p><ul><li><p><code inline="">&lt;input&gt;</code></p></li><li><p><code inline="">&lt;textarea&gt;</code></p></li><li><p><code inline="">contenteditable</code></p></li></ul><p>works normally.</p><p>Escape must return to browser NORMAL behavior where appropriate.</p><hr><h1>66. AT-04 — Link Hint Mode</h1><h3>Given</h3><p>A webpage contains multiple links/buttons.</p><h3>When</h3><p>The user enters HINT mode.</p><h3>Expected</h3><p>Visible actionable elements receive short keyboard labels.</p><p>Example:</p><pre><code class="language-text">[a] Documentation
[s] GitHub
[d] Downloads
</code></pre><p>Typing the hint activates the corresponding element.</p><h3>Pass condition</h3><p>The user can open an arbitrary visible link using only the keyboard.</p><hr><h1>67. AT-05 — Hint Mode Cancellation</h1><h3>Given</h3><p>HINT mode is active.</p><h3>When</h3><p>The user presses Escape.</p><h3>Expected</h3><p>All hint labels disappear immediately.</p><p>The browser returns to NORMAL mode.</p><h3>Pass condition</h3><p>No hint overlay remains after cancellation.</p><hr><h1>68. AT-06 — Hint Performance</h1><h3>Given</h3><p>A page contains a large number of actionable elements.</p><h3>Expected</h3><p>Hint generation does not produce an obvious UI freeze.</p><p>Use the audit's existing benchmark as a baseline rather than requiring a specific absolute number.</p><p>The existing prototype demonstrated approximately:</p><pre><code class="language-text">500 elements       ~3.7 ms
2,000 elements     ~5.9 ms
10,000 elements    ~11 ms
50,000 elements    ~55 ms
</code></pre><p>These numbers are reference measurements, not hard contractual limits.</p><h3>Pass condition</h3><p>Hint generation remains subjectively instantaneous on ordinary real-world pages and does not cause noticeable browser instability.</p><hr><h1>69. AT-07 — Leader Key</h1><h3>Given</h3><p>The user is in NORMAL mode.</p><h3>When</h3><p>The leader key is pressed.</p><h3>Expected</h3><p>A transient which-key-style interface appears.</p><p>It should show available top-level namespaces.</p><p>Example:</p><pre><code class="language-text">┌──────────────────────────────┐
│ f  Find                      │
│ b  Buffers                   │
│ h  History                   │
│ w  Windows                   │
│ s  Search                    │
│ d  Downloads                 │
└──────────────────────────────┘
</code></pre><h3>Pass condition</h3><p>The user can discover available leader commands without consulting external documentation.</p><hr><h1>70. AT-08 — Leader Cancellation</h1><h3>Given</h3><p>The leader/which-key interface is visible.</p><h3>When</h3><p>The user presses Escape.</p><h3>Expected</h3><p>The interface disappears.</p><p>No permanent UI remains.</p><h3>Pass condition</h3><p>The webpage returns to the clean NORMAL-mode appearance.</p><hr><h1>71. AT-09 — Buffer Picker</h1><h3>Given</h3><p>Firefox has at least five open tabs.</p><h3>When</h3><p>The user invokes the buffer/tab picker.</p><h3>Expected</h3><p>A transient fuzzy picker appears containing the open browser tabs.</p><p>The picker must support:</p><ul><li><p>typing a search query</p></li><li><p>keyboard navigation</p></li><li><p>selection</p></li><li><p>Enter to activate</p></li><li><p>Escape to cancel</p></li></ul><h3>Pass condition</h3><p>The user can switch from the current tab to any other open tab without using the mouse.</p><hr><h1>72. AT-10 — Buffer Picker Disappearance</h1><h3>Given</h3><p>The buffer picker is open.</p><h3>When</h3><p>A tab is selected.</p><h3>Expected</h3><p>The selected tab becomes active.</p><p>The picker immediately disappears.</p><h3>Pass condition</h3><p>No persistent picker/sidebar remains.</p><hr><h1>73. AT-11 — Buffer Semantics</h1><p>V1 must establish the concept:</p><pre><code class="language-text">browser tab = buffer
</code></pre><p>The user must be able to perform at least:</p><pre><code class="language-text">next buffer
previous buffer
close buffer
create buffer
pick buffer
</code></pre><p>using keyboard commands.</p><hr><h1>74. AT-12 — Hidden Buffers</h1><h3>Given</h3><p>Multiple tabs are open.</p><h3>When</h3><p>The user hides a background buffer/tab.</p><h3>Expected</h3><p>The tab remains alive but is removed from the normal visible tab presentation.</p><h3>When</h3><p>The user opens the buffer picker.</p><h3>Expected</h3><p>The hidden tab can still be found and restored.</p><h3>Pass condition</h3><p>Hiding a tab does not close or destroy it.</p><hr><h1>75. AT-13 — New Tab</h1><h3>Given</h3><p>The browser is in NORMAL mode.</p><h3>When</h3><p>The user invokes the configured new-buffer command.</p><h3>Expected</h3><p>A new Firefox tab is created.</p><p>Focus behavior must be predictable.</p><h3>Pass condition</h3><p>No mouse interaction is necessary.</p><hr><h1>76. AT-14 — Close Tab</h1><h3>Given</h3><p>A browser tab is active.</p><h3>When</h3><p>The user invokes the configured close-buffer command.</p><h3>Expected</h3><p>The active tab closes and focus moves to a sensible neighboring tab.</p><h3>Pass condition</h3><p>Closing a tab does not accidentally close the entire Firefox window.</p><hr><h1>77. AT-15 — Page Search</h1><h3>Given</h3><p>The webpage contains searchable text.</p><h3>When</h3><p>The user presses the configured page-search key.</p><h3>Expected</h3><p>A search interface appears.</p><p>The user can:</p><ol><li><p>type a query</p></li><li><p>navigate matches</p></li><li><p>exit search</p></li><li><p>return to normal browsing</p></li></ol><h3>Pass condition</h3><p>The user can search the current webpage without opening Firefox's conventional UI.</p><hr><h1>78. AT-16 — Command Mode</h1><h3>Given</h3><p>Firefox is in NORMAL mode.</p><h3>When</h3><p>The user invokes <code inline="">:</code>.</p><h3>Expected</h3><p>A transient command interface appears.</p><p>Example:</p><pre><code class="language-text">:
</code></pre><p>Typing:</p><pre><code class="language-text">:history
</code></pre><p>must resolve to the history command if implemented.</p><p>The interface must support:</p><ul><li><p>command input</p></li><li><p>completion</p></li><li><p>selection</p></li><li><p>Enter</p></li><li><p>Escape</p></li></ul><hr><h1>79. AT-17 — Command Completion</h1><h3>Given</h3><p>Command mode is open.</p><h3>When</h3><p>The user types a partial command.</p><p>Example:</p><pre><code class="language-text">:tab
</code></pre><h3>Expected</h3><p>Matching commands are shown.</p><p>Example:</p><pre><code class="language-text">tabnew
tabclose
tabnext
tabprevious
tabmove
</code></pre><h3>Pass condition</h3><p>The user can discover command names without memorizing them.</p><hr><h1>80. AT-18 — Command History</h1><h3>Given</h3><p>The user has executed multiple commands.</p><h3>When</h3><p>The user opens command mode and requests command history.</p><h3>Expected</h3><p>Previously executed commands are available.</p><h3>Pass condition</h3><p>The user can reuse a previous command without retyping it.</p><hr><h1>81. AT-19 — History Picker</h1><h3>Given</h3><p>Firefox has browsing history.</p><h3>When</h3><p>The user invokes the history picker.</p><h3>Expected</h3><p>A fuzzy-search interface appears.</p><p>The user can search history and open an entry.</p><h3>Pass condition</h3><p>The user can retrieve an old page without interacting with Firefox's conventional History sidebar/window.</p><hr><h1>82. AT-20 — Bookmark Picker</h1><h3>Given</h3><p>Firefox contains bookmarks.</p><h3>When</h3><p>The user invokes the bookmark picker.</p><h3>Expected</h3><p>A fuzzy picker displays matching bookmarks.</p><h3>Pass condition</h3><p>A bookmark can be opened entirely through keyboard interaction.</p><hr><h1>83. AT-21 — Download Picker</h1><h3>Given</h3><p>Firefox has downloads.</p><h3>When</h3><p>The user invokes the download interface.</p><h3>Expected</h3><p>A transient picker/list appears.</p><p>At minimum, the user can inspect and open a downloaded item.</p><h3>Pass condition</h3><p>The user does not need to open Firefox's conventional Downloads panel for the basic workflow.</p><hr><h1>84. AT-22 — URL/Search Interface</h1><h3>Given</h3><p>Firefox is in NORMAL mode.</p><h3>When</h3><p>The user invokes the configured URL/search command.</p><h3>Expected</h3><p>A compact floating input appears.</p><p>The user can enter:</p><pre><code class="language-text">https://example.com
</code></pre><p>or:</p><pre><code class="language-text">search terms
</code></pre><p>The system determines whether the input is a URL or search query according to the configured policy.</p><h3>Pass condition</h3><p>The user can navigate to a URL or perform a web search without permanently displaying the Firefox URL bar.</p><hr><h1>85. AT-23 — Temporary UI Principle</h1><p>For every V1 UI element:</p><h3>If summoned</h3><p>It must appear.</p><h3>After successful action</h3><p>It must disappear unless the interaction logically requires it to remain.</p><h3>On Escape</h3><p>It must disappear.</p><h3>Pass condition</h3><p>There are no unnecessary persistent overlays.</p><p>This is a core acceptance criterion, not merely a visual preference.</p><hr><h1>86. AT-24 — Minimal Screen Occupancy</h1><p>In normal browsing mode, the custom interface must not permanently consume meaningful vertical screen space.</p><p>The following must not be permanently visible:</p><pre><code class="language-text">tab list
bookmark bar
command palette
history
downloads
hint labels
which-key
system dashboard
</code></pre><h3>Pass condition</h3><p>The webpage has essentially the same usable vertical area as a highly stripped-down Firefox configuration.</p><hr><h1>87. AT-25 — Visual Consistency</h1><p>All custom UI must share one visual system.</p><p>The following must visually belong together:</p><pre><code class="language-text">command palette
which-key
tab picker
history picker
bookmark picker
hint labels
notifications
temporary URL bar
</code></pre><p>The visual language should be consistent with the user's Neovim environment:</p><ul><li><p>dark</p></li><li><p>minimal</p></li><li><p>translucent where appropriate</p></li><li><p>restrained borders</p></li><li><p>Catppuccin-compatible</p></li><li><p>typography-focused</p></li><li><p>no excessive decoration</p></li></ul><hr><h1>88. AT-26 — Animation</h1><p>The browser must not introduce noticeable interaction delays through animations.</p><p>Opening:</p><pre><code class="language-text">picker
command palette
which-key
hints
</code></pre><p>should feel effectively immediate.</p><p>Do not introduce animated scrolling.</p><p>Do not use animation merely for decoration.</p><h3>Pass condition</h3><p>The user never feels that an animation is delaying an action.</p><hr><h1>89. AT-27 — Escape Safety</h1><p>Escape must provide a reliable way out of transient custom states.</p><p>Test:</p><pre><code class="language-text">NORMAL
HINT
COMMAND
LEADER
PICKER
SEARCH
</code></pre><h3>Expected</h3><p>Escape returns to a safe normal state.</p><h3>Pass condition</h3><p>There is no V1 state in which the user can become permanently trapped without using the mouse or restarting Firefox.</p><hr><h1>90. AT-28 — Invalid Key Sequences</h1><h3>Given</h3><p>The user begins a multi-key sequence.</p><h3>When</h3><p>The sequence does not match a command.</p><h3>Expected</h3><p>The state machine resets cleanly.</p><p>The browser does not:</p><ul><li><p>hang</p></li><li><p>swallow future keyboard input</p></li><li><p>remain stuck in a pending state</p></li><li><p>trigger an unrelated command</p></li></ul><h3>Pass condition</h3><p>Invalid sequences recover automatically.</p><hr><h1>91. AT-29 — Counts</h1><p>At minimum, V1 should support counts for page scrolling.</p><p>Example:</p><pre><code class="language-text">5j
</code></pre><p>must scroll down approximately five normal scroll units.</p><p>Likewise:</p><pre><code class="language-text">5k
</code></pre><p>scrolls upward.</p><h3>Pass condition</h3><p>The parser correctly handles:</p><pre><code class="language-text">single digit
multi-digit count
count + command
invalid count
Escape during count
</code></pre><hr><h1>92. AT-30 — Normal Web Compatibility</h1><p>Test the system on at least:</p><ul><li><p>a documentation site</p></li><li><p>a normal news/article site</p></li><li><p>a JavaScript-heavy web application</p></li><li><p>a site containing forms</p></li><li><p>a site containing contenteditable text</p></li><li><p>a site containing many links</p></li><li><p>a video site</p></li><li><p>a page containing iframes</p></li></ul><h3>Expected</h3><p>The browser remains usable.</p><p>Custom keyboard handling must not generally interfere with:</p><ul><li><p>typing</p></li><li><p>text selection</p></li><li><p>scrolling</p></li><li><p>clicking</p></li><li><p>forms</p></li><li><p>web applications</p></li></ul><hr><h1>93. AT-31 — Contenteditable Compatibility</h1><p>Test with a real web editor.</p><p>Examples include:</p><ul><li><p>online document editor</p></li><li><p>GitHub comment/editor</p></li><li><p>rich-text editor</p></li><li><p>code editor</p></li></ul><h3>Expected</h3><p>When the editor has focus, normal editor keyboard behavior takes precedence.</p><h3>Pass condition</h3><p>The Firefox Neovim layer does not destroy the site's editing experience.</p><hr><h1>94. AT-32 — Native Firefox Chrome Compatibility</h1><p>Test:</p><ul><li><p>URL bar</p></li><li><p>browser menus</p></li><li><p>extension UI</p></li><li><p>Firefox dialogs</p></li><li><p>downloads UI</p></li><li><p>permission prompts</p></li><li><p>privileged <code inline="">about:</code> pages</p></li></ul><h3>Expected</h3><p>Where the extension cannot control Firefox chrome due to security boundaries, Firefox behaves normally.</p><p>The system must not create broken keyboard traps.</p><h3>Pass condition</h3><p>Known Firefox privilege boundaries result in graceful degradation rather than instability.</p><hr><h1>95. AT-33 — About Pages</h1><p>Test:</p><pre><code class="language-text">about:config
about:addons
about:preferences
about:downloads
</code></pre><p>and other privileged pages.</p><h3>Expected</h3><p>The extension does not assume ordinary content-script access exists.</p><h3>Pass condition</h3><p>The user can still interact with these pages normally, even if custom V1 features are unavailable there.</p><hr><h1>96. AT-34 — Native Bridge Failure</h1><p>Temporarily disable the native messaging host.</p><h3>Expected</h3><p>Browser functionality remains operational.</p><p>Native-dependent commands should return a clear error.</p><p>Example:</p><pre><code class="language-text">Native integration unavailable
</code></pre><h3>Pass condition</h3><p>A broken native bridge does not break Firefox navigation, tabs, hints, or pickers.</p><hr><h1>97. AT-35 — Native Command Security</h1><p>Verify that webpage JavaScript cannot directly execute native commands.</p><p>Test attempts to invoke:</p><pre><code class="language-text">shell
hyprctl
process spawning
filesystem operations
</code></pre><p>from an ordinary webpage.</p><h3>Expected</h3><p>All unauthorized requests are rejected.</p><h3>Pass condition</h3><p>Only explicitly registered extension commands can reach the native bridge.</p><hr><h1>98. AT-36 — Hyprland Integration</h1><p>With the native bridge enabled:</p><h3>Expected</h3><p>The browser can request approved Hyprland information/actions.</p><p>At minimum, the existing bridge functionality should remain operational for:</p><pre><code class="language-text">workspace query
hyprctl dispatch
system information
</code></pre><p>where these are exposed by the V1 implementation.</p><h3>Pass condition</h3><p>The browser can communicate with the native helper without blocking normal browsing.</p><hr><h1>99. AT-37 — Native Bridge Timeout/Fault</h1><p>Simulate:</p><ul><li><p>native host unavailable</p></li><li><p>malformed response</p></li><li><p>slow response</p></li><li><p>process failure</p></li></ul><h3>Expected</h3><p>Firefox remains responsive.</p><p>Native command failure is surfaced as an error.</p><h3>Pass condition</h3><p>No browser UI freeze occurs because of native integration.</p><hr><h1>100. AT-38 — Tab Persistence</h1><p>Open several tabs, including:</p><ul><li><p>ordinary page</p></li><li><p>authenticated site</p></li><li><p>page with form state</p></li><li><p>media page</p></li></ul><p>Hide/switch/reorder tabs.</p><h3>Expected</h3><p>Tab operations do not unexpectedly reload or destroy tabs.</p><h3>Pass condition</h3><p>Buffer-like management preserves normal Firefox tab semantics.</p><hr><h1>101. AT-39 — Fuzzy Picker Responsiveness</h1><p>Test pickers with:</p><pre><code class="language-text">10 tabs
50 tabs
100+ history entries
large bookmark collection
large download collection
</code></pre><h3>Expected</h3><p>Typing into the picker remains responsive.</p><p>Filtering must feel instantaneous for normal datasets.</p><h3>Pass condition</h3><p>No obvious input lag occurs during ordinary picker usage.</p><hr><h1>102. AT-40 — Keyboard-Only Session</h1><p>Perform a complete browsing session using only the keyboard.</p><p>Example workflow:</p><pre><code class="language-text">launch Firefox
↓
open URL
↓
search web
↓
open result
↓
follow link
↓
scroll
↓
open new tab
↓
switch tab
↓
search current page
↓
open history
↓
return to previous page
↓
close tab
↓
exit transient UI
</code></pre><h3>Pass condition</h3><p>The entire workflow can be completed without touching the mouse.</p><hr><h1>103. AT-41 — Mouse Compatibility</h1><p>The browser must still support normal mouse interaction.</p><h3>Expected</h3><p>The user can:</p><ul><li><p>click links</p></li><li><p>scroll</p></li><li><p>select text</p></li><li><p>focus inputs</p></li><li><p>interact with menus</p></li></ul><p>without the custom environment fighting the mouse.</p><h3>Pass condition</h3><p>Keyboard-first does not mean mouse-hostile.</p><hr><h1>104. AT-42 — Restart Persistence</h1><p>Restart Firefox.</p><h3>Expected</h3><p>All V1 configuration is automatically restored.</p><p>No manual reconfiguration should be required after a normal Firefox restart.</p><h3>Pass condition</h3><p>The environment behaves identically after restart.</p><hr><h1>105. AT-43 — Configuration Portability</h1><p>Copy the V1 configuration to another Firefox profile or equivalent test environment.</p><h3>Expected</h3><p>The installation process is documented and repeatable.</p><h3>Pass condition</h3><p>A second installation can reproduce the core V1 environment without manually reconstructing the implementation.</p><hr><h1>106. AT-44 — No Firefox Fork Requirement</h1><p>V1 must not require rebuilding Firefox from source.</p><p>If a privileged integration is required, it must be clearly isolated and documented.</p><h3>Pass condition</h3><p>Core functionality runs using:</p><pre><code class="language-text">WebExtension
+
Firefox user configuration
+
optional privileged integration
+
optional native host
</code></pre><p>rather than a custom Gecko build.</p><hr><h1>107. AT-45 — Error Visibility</h1><p>Errors must be communicated through a small transient notification.</p><p>Example:</p><pre><code class="language-text">┌────────────────────────────┐
│ Command failed             │
│ Native host unavailable    │
└────────────────────────────┘
</code></pre><p>Notifications must disappear automatically.</p><p>They must not become permanent UI.</p><hr><h1>108. AT-46 — No Fake System Information</h1><p>V1 must not display fabricated:</p><ul><li><p>network statistics</p></li><li><p>security state</p></li><li><p>threat information</p></li><li><p>CPU data</p></li><li><p>memory data</p></li><li><p>workspace information</p></li><li><p>connection information</p></li></ul><p>If system information is displayed, it must come from an actual source.</p><h3>Pass condition</h3><p>Every displayed system/security metric can be traced to a real data source.</p><hr><h1>109. AT-47 — UI Density</h1><p>Test the browser on the user's normal small display.</p><h3>Expected</h3><p>At no point during normal V1 workflows should a picker or overlay unnecessarily consume most of the screen.</p><p>Large pickers are acceptable when the dataset requires them, but default dimensions should be compact.</p><h3>Pass condition</h3><p>The UI feels like a floating Neovim window, not a replacement full-screen application.</p><hr><h1>110. AT-48 — Documentation</h1><p>V1 must include concise documentation covering:</p><pre><code class="language-text">installation
keybindings
modes
leader namespaces
commands
picker commands
known Firefox limitations
native integration
troubleshooting
</code></pre><p>The documentation should explain both:</p><pre><code class="language-text">what the command does
</code></pre><p>and:</p><pre><code class="language-text">why it exists / what Neovim concept it corresponds to
</code></pre><hr><h1>111. V1 Must-Have Feature Matrix</h1><p>The following features are <strong>required</strong> for V1:</p><table><thead><tr><th>Feature</th><th>V1</th></tr></thead><tbody><tr><td>Minimal Firefox chrome</td><td>REQUIRED</td></tr><tr><td>Hidden horizontal tab bar</td><td>REQUIRED</td></tr><tr><td>Normal mode</td><td>REQUIRED</td></tr><tr><td>Insert/input detection</td><td>REQUIRED</td></tr><tr><td>Escape state reset</td><td>REQUIRED</td></tr><tr><td>Vim-style page navigation</td><td>REQUIRED</td></tr><tr><td>Multi-key sequences</td><td>REQUIRED</td></tr><tr><td>Counts</td><td>REQUIRED</td></tr><tr><td>Leader system</td><td>REQUIRED</td></tr><tr><td>Which-key discovery</td><td>REQUIRED</td></tr><tr><td>Hint mode</td><td>REQUIRED</td></tr><tr><td>Buffer/tab abstraction</td><td>REQUIRED</td></tr><tr><td>Buffer picker</td><td>REQUIRED</td></tr><tr><td>New tab</td><td>REQUIRED</td></tr><tr><td>Close tab</td><td>REQUIRED</td></tr><tr><td>Tab switching</td><td>REQUIRED</td></tr><tr><td>Tab hiding</td><td>REQUIRED</td></tr><tr><td>Page search</td><td>REQUIRED</td></tr><tr><td>Command mode</td><td>REQUIRED</td></tr><tr><td>Command completion</td><td>REQUIRED</td></tr><tr><td>Command history</td><td>REQUIRED</td></tr><tr><td>History picker</td><td>REQUIRED</td></tr><tr><td>Bookmark picker</td><td>REQUIRED</td></tr><tr><td>Download picker</td><td>REQUIRED</td></tr><tr><td>URL/search interface</td><td>REQUIRED</td></tr><tr><td>Shared picker UI</td><td>REQUIRED</td></tr><tr><td>Minimal/transient UI</td><td>REQUIRED</td></tr><tr><td>Catppuccin-compatible theme</td><td>REQUIRED</td></tr><tr><td>No unnecessary animation</td><td>REQUIRED</td></tr><tr><td>Web compatibility</td><td>REQUIRED</td></tr><tr><td>Native bridge isolation</td><td>REQUIRED</td></tr><tr><td>Graceful Firefox privilege boundaries</td><td>REQUIRED</td></tr><tr><td>Hyprland integration foundation</td><td>REQUIRED</td></tr><tr><td>Installation documentation</td><td>REQUIRED</td></tr></tbody></table><hr><h1>112. Explicitly Deferred From V1</h1><p>These features should <strong>not delay V1</strong>:</p><pre><code class="language-text">registers
marks
macros
advanced operators
text objects
browser splits
full workspace synchronization
network visualization
security dashboard
advanced system telemetry
automatic browser/Hyprland workspace mirroring
complex media abstraction
AI integration
custom Firefox fork
</code></pre><p>They may be implemented after the core architecture proves stable.</p><hr><h1>113. V1 Quality Gate</h1><p>V1 should not be considered complete merely because every feature technically exists.</p><p>It must satisfy four higher-level tests.</p><h2>Test A — Muscle Memory</h2><p>A LazyVim user should be able to understand the browser's interaction model without learning an entirely new keyboard language.</p><h2>Test B — Speed</h2><p>Common operations should require fewer interaction steps than conventional Firefox.</p><h2>Test C — Visual Simplicity</h2><p>Normal browsing should remain visually uncluttered.</p><h2>Test D — Reliability</h2><p>A webpage that behaves unexpectedly should not break the browser's interaction system.</p><hr><h1>114. Final V1 Definition of Done</h1><p>V1 is complete when the user can sit down at the computer, launch Firefox, and naturally perform the following sequence:</p><pre><code class="language-text">NORMAL
  │
  ├── navigate page with Vim motions
  │
  ├── f → follow a link
  │
  ├── / → search page
  │
  ├── &lt;leader&gt;fb → find a buffer
  │
  ├── &lt;leader&gt;fh → find history
  │
  ├── &lt;leader&gt;bm → find bookmark
  │
  ├── : → execute browser command
  │
  ├── &lt;leader&gt;... → discover higher-level operations
  │
  └── Esc → return to clean browser
</code></pre><p>without:</p><pre><code class="language-text">mouse dependency
+
permanent browser chrome
+
large persistent panels
+
unnecessary animations
+
broken web inputs
+
broken web applications
</code></pre><p>The final subjective test is:</p><blockquote><p><strong>After using the V1 browser for several days, does switching between Neovim and Firefox feel like switching applications, or does it feel like switching workspaces within the same keyboard-driven environment?</strong></p></blockquote><p>The target answer is:</p><blockquote><p><strong>It should feel like the same environment.</strong></p></blockquote><p>That is the real acceptance criterion for the project.</p></body></html>
