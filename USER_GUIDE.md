# 📖 Firefox Neovim Environment: The Complete User Manual

> **"Neovim is the interface. Firefox is the rendering engine."**

Welcome to your custom keyboard-first, zero-chrome Firefox operating environment modeled after **LazyVim**. This guide contains everything you need to navigate, manage buffers, search, and customize your browser without ever reaching for a mouse.

---

## ⚡ 1. The 30-Second Quick Start

Whenever you are inside Firefox, keep these **four master keys** in mind:

| Key | Mode / Action | What it Does |
| :---: | :--- | :--- |
| <kbd>Space</kbd> | **Leader Key** | Summons the **Which-Key** discovery menu with all available namespaces (`Find`, `Buffers`, `Search`, `Windows`). |
| <kbd>:</kbd> | **Command Mode** | Opens the floating bottom command line for typing Vim commands (`:tabnew`, `:b`, `:q`, etc.). |
| <kbd>f</kbd> | **Hint Mode** | Overlays short 2-letter tags on all clickable links and buttons. Type the letters to click! |
| <kbd>Esc</kbd> | **Universal Reset** | **The panic button.** Closes any active picker, which-key, command prompt, or hint overlay, blurs text inputs, and instantly returns to `NORMAL` mode. |

---

## 🧠 2. The Mental Model

Conventional browsers force you into a mouse-driven paradigm of tabs, toolbars, and extension bars. Firefox Neovim translates browser objects directly into Neovim abstractions:

* **Tabs are Buffers:** You do not manage tabs horizontally across your screen. You navigate buffers using motions (`gt`, `gT`), buffer pickers (`<Space>fb`), or commands (`:b 2`, `:bd`).
* **Telescope / Snacks is the Universal Picker:** Whether searching open buffers, browsing history, finding bookmarks, or checking downloads, you interact with **one consistent, transient fuzzy finder**.
* **Zero Chrome by Default:** When reading or working, 100% of your screen is dedicated to the web page. No permanent tab strips, URL bars, or sidebars clutter your small display.
* **Transient Overlays:** Interfaces appear only when explicitly summoned, execute your command, and disappear instantaneously with zero animated delays.

---

## ⌨️ 3. Complete Keyboard Cheatsheet

### 🧭 Page Navigation & Motions (`NORMAL` Mode)

| Keybinding | Action | Neovim Equivalent |
| :--- | :--- | :--- |
| <kbd>j</kbd> | Scroll down by 70px | Line down (`j`) |
| <kbd>k</kbd> | Scroll up by 70px | Line up (`k`) |
| <kbd>d</kbd> | Scroll down by half a page | Half-page down (`Ctrl-d`) |
| <kbd>u</kbd> | Scroll up by half a page | Half-page up (`Ctrl-u`) |
| <kbd>g</kbd> <kbd>g</kbd> | Jump to the very top of the page | Top of file (`gg`) |
| <kbd>G</kbd> | Jump to the very bottom of the page | Bottom of file (`G`) |
| <kbd>r</kbd> | Reload current page | Buffer reload |
| <kbd>R</kbd> | Hard reload (bypass browser cache) | Buffer force reload |
| <kbd>y</kbd> <kbd>y</kbd> | Yank current page URL to system clipboard | Yank line (`yy`) |
| <kbd>i</kbd> | Enter `INSERT` mode manually | Insert (`i`) |
| <kbd>v</kbd> | Enter `VISUAL` mode (caret selection) | Visual (`v`) |

#### 🔢 Using Counts:
Motions support numeric multipliers!
* Type `5j` → Scrolls down 5 steps (350px).
* Type `10k` → Scrolls up 10 steps (700px).
* Type `3d` → Scrolls down 1.5 viewport heights.

---

### 🗂️ Buffer & Tab Management

| Keybinding | Action | Description |
| :--- | :--- | :--- |
| <kbd>g</kbd> <kbd>t</kbd> | **Next Buffer** | Switch to the next open tab. |
| <kbd>g</kbd> <kbd>T</kbd> | **Previous Buffer** | Switch to the previous open tab. |
| <kbd>H</kbd> | **Back** | Navigate back in browser history. |
| <kbd>L</kbd> | **Forward** | Navigate forward in browser history. |
| <kbd>Space</kbd> <kbd>f</kbd> <kbd>b</kbd> | **Find Buffer** | Open the transient fuzzy Buffer Picker. |
| <kbd>Space</kbd> <kbd>b</kbd> <kbd>d</kbd> | **Delete Buffer** | Close the currently active tab. |
| <kbd>Space</kbd> <kbd>b</kbd> <kbd>u</kbd> | **Restore Buffer** | Reopen the last closed tab/buffer (`:tabrestore`). |
| <kbd>Space</kbd> <kbd>b</kbd> <kbd>P</kbd> | **Pin Buffer** | Toggle pin state on the active buffer (`:pin`). |
| <kbd>Space</kbd> <kbd>b</kbd> <kbd>m</kbd> | **Mute Buffer** | Toggle audio mute on the active buffer (`:mute`). |
| <kbd>Space</kbd> <kbd>b</kbd> <kbd>y</kbd> | **Duplicate Buffer**| Duplicate the current buffer (`:dup`). |
| <kbd>Space</kbd> <kbd>b</kbd> <kbd>h</kbd> | **Hide Buffer** | Hide the background buffer from view without closing it. |
| <kbd>Space</kbd> <kbd>b</kbd> <kbd>c</kbd> | **New Buffer** | Open a fresh new tab buffer (`about:newtab`). |

