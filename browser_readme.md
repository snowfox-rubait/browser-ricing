
# Firefox Capability Audit

## Objective

We are designing a heavily customized Firefox workflow inspired by Neovim.

The end goal is:

* Make Firefox primarily keyboard-driven.
* Introduce Vim/Neovim-like modes, motions, commands, operators, search, fuzzy finding, etc.
* Replace/restructure Firefox's browser UI.
* Build a custom UI/rice matching a heavily customized Linux desktop.
* Potentially expose browser functionality through our own command system.
* Build our own Firefox extensions where necessary.
* Preserve normal Firefox web compatibility.
* Avoid creating a separate browser from scratch unless Firefox fundamentally cannot provide what we need.

Do NOT design the final system yet.

Your job is to perform a comprehensive technical audit of the Firefox installation and current Firefox platform.

We need to understand exactly what Firefox allows us to control.

---

# 1. Identify the Firefox Environment

Report:

* Firefox version
* Firefox edition/channel
* OS
* architecture
* Wayland/X11 status
* profile location
* relevant Firefox configuration locations
* whether userChrome.css/userContent.css are supported/enabled
* extension system/version
* relevant developer/debugging capabilities

Determine whether this installation is suitable for deep browser customization.

---

# 2. Firefox UI Architecture

Investigate Firefox's internal UI architecture.

We need to know:

* What constitutes Firefox "chrome" UI.
* Which UI is controlled by XUL.
* Which UI is HTML.
* Which UI is XHTML.
* Which UI is React or other frameworks, if applicable.
* Where browser UI source/resources live.
* Which UI components can be modified with userChrome.css.
* Which can be modified with userContent.css.
* Which cannot be modified through CSS.
* Whether browser UI can be replaced rather than merely styled.
* Whether custom elements/components can be introduced.
* Whether existing Firefox UI can be hidden entirely.
* Whether toolbars, tab bars, navigation bars, sidebars, menus, etc. can be removed/replaced.
* What limitations exist.

Determine the practical boundary between:

```
CSS customization
extension customization
privileged extension APIs
browser-level code
rebuilding Firefox
```

---

# 3. userChrome.css / userContent.css

Perform actual experiments.

Do not merely read documentation.

Determine exactly what can be accomplished using:

```
userChrome.css
userContent.css
```

Test things such as:

* Hide tab bar.
* Hide navigation bar.
* Hide bookmarks toolbar.
* Hide menu bar.
* Modify tab appearance.
* Completely redesign tabs.
* Change toolbar layout.
* Modify context menus.
* Modify menus.
* Modify sidebar.
* Modify URL bar.
* Modify buttons.
* Modify browser backgrounds.
* Add visual elements where feasible.
* Change spacing/padding.
* Change fonts.
* Change icons where feasible.
* Create highly custom layouts.
* Make browser chrome transparent/blurred where feasible.
* Create a minimal/no-chrome browser appearance.

For every experiment, report:

```
POSSIBLE
POSSIBLE WITH LIMITATIONS
NOT POSSIBLE
```

and explain why.

Save working example CSS where useful.

---

# 4. Firefox Extension/WebExtension API Audit

Enumerate the available WebExtension APIs relevant to our project.

Especially investigate:

```
tabs
windows
sessions
history
bookmarks
downloads
commands
menus
omnibox
browserAction/action
sidebarAction
contextualIdentities
cookies
permissions
storage
webNavigation
webRequest
declarativeNetRequest
scripting
contentScripts
runtime
management
sessions
idle
alarms
notifications
search
theme
theme_experiment
devtools
proxy
browsingData
privacy
geckoProfiler
menus
```

Also identify Firefox-specific APIs that are not available in Chromium.

For every relevant API, report:

```
What it controls
Permissions required
Whether it works in normal extensions
Whether it requires privileged/system-level extension access
Important limitations
Whether it can interact with Firefox's own UI
Whether it can interact with web pages
Whether it can modify browser state
Whether it can observe browser state
```

---

# 5. Keyboard/Input System

Investigate every existing mechanism Firefox provides for keyboard control.

Determine:

* Existing Firefox keyboard shortcuts.
* Extension commands API.
* Global vs browser-window shortcuts.
* Content-page keyboard handling.
* Key conflicts.
* Whether extensions can intercept arbitrary keys.
* Whether extensions can define modal keymaps.
* Whether an extension can implement Vim-like modes.
* Whether keys can be intercepted before websites receive them.
* Whether keys can be intercepted inside browser chrome.
* Whether keybindings can be dynamically changed.
* Whether commands can be generated dynamically.
* Whether an extension can create a command palette.
* Whether an extension can create a Vim-style `:` command line.
* Whether an extension can implement leader keys.
* Whether multi-key sequences such as:

  ```
  g g
  d d
  y y
  <leader> f
  ```

  can be implemented reliably.

