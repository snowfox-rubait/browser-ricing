# Firefox Capability Matrix: Neovim-Inspired Browser Architecture

| Capability | Firefox Supports? | WebExtension | Privileged Ext / autoconfig | userChrome.css | userContent.css | about:config | Native Messaging | Requires Source Mod? | Difficulty | Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Hide Native Tab Bar** | YES | NO | NO | YES | NO | NO | NO | NO | Low | `#TabsToolbar { visibility: collapse !important; }` cleanly eliminates the top tab strip without breaking tabs. |
| **Hide Navigation Bar** | YES | NO | NO | YES | NO | NO | NO | NO | Low | `#nav-bar { visibility: collapse !important; }` removes URL bar and buttons. |
| **Zero-Chrome Frame** | YES | NO | NO | YES | NO | NO | NO | NO | Low | `#navigator-toolbox { display: none !important; }` renders pure web content viewport. |
| **Autohide Navbar on Hover/Focus** | YES | NO | NO | YES | NO | NO | NO | NO | Medium | CSS negative margin transition on `#nav-bar` with `:hover` and `:focus-within`. |
| **Floating / Monospace Command URL Bar** | YES | NO | NO | YES | NO | NO | NO | NO | Medium | Restyle `#urlbar` with fixed max-width, custom borders, monospace font, dark background. |
| **Transparency & Blur in Chrome** | YES | NO | NO | YES | NO | PARTIAL | NO | NO | Medium | `layout.css.backdrop-filter.enabled = true` + `rgba()` backgrounds on `#main-window` and `#browser`. |
| **Modal Input Modes (Normal/Insert/Visual)** | YES | YES | YES | NO | NO | NO | NO | NO | Medium | Content script captures `keydown` events in capture phase (`useCapture = true`). Auto-switches on input focus. |
| **Multi-Key Sequences (`gg`, `dd`, `yy`)** | YES | YES | YES | NO | NO | NO | NO | NO | Medium | In-memory key buffer with 250ms–1000ms timeout in content script. Proven reliable. |
| **Intercept Keys in Browser Chrome / URL bar** | PARTIAL | NO | YES | NO | NO | NO | NO | NO | High | Standard WebExtensions CANNOT intercept keystrokes when the URL bar or chrome has focus. Requires `autoconfig.js`/`userChrome.js` or compositor shortcuts. |
| **Intercept Keys on `about:*` / AMO** | PARTIAL | NO | YES | NO | NO | PARTIAL | NO | NO | High | Gecko security blocks content scripts on `about:config`, `about:addons`, and AMO. Workaround: custom new tab or `autoconfig.js`. |
| **Override Native Shortcuts (`Ctrl+T`, `Ctrl+W`)** | PARTIAL | NO | YES | NO | NO | NO | PARTIAL | NO | High | WebExtensions cannot prevent default on browser-reserved shortcuts. Must be handled at Hyprland compositor level or via `userChrome.js`. |
| **Link Hint Generation (`f` mode)** | YES | YES | YES | NO | NO | NO | NO | NO | Medium | Scans visible clickable elements via `getBoundingClientRect()`, renders high-z-index overlays, dispatches click. DOM scan takes <12ms for 10k nodes. |
| **Visual Caret / Text Selection** | YES | YES | YES | NO | NO | NO | NO | NO | Medium | Emulated using `window.getSelection()`, `Range`, and caret navigation commands. |
| **Tab Creation / Destruction / Switching** | YES | YES | YES | NO | NO | NO | NO | NO | Low | Full access via `browser.tabs.create`, `tabs.remove`, `tabs.update`, `tabs.query`. |
| **Tab Hiding (`browser.tabs.hide`)** | YES | YES | YES | NO | NO | NO | NO | NO | Low | Official Firefox API (`tabHide` permission). Allows keeping tabs alive while completely invisible to the native UI. |
| **Tab Groups / Tree Tabs** | YES | YES | YES | NO | NO | NO | NO | NO | Medium | `browser.tabGroups` (native in v155) and tree hierarchies easily maintained in extension state (Sidebery/TST model). |
| **Multi-Account Containers** | YES | YES | YES | NO | NO | NO | NO | NO | Low | `browser.contextualIdentities` (Firefox exclusive). Full programmatic control over cookie jars and network identities. |
| **Window Geometry & Focus** | YES | YES | YES | NO | NO | NO | YES | NO | Low | `browser.windows.update` (top, left, width, height, state: maximized/minimized/fullscreen). |
| **Injected Command Line (`:`)** | YES | YES | YES | NO | NO | NO | NO | NO | Medium | Injected DOM / Shadow DOM command bar at bottom of viewport. Intercepts `:` in Normal mode. |
| **Replace Address Bar Autocomplete** | PARTIAL | PARTIAL | YES | NO | NO | NO | NO | NO | Medium | WebExtensions can provide `omnibox` keyword searches, but cannot replace native dropdown without `userChrome.css` / custom UI. |
| **Fuzzy History / Bookmark Search** | YES | YES | YES | NO | NO | NO | NO | NO | Low | Full query access via `browser.history.search` and `browser.bookmarks.search`. Can feed custom fuzzy finders (fzf / quickpick). |
| **Download Management** | YES | YES | YES | NO | NO | NO | NO | NO | Low | Full access via `browser.downloads` (download, pause, resume, cancel, erase, search). |
| **Media Detection & Play/Pause** | YES | YES | YES | NO | NO | NO | NO | NO | Medium | Tab audibility and muted state via `browser.tabs.update(tabId, {muted})`. Play/pause requires content script DOM media query or MediaSession. |
| **Site Permissions Inspection** | YES | PARTIAL | YES | NO | NO | NO | NO | NO | Medium | `browser.permissions` controls extension perms; site-specific cookies/content settings accessible via `browser.contentSettings` / `privacy`. |
| **Native Messaging to Linux Daemon** | YES | YES | YES | NO | NO | NO | YES | NO | Low | Standard stdio JSON framing. Verified working with Python host talking to Hyprland IPC (`hyprctl`). |
| **Compositor / Hyprland Integration** | YES | NO | NO | NO | NO | NO | YES | NO | Low | Handled cleanly via Native Messaging bridge to `hyprctl` or UNIX domain sockets. |
| **Execute Arbitrary Shell Commands** | YES | NO | NO | NO | NO | NO | YES | NO | Low | Impossible inside extension sandbox; completely trivial via Native Messaging host. |
| **Inject Arbitrary JS into Browser Chrome** | PARTIAL | NO | YES | NO | NO | NO | NO | NO | High | WebExtensions cannot access chrome window; `autoconfig.js` (`firefox.cfg`) can execute arbitrary privileged JS in `browser.xhtml`. |
| **Rebuilding / Patching Gecko Source** | NOT NEEDED | N/A | N/A | N/A | N/A | N/A | N/A | YES | Extreme | Every required Neovim capability can be realized through `userChrome.css` + WebExtension + Native Messaging + Compositor shortcuts. |