---

### 🎯 Link Hint Mode (<kbd>f</kbd>)

1. Press <kbd>f</kbd> anywhere on a webpage.
2. High-contrast yellow labels will appear over every visible link, button, and input on your screen.
3. Type the two letters shown on your target (e.g. `aa`, `sd`, `jk`):
   * If the target is a link or button, it is immediately clicked.
   * If the target is an input field, it is clicked, focused, and the browser **automatically enters `INSERT` mode**.
4. Press <kbd>Esc</kbd> at any time to cancel hint mode.

---

### ✍️ Insert Mode Safety (<kbd>i</kbd> and Form Fields)

Whenever you click or navigate into an `<input>`, `<textarea>`, or rich web editor (Monaco, GitHub comments, Google Docs, Notion, CodeMirror):
* The browser **automatically switches to `INSERT` mode**.
* All single-key commands (`j`, `k`, `f`, `d`, `/`, etc.) are completely suspended so you can type normally.
* Press <kbd>Esc</kbd> or <kbd>Ctrl+[</kbd> to blur the text box and return to `NORMAL` mode.

---

## 🚀 4. The Leader Key (<kbd>Space</kbd>) & Which-Key Guide

Pressing <kbd>Space</kbd> in `NORMAL` mode summons the **Which-Key** progressive disclosure overlay at the bottom of the screen.

```text
┌─────────────────────────────────────────────────────────────┐
│ Which-Key: <leader>                                         │
│                                                             │
│  [f] +Find        [b] +Buffer       [s] +Search             │
│  [w] +Window      [q] +Quit                                 │
└─────────────────────────────────────────────────────────────┘
```

You can type the next letter to open a sub-namespace:

### 🔍 `<leader>f` (Find Namespace)
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>b</kbd> → **Find Buffer:** Fuzzy picker across all open tabs.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>h</kbd> → **Find History:** Fuzzy picker across your browsing history.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>m</kbd> → **Find Bookmarks:** Fuzzy picker across all saved bookmarks.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>d</kbd> → **Find Downloads:** Inspect and open downloaded files.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>c</kbd> → **Find Commands:** Searchable picker of all available commands.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>f</kbd> → **Find Web / URL:** Quick launcher to type a URL or web search.

### 📦 `<leader>b` (Buffer Namespace)
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>b</kbd> → Open Buffer Picker.
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>d</kbd> → Close active buffer (`:bdelete`).
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>n</kbd> → Next buffer (`gt`).
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>p</kbd> → Previous buffer (`gT`).
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>h</kbd> → Hide background buffer.
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>c</kbd> → Create new buffer (`:tabnew`).

### 🔎 `<leader>s` (Search Namespace)
* <kbd>Space</kbd> <kbd>s</kbd> <kbd>p</kbd> → Page search.
* <kbd>Space</kbd> <kbd>s</kbd> <kbd>g</kbd> → Web search prompt.
* <kbd>Space</kbd> <kbd>s</kbd> <kbd>i</kbd> → **System Info:** Queries host Linux OS, kernel, and Hyprland compositor info via Native Messaging.

---

## 💻 5. Command Mode (`:`) Reference

Press <kbd>:</kbd> in `NORMAL` mode to open the floating command prompt at the bottom of the screen.

### Core Commands

| Command | Aliases | Description | Example Usage |
| :--- | :--- | :--- | :--- |
| `:tabnew [url]` | `:tnew`, `:e`, `:open` | Open a new tab (or load a URL). | `:tabnew https://github.com` |
| `:tabclose` | `:bd`, `:bdelete`, `:q` | Close the current buffer. | `:tabclose` or `:bd` |
| `:tabnext` | `:bn`, `:bnext` | Switch to the next buffer. | `:tabnext` or `:bn` |
| `:tabprevious` | `:bp`, `:bprev` | Switch to the previous buffer. | `:tabprevious` or `:bp` |
| `:tabduplicate`| `:dup` | Duplicate the current buffer. | `:dup` |
| `:tabhide` | `:hide` | Hide background buffer from the tabstrip. | `:tabhide` |
| `:buffers` | `:ls`, `:b` | Open the Buffer Picker. | `:buffers` or `:ls` |
| `:history` | `:hist` | Open the History Picker. | `:history` |
| `:bookmarks` | `:bm` | Open the Bookmarks Picker. | `:bookmarks` |
| `:downloads` | `:dl` | Open the Downloads Picker. | `:downloads` |
| `:reload` | `:r` | Reload current page. | `:reload` or `:r` |
| `:reloadhard` | `:r!` | Hard reload bypassing cache. | `:reloadhard` or `:r!` |
| `:sysinfo` | `:info` | Query host kernel, distro, and Hyprland desktop info. | `:sysinfo` |

### Command Mode Superpowers
* **Autocompletion:** Type a partial command (e.g. `:tab`) and press <kbd>Tab</kbd> to autocomplete.
* **History Recall:** Use <kbd>↑</kbd> (Up Arrow) and <kbd>↓</kbd> (Down Arrow) to cycle through previous commands.
* **Instant Escape:** Hit <kbd>Esc</kbd> to dismiss the command bar without running anything.

---

## 🔍 6. How to Use the Universal Fuzzy Picker

When you summon a picker (such as `<Space>fb` for buffers or `<Space>fh` for history):

```text
┌─────────────────────────────────────────────────────────────┐
│ BUFFERS                                            3 / 5    │
├─────────────────────────────────────────────────────────────┤
│ > arch                                                      │
├─────────────────────────────────────────────────────────────┤
│  1  Arch Linux — Documentation                              │
│  2  Arch Wiki — Hyprland Guide                              │
│  3  Arch Linux Forums                                       │
└─────────────────────────────────────────────────────────────┘
```

1. **Type to Filter:** Start typing. The picker uses fuzzy substring and subsequence matching.
2. **Navigate Results:**
   * Press <kbd>↓</kbd> or <kbd>Ctrl+j</kbd> or <kbd>Ctrl+n</kbd> to move down.
   * Press <kbd>↑</kbd> or <kbd>Ctrl+k</kbd> or <kbd>Ctrl+p</kbd> to move up.
3. **Select / Open:** Hit <kbd>Enter</kbd> to switch to or open the selected item.
4. **Dismiss:** Press <kbd>Esc</kbd> or click outside the picker window.

---

## 🐧 7. Linux & Hyprland Integration (Native Bridge)

Your browser includes a native Python daemon ([`bridge.py`](file:///home/test/Work/firefox-neovim/native/host/bridge.py)) installed at `~/.mozilla/native-messaging-hosts/neovim_bridge.json`.

* **Hyprland Workspace Inspection:** The extension can query running Hyprland workspaces and active window geometries via `hyprctl`.
* **Desktop Notifications:** Commands can dispatch native desktop notifications using `notify-send`.
* **Sandboxed Security:** Host shell commands can never be triggered by website JavaScript. All native actions require user-initiated extension commands passing through a strict allowlist.

---

## 🎨 8. Customization & Settings

Configuration files are located in [`/home/test/Work/firefox-neovim/`](file:///home/test/Work/firefox-neovim/):

### Changing Scroll Speed & Leader Key
Edit [`extension/config/settings.js`](file:///home/test/Work/firefox-neovim/extension/config/settings.js):
```javascript
window.NeovimSettings = {
    leaderKey: " ",       // Change to any key you prefer
    scrollStep: 70,       // Number of pixels per j/k scroll
    smoothScroll: false,  // Set to true if you prefer smooth animation
    ...
};
```

### Adding New Keybindings
Edit [`extension/config/keymaps.js`](file:///home/test/Work/firefox-neovim/extension/config/keymaps.js):
Add bindings to `NORMAL` or under any `<leader>` sub-namespace dictionary.

### Customizing Chrome Styling
Edit [`firefox/userChrome.css`](file:///home/test/Work/firefox-neovim/firefox/userChrome.css) to change colors, border radius, or transparency levels.

---

## ❓ 9. Troubleshooting & FAQ

### Q1: I pressed a key and nothing happened.
* **Check your active context:** Are you focused inside a search bar or text input? In `INSERT` mode, hotkeys are disabled so you can type. Press <kbd>Esc</kbd> to return to `NORMAL` mode.
* **Are you on a privileged Firefox page?** Pages like `about:config`, `about:addons`, and `addons.mozilla.org` are protected by Gecko's internal security sandbox; content scripts cannot run there. Use standard Firefox shortcuts or open a regular web page.

### Q2: How do I re-install or update?
Simply run:
```bash
/home/test/Work/firefox-neovim/install/setup.sh
```

### Q3: How do I launch Firefox with the Neovim profile?
```bash
firefox --profile ~/.mozilla/firefox/neovim-profile
```
Or run it with automated reloading during development:
```bash
cd /home/test/Work/firefox-neovim
npx web-ext run --source-dir extension --firefox-profile ~/.mozilla/firefox/neovim-profile --keep-profile-changes
```