Test this rather than assuming.

---

# 6. Browser Navigation Capabilities

Inventory everything Firefox can do regarding navigation.

Include:

* URL navigation
* search
* back
* forward
* reload
* hard reload
* stop loading
* duplicate tab
* reopen closed tab
* reopen closed window
* navigation history
* current URL
* page title
* loading state
* progress
* navigation events
* redirects
* downloads initiated by navigation
* opening links in current/new tab/new window
* opening links in background
* opening links in private windows

Determine which are directly exposed through APIs.

---

# 7. Tab System

Create a complete tab capability map.

Investigate:

* Create
* Close
* Switch
* Move
* Reorder
* Duplicate
* Pin
* Unpin
* Mute/unmute
* Audibility
* Reload
* Discard if applicable
* Hide/show
* Select multiple tabs if supported
* Tab groups if supported
* Containers
* Tab opener relationships
* Tab history
* Recently closed tabs
* Tab preview
* Tab title
* Tab favicon
* Tab URL
* Tab loading state
* Tab active state
* Tab index
* Tab window
* Tab private state

Determine whether we can build our own tab manager UI that completely replaces the visible Firefox tab bar.

---

# 8. Windows

Audit:

* Create window
* Close window
* Focus window
* Move tabs between windows
* Detect active window
* Detect window state
* Maximize
* Minimize
* Fullscreen
* Private browsing windows
* Window geometry if accessible
* Multiple browser windows

Determine how well an extension can treat Firefox windows like Neovim windows/workspaces.

---

# 9. Page Interaction

Investigate how deeply an extension can control web pages.

We need:

* Scroll
* Smooth scrolling
* Jump to top
* Jump to bottom
* Search page
* Select text
* Copy text
* Paste
* Find links
* Identify buttons
* Identify inputs
* Focus inputs
* Submit forms
* Click arbitrary links/buttons
* Read DOM
* Modify DOM
* Inject UI
* Overlay UI
* Observe mutations
* Detect focused element
* Detect selection
* Read page metadata

Specifically test whether we can build a robust Vim-style:

```
f → link hint mode
```

where every clickable element receives a keyboard label.

Also investigate how reliably this works on:

* normal HTML
* iframes
* shadow DOM
* cross-origin frames
* SPAs
* content-heavy websites
* websites with aggressive JavaScript

---

# 10. Text/Object/Visual Selection

Determine whether we can implement Vim-like concepts on webpages.

For example:

```
v       visual mode
y       copy
d       delete where possible
f       follow link
t       open target
o       open URL
/       search
```

Investigate how much control content scripts have over:

* selection
* caret
* focused element
* editable elements
* contenteditable
* text extraction
* DOM ranges

Report limitations.

---

# 11. Search / Fuzzy Finding

Investigate every Firefox search mechanism.

We want to potentially build:

```
/       page search
:       command search
<leader>t  tab search
<leader>h  history search
<leader>b  bookmark search
<leader>d  download search
```

Determine what Firefox APIs provide for:

* history search
* bookmark search
* tab search
* download search
* open pages
* search engines
* URL/search suggestions

Also determine whether an extension can provide its own omnibox/address-bar integration.

---

# 12. Bookmarks

Audit:

* Create
* Delete
* Move
* Rename
* Folder creation
* Folder hierarchy
* Search
* Read bookmark metadata
* Open bookmark
* Import/export
* Bookmark toolbar
* Bookmark menus

Determine whether bookmarks can effectively become a programmable persistent navigation system.

---

# 13. History

Audit:

* Query history
* Search
* Delete individual entries
* Delete ranges
* Clear all
* Visit timestamps
* URL
* Title
* Transition type if available
* Current session vs historical state

Determine whether we can build a Telescope-like history interface.

---

# 14. Downloads

Audit:

* Start
* Observe
* Cancel
* Pause/resume if available
* Open
* Remove
* Search
* Detect completion
* Detect failure
* Filename
* MIME type
* Source URL
* Destination
* Progress

Determine whether a custom download manager UI can be built.

---

# 15. Media

Investigate browser-wide media control.

Determine whether we can:

* detect playing media
* identify the tab playing media
* play/pause
* mute
* seek
* change volume
* fullscreen
* picture-in-picture
* control multiple media tabs

Determine which controls are possible through extension APIs versus page scripts.

---

# 16. Site Permissions / Security

Audit what extensions can inspect/control regarding:

* Camera
* Microphone
* Location
* Notifications
* Clipboard
* Autoplay
* Cookies
* Site data
* Popups
* Tracking protection
* Permissions
* Certificates
* HTTPS state
* Connection security
* Private browsing
* Containers

Determine whether a custom command such as:

```
:site permissions
```

could realistically expose useful information.

---

# 17. Developer Tools

Investigate Firefox DevTools integration.

Determine what extensions can access regarding:

* Inspector
* Console
* Debugger
* Network monitor
* Storage
* Performance
* Accessibility
* DevTools panels
* DevTools APIs
* Network requests
* WebSocket traffic
* Page console
* DOM inspection

Determine whether we could build a custom developer/security dashboard from extension APIs.

---

# 18. about:* Pages

Inventory relevant Firefox internal pages.

At minimum investigate:

```
about:config
about:support
about:preferences
about:addons
about:downloads
about:history
about:profiles
about:processes
about:performance
about:networking
about:memory
about:cache
about:policies
about:debugging
```

Determine:

* what each page does
* whether it can be opened by extensions
* whether it can be controlled
* whether it exposes useful information
* whether there are restrictions on accessing them

Do not modify dangerous settings merely for experimentation.

---

# 19. about:config

Investigate Firefox preferences relevant to deep customization.

Categorize them:

```
UI
keyboard/input
tabs
navigation
privacy
security
networking
rendering
performance
media
extensions
developer features
```

Do not change settings blindly.

For potentially useful preferences, report:

```
preference
current value
purpose
whether safe
whether restart required
whether it affects our customization
```

---

# 20. Themes and Browser Appearance

Audit Firefox's theme system.

Determine:

* What the normal theme API can modify.
* What theme_experiment can modify.
* What CSS can modify.
* What cannot be modified.
* Whether arbitrary assets can be used.
* Whether gradients/transparency/blur are possible.
* Whether custom fonts are possible.
* Whether icons can be replaced.
* Whether Firefox chrome can be made to resemble a completely different application.

---

# 21. Sidebars / Panels / Popups

Investigate:

* Sidebar API
* Popup UI
* Extension pages
* New tab page
* Home page
* Settings pages
* Custom HTML pages
* Browser tabs opened by extensions
* Full-window extension pages

Determine which can be used as the foundation for a custom command interface.

---

# 22. New Tab / Home Page

Determine how completely we can replace:

```
new tab
```

and

```
home page
```

with our own interface.

Test whether it can contain:

* command launcher
* tab dashboard
* bookmarks
* history
* system information
* custom widgets
* animations
* keyboard interface

---

# 23. Browser UI Replacement Experiment

Attempt to construct a prototype where the visible Firefox UI is reduced to approximately:

```
web page
custom tab/navigation UI
custom command interface
```

Do not worry about aesthetics.

The objective is purely:

"How much of Firefox's chrome can we replace?"

Document exactly what remains impossible.

---

# 24. Privileged Extension Possibilities

Investigate Firefox's distinction between:

```
normal WebExtension
privileged extension
system/add-on
enterprise policy
userChrome.css
Firefox source modification
```

Determine what additional capabilities each level provides.

We are especially interested in whether a personal/local Firefox installation can use a more privileged extension model.

Do NOT install unsigned/untrusted software.

---

# 25. Native Messaging

Investigate Firefox Native Messaging.

Determine whether our browser extension can communicate with a local program.

We may eventually want:

Firefox extension
↓
native messaging
↓
local daemon
↓
Linux system

Investigate:

* protocol
* permissions
* installation
* Linux integration
* limitations
* security model
* performance

This is potentially important for integrating the browser with our Linux ricing.

---

# 26. Linux Integration

Investigate what our Firefox customization can communicate with externally.

Potential integrations:

* system notifications
* clipboard
* desktop environment
* Wayland/X11
* Hyprland
* shell commands
* local sockets
* D-Bus
* native messaging
* system statistics

Determine what is possible directly and what requires a native helper.

Do not execute destructive commands.

---

# 27. Performance

We want a browser that feels like Neovim:

```
instant
responsive
keyboard-first
```

Measure/estimate the overhead of:

* content scripts
* key listeners
* DOM scanning
* link hint generation
* mutation observers
* custom UI
* tab monitoring
* history monitoring
* network monitoring

Especially test a page with a large DOM.

---

# 28. Security Boundaries

This is important.

Document:

* What extensions are NOT allowed to do.
* What browser chrome they cannot access.
* What privileged APIs require special permissions.
* What websites can interfere with.
* What websites can detect.
* What keyboard interception is impossible.
* What would require modifying Firefox itself.

We need an honest "hard limits" section.

---

# 29. Existing Projects

Research existing Firefox projects that demonstrate deep customization.

Especially investigate:

* Firefox userChrome.css projects
* Firefox keyboard/Vim extensions
* Tridactyl
* Vimium/Vimium C
* Surfingkeys
* Tree Style Tab
* Sidebery
* Firefox CSS customization communities
* Zen Browser's implementation/customization
* Other Firefox forks that substantially modify UI

For each project, determine:

```
What it proves possible
What techniques it uses
What limitations remain
Whether we can reuse the technique
```

Do not simply list projects. Extract technical lessons.

---

# 30. Build a Capability Matrix

Create a final table with columns:

```
Capability
Firefox supports it?
WebExtension
Privileged extension
userChrome.css
userContent.css
about:config
Native Messaging
Requires Firefox source modification
Difficulty
Notes
```

Use:

```
YES
PARTIAL
NO
UNKNOWN
```

Do not mark something YES based solely on assumptions.

---

# 31. Produce a "Neovim Browser Feasibility Map"

At the end, answer:

## We can definitely implement

List everything that can be implemented cleanly.

## We can implement with limitations

List everything that requires compromises.

## Requires privileged Firefox integration

List these separately.

## Requires native helper

List these separately.

## Requires modifying/rebuilding Firefox

List these separately.

## Fundamentally impossible / impractical

List these separately.

---

# 32. Most Important Requirement

Whenever possible, TEST.

We don't want a theoretical report based entirely on documentation.

For example:

Do not say:

"Firefox extensions can manipulate tabs."

Instead:

Create an extension that:

* detects tabs
* switches tabs
* moves tabs
* closes tabs
* creates tabs
* reads titles/URLs
* detects active tab

Then report what actually worked.

Likewise, don't merely say:

"userChrome.css can customize Firefox."

Actually create CSS and test what can be changed.

---

# 33. Preserve Everything

Create a directory containing:

```
/research
/experiments
/extensions
/userChrome
/userContent
/screenshots
/notes
```

Keep working prototypes and test results.

For every experiment record:

```
Date
Firefox version
Configuration
What was tested
Result
Relevant files
Limitations
```

---

# Final Deliverable

Return one comprehensive report containing:

1. Firefox architecture
2. UI customization capabilities
3. WebExtension capabilities
4. Keyboard capabilities
5. Tab/window capabilities
6. Page interaction capabilities
7. Search/fuzzy-finding capabilities
8. Bookmarks/history/downloads
9. Media
10. Permissions/security
11. DevTools
12. about:* pages
13. about:config
14. themes
15. native messaging
16. Linux integration
17. performance considerations
18. security boundaries
19. existing projects and their techniques
20. complete capability matrix
21. hard limitations
22. recommended architecture for our future project

The most important thing is to distinguish:

```
"Firefox officially exposes this API"
```

from:

```
"Firefox UI happens to be customizable with CSS"
```

from:

```
"A privileged extension can do this"
```

from:

```
"We can hack around it"
```

from:

```
"This requires changing Firefox itself"
```

Do not blur these categories.

We are trying to discover the actual boundary of what is possible before designing the system.

### One thing I'd add

**keep the research artifacts**, don't just give me a report.

The really valuable result would be something like:

```text
firefox-audit/
│
├── REPORT.md
├── CAPABILITY_MATRIX.md
│
├── experiments/
│   ├── keyboard/
│   ├── tabs/
│   ├── navigation/
│   ├── link-hints/
│   ├── browser-ui/
│   ├── devtools/
│   └── permissions/
│
├── extension/
│   └── prototype/
│
├── userChrome/
│   ├── test-01.css
│   ├── test-02.css
│   └── ...
│
├── userContent/
│
└── screenshots/
```

That way, when you say, **"yes, Firefox can do this"**, I can actually inspect the prototype.

And I would specifically have it test **Tridactyl, Sidebery, Tree Style Tab, and Firefox's own customization mechanisms**. Those projects are useful not because we necessarily want to use them, but because they answer the question *"how far has someone already pushed Firefox without making a whole new browser?"*

The end product we're looking for isn't really **"Firefox + Vim keybindings."** It's closer to:

```text
                         FIREFOX
                            │
             ┌──────────────┴──────────────┐
             │                             │
        Firefox engine               Firefox chrome
             │                             │
       Web rendering              OUR CUSTOM UI
       networking                OUR COMMAND SYSTEM
       JS engine                 OUR KEYMAP
       security                  OUR MODES
       extensions                OUR FUZZY FINDER
             │                             │
             └──────────────┬──────────────┘
                            │
                     Native Messaging
                            │
                     Linux / Hyprland
                            │
                    Your entire rice
```

**That's the architecture I'd want to investigate before writing a single line of the actual browser project.**
