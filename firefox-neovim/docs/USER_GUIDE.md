# 📖 Firefox Neovim Environment: The Complete User Manual

> **"Neovim is the interface. Firefox is the rendering engine."**

Welcome to your custom keyboard-first, zero-chrome Firefox operating environment modeled after **LazyVim**. This guide contains everything you need to navigate, manage buffers, search, and customize your browser without ever reaching for a mouse.

---

## ⚡ 1. The 30-Second Quick Start

### 🚀 How to Launch Firefox Neovim
You can launch Firefox Neovim instantly anywhere across your Omarchy desktop:

| Method | Shortcut / Command | Description |
| :--- | :--- | :--- |
| **Global Hotkey** | <kbd>SUPER</kbd> + <kbd>N</kbd> | Focuses the running instance or launches Firefox Neovim instantly. |
| **Terminal** | `firefox-neovim [url]` | Launches with a specific URL or opens the default LazyVim NewTab dashboard. |
| **App Launcher (Rofi)** | <kbd>SUPER</kbd> + <kbd>Space</kbd> → `Firefox Neovim` | Select from your Omarchy desktop application menu. |

### 🔑 The Four Master Keys
Whenever you are inside Firefox, keep these **four master keys** in mind:

| Key | Mode / Action | What it Does |
| :---: | :--- | :--- |
| <kbd>Space</kbd> | **Leader Key** | Summons the **Which-Key** discovery menu with all available namespaces (`Find`, `Buffers`, `Search`, `Theme`, `Windows`). |
| <kbd>:</kbd> | **Command Mode** | Opens the floating bottom command line for typing Vim commands (`:tabnew`, `:b`, `:theme`, `:q`, etc.). |
| <kbd>f</kbd> | **Hint Mode** | Overlays short 2-letter tags on all clickable links and buttons. Type the letters to click! |
| <kbd>Esc</kbd> (or <kbd>Ctrl</kbd>+<kbd>[</kbd>) | **Universal Reset** | **The panic button.** Closes any active picker, which-key, command prompt, or hint overlay, blurs text inputs, and instantly returns to `NORMAL` mode. |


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
| <kbd>i</kbd> / <kbd>I</kbd> | Enter `PASSTHROUGH` mode (keys go to the website; see below) | — |
| <kbd>v</kbd> | Enter `VISUAL` mode (shows `-- VISUAL --`; no visual motions are bound yet) | Visual (`v`) |

`INSERT` mode has no key of its own: it starts automatically when a text field gets focus (see the Insert Mode section below).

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
| <kbd>Space</kbd> <kbd>q</kbd> <kbd>q</kbd> | **Close Buffer** | Close the currently active tab (same as <kbd>Space</kbd> <kbd>b</kbd> <kbd>d</kbd>). |

---

### 🎯 Link Hint Mode (<kbd>f</kbd>)

1. Press <kbd>f</kbd> anywhere on a webpage.
2. High-contrast yellow labels will appear over every visible link, button, and input on your screen.
3. Type the two letters shown on your target (e.g. `aa`, `sd`, `jk`):
   * If the target is a link or button, it is immediately clicked.
   * If the target is an input field, it is clicked, focused, and the browser **automatically enters `INSERT` mode**.
4. Press <kbd>Esc</kbd> at any time to cancel hint mode.

---

### ✍️ Insert Mode & Passthrough Mode (<kbd>i</kbd>, YouTube & Web Apps)

Firefox Neovim provides two dedicated modes to prevent hotkey conflicts with web apps:

1. **Auto `INSERT` Mode (Form Fields):**
   * Whenever you click or navigate into an `<input>`, `<textarea>`, or rich web editor (Monaco, GitHub comments, Google Docs, Notion, CodeMirror), the browser **automatically switches to `INSERT` mode**.
   * Single-key commands (`j`, `k`, `f`, `d`, `/`, etc.) are suspended so you can type freely.
   * Press <kbd>Esc</kbd> to blur the input and return to `NORMAL` mode.

2. **`PASSTHROUGH` Mode (YouTube, Figma, Web Games, Discord):**
   * Websites like **YouTube** have their own native keyboard shortcuts (`k` to play/pause, `j`/`l` to seek 10s, `f` for fullscreen, `m` to mute, `c` for captions).
   * Press <kbd>i</kbd> or <kbd>I</kbd> in `NORMAL` mode on any webpage to enter **`-- PASSTHROUGH --`**.
   * The status badge at the bottom left will indicate `-- PASSTHROUGH (Esc to exit) --`.
   * All keyboard events pass directly and untouched to the underlying website.
   * Press <kbd>Esc</kbd> at any time to exit passthrough and regain full Neovim control.


---

## 🚀 4. The Leader Key (<kbd>Space</kbd>) & Which-Key Guide

Pressing <kbd>Space</kbd> in `NORMAL` mode summons the **Which-Key** progressive disclosure overlay at the bottom of the screen.

```text
┌─────────────────────────────────────────────────────────────┐
│ Which-Key: <leader>                                         │
│                                                             │
│  [f] +Find        [b] +Buffer       [s] +Search             │
│  [t] +Theme       [w] +Window       [q] +Quit               │
└─────────────────────────────────────────────────────────────┘
```

You can type the next letter to open a sub-namespace:

### 🔍 `<leader>f` (Find Namespace)
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>b</kbd> → **Find Buffer:** Fuzzy picker across all open tabs.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>h</kbd> → **Find History:** Fuzzy picker across your browsing history.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>m</kbd> → **Find Bookmarks:** Fuzzy picker across all saved bookmarks.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>d</kbd> → **Find Downloads:** Inspect and open downloaded files.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>c</kbd> → **Find Commands:** Searchable picker of all available commands.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>t</kbd> → **Find Theme:** Fuzzy picker for all installed Omarchy themes.
* <kbd>Space</kbd> <kbd>f</kbd> <kbd>f</kbd> → **Find Web / URL:** Quick launcher to type a URL or web search.

### 📦 `<leader>b` (Buffer Namespace)
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>b</kbd> → Open Buffer Picker.
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>d</kbd> → Close active buffer (`:bdelete`).
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>n</kbd> → Next buffer (`gt`).
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>p</kbd> → Previous buffer (`gT`).
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>h</kbd> → Hide background buffer.
* <kbd>Space</kbd> <kbd>b</kbd> <kbd>c</kbd> → Create new buffer (`:tabnew`).

### 🎨 `<leader>t` (Theme Namespace)
* <kbd>Space</kbd> <kbd>t</kbd> <kbd>s</kbd> → **Select Theme:** Summon interactive fuzzy picker with live switching across all Omarchy themes.
* <kbd>Space</kbd> <kbd>t</kbd> <kbd>c</kbd> → **Current Theme:** Display banner and desktop notification with the active theme and color palette.

### 🔎 `<leader>s` (Search Namespace)
* <kbd>Space</kbd> <kbd>s</kbd> <kbd>p</kbd> → Page search. *(Mapped, but not implemented yet: nothing happens. The same applies to <kbd>/</kbd> in `NORMAL` mode.)*
* <kbd>Space</kbd> <kbd>s</kbd> <kbd>g</kbd> → Web search prompt.
* <kbd>Space</kbd> <kbd>s</kbd> <kbd>i</kbd> → **System Info:** Queries host Linux OS, kernel, and Hyprland compositor info via Native Messaging.

### 🪟 `<leader>w` (Window Namespace)
* <kbd>Space</kbd> <kbd>w</kbd> <kbd>c</kbd> → Close window. *(Mapped, but not implemented yet: nothing happens.)*
* <kbd>Space</kbd> <kbd>w</kbd> <kbd>n</kbd> → New window. *(Mapped, but not implemented yet: nothing happens.)*

### 🚪 `<leader>q` (Quit Namespace)
* <kbd>Space</kbd> <kbd>q</kbd> <kbd>q</kbd> → Close the current buffer.

---

## 💻 5. Command Mode (`:`) Reference

Press <kbd>:</kbd> in `NORMAL` mode to open the floating command prompt at the bottom of the screen.

### Core Commands

| Command | Aliases | Description | Example Usage |
| :--- | :--- | :--- | :--- |
| `:tabnew [url]` | `:tnew`, `:e`, `:open` | Open a new tab (or load a URL). | `:tabnew https://github.com` |
| `:tabclose` | `:bd`, `:bdelete`, `:q`, `:q!` | Close the current buffer. | `:tabclose` or `:bd` |
| `:tabnext` | `:bn`, `:bnext` | Switch to the next buffer. | `:tabnext` or `:bn` |
| `:tabprevious` | `:bp`, `:bprev` | Switch to the previous buffer. | `:tabprevious` or `:bp` |
| `:tabduplicate`| `:dup` | Duplicate the current buffer. | `:dup` |
| `:tabhide` | `:hide` | Hide background buffer from the tabstrip. | `:tabhide` |
| `:tabrestore` | `:restore`, `:undo`, `:u` | Reopen the last closed buffer. | `:tabrestore` |
| `:buffers` | `:ls`, `:b` | Open the Buffer Picker. | `:buffers` or `:ls` |
| `:b <n\|text>` | — | Switch straight to a buffer by number, or to the first one whose title or URL contains the text. | `:b 2` or `:b github` |
| `:back` | `:ba` | Navigate back in history. | `:back` |
| `:forward` | `:fo`, `:fwd` | Navigate forward in history. | `:forward` |
| `:pin` | `:togglepin` | Toggle pin on the current buffer. | `:pin` |
| `:mute` | `:togglemute` | Toggle audio mute on the current buffer. | `:mute` |
| `:theme [name]`| `:colorscheme`, `:colors` | Switch Omarchy theme or open picker. | `:theme tokyo-night` |
| `:history` | `:hist` | Open the History Picker. | `:history` |
| `:bookmarks` | `:bm` | Open the Bookmarks Picker. | `:bookmarks` |
| `:downloads` | `:dl` | Open the Downloads Picker. | `:downloads` |
| `:download [url]` | `:dlurl`, `:dl [url]` | Download the given URL; with no URL, open the Downloads Picker. | `:download https://example.com/file.pdf` |
| `:reload` | `:r` | Reload current page. | `:reload` or `:r` |
| `:reload!` | `:r!` | Hard reload bypassing cache. | `:reload!` or `:r!` |
| `:containers` | `:context` | Open the container picker for a new buffer. | `:containers` |
| `:sysinfo` | `:info` | Query host kernel, distro, and Hyprland desktop info. | `:sysinfo` |
| `:help` | `:h` | Open the Which-Key guide. | `:help` |

### Command Mode Superpowers
* **Autocompletion:** Type a partial command (e.g. `:th` or `:tab`) and press <kbd>Tab</kbd> to autocomplete.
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

## 🎨 8. Omarchy Dynamic Theme Awareness

Firefox Neovim is fully integrated with Omarchy's system-wide theming engine:

```text
┌─────────────────────────────────────────────────────────────┐
│ OMARCHY THEMES                                     33 / 33  │
├─────────────────────────────────────────────────────────────┤
│ > tokyo                                                     │
├─────────────────────────────────────────────────────────────┤
│  1  Tokyo Night                        Omarchy Theme        │
└─────────────────────────────────────────────────────────────┘
```

### Changing Themes
You can change the active theme without ever leaving the keyboard:
1. **Interactive Theme Picker:** Press <kbd>Space</kbd> <kbd>t</kbd> <kbd>s</kbd> (or <kbd>Space</kbd> <kbd>f</kbd> <kbd>t</kbd>) to summon the fuzzy theme selector. Filter for your favorite theme (e.g. `Gruvbox`, `Tokyo Night`, `Nord`, `Catppuccin`, `Everforest`) and hit <kbd>Enter</kbd>.
2. **Ex-Command:** Run `:theme <name>` or `:colorscheme <name>` (e.g., `:theme tokyo-night`).
3. **Desktop CLI:** Run `omarchy theme set <name>` from any terminal.

### Live Hot-Reload Architecture
* **Zero Browser Restarts:** Color palette updates are broadcast live across all tabs, overlays, and the NewTab dashboard via the native messaging daemon within milliseconds.
* **Persistent Chrome Styling:** Omarchy compiles `~/.config/omarchy/themed/firefox-userChrome.css.tpl` to `~/.local/state/omarchy/current/theme/firefox-userChrome.css` on every theme change.
* **Event Automation Hook:** `~/.config/omarchy/hooks/theme-set.d/firefox-theme.sh` automatically updates the browser's profile chrome styling whenever a theme is applied.

---

## ⚙️ 9. Customization & Settings

Configuration files are located in your installation directory (`~/.local/share/firefox-neovim/` or the source repository):

### Changing Scroll Speed & Leader Key
Edit `extension/config/settings.js`:
```javascript
window.NeovimSettings = {
    leaderKey: " ",       // Leader key (default: space)
    scrollStep: 70,       // Number of pixels per j/k scroll
    smoothScroll: false,  // Set to true if you prefer smooth animation
    themeSync: true,      // Automatically sync with Omarchy desktop theme
    themePollInterval: 3000 // Polling fallback interval in ms
};
```

### Adding New Keybindings
Edit `extension/config/keymaps.js`:
Add bindings to the `NORMAL` table or under a namespace of the `LEADER` table. Each leaf names an `action` that `dispatchAction` in `extension/content/modes.js` handles, plus a `desc` shown by Which-Key:
```javascript
// Example: <leader>bD as a second "close buffer" binding
LEADER: {
    "b": {
        name: "+Buffer",
        // ...existing entries...
        "D": { action: "CLOSE_BUFFER", desc: "Close buffer" }
    }
}
```
A brand-new action also needs a `case` in `dispatchAction`; unknown actions only log `Unhandled action` to the console.

### Customizing Chrome Styling
Edit `firefox/userChrome.css` (or `omarchy/themed/firefox-userChrome.css.tpl`) to customize font sizes, tabs, border radius, or transparency levels.

---

## 👥 10. Dual Profile Architecture (Normal Firefox vs. Firefox Neovim)

A key design requirement is **zero interference** with your regular browsing workflow. Firefox Neovim achieves complete isolation through Firefox's multi-profile architecture:

```text
~/.mozilla/firefox/
├── profiles.ini
├── <hash>.default-release/       <--- NORMAL FIREFOX (Untouched)
│   ├── places.sqlite             (Your personal bookmarks & history)
│   ├── cookies.sqlite            (Your existing web logins & sessions)
│   └── extensions/               (Your regular Firefox extensions)
│
└── neovim-profile/               <--- FIREFOX NEOVIM (Dedicated)
    ├── chrome/
    │   ├── userChrome.css        (Zero-chrome Neovim UI styling)
    │   └── userContent.css       (Dark theme web styling)
    ├── user.js                   (Performance & keyboard tweaks)
    └── extensions/               (Firefox Neovim extension)
```

### How Coexistence Works:
1. **Normal Firefox stays 100% normal:** Opening Firefox from your browser dock, running `firefox` in terminal, or clicking links in Slack/Discord uses your standard default profile. It retains all normal toolbars, tabs, address bar, bookmarks, logins, and settings.
2. **Firefox Neovim is completely isolated:** Running `firefox-neovim` or pressing <kbd>SUPER</kbd> + <kbd>N</kbd> launches the dedicated `neovim-profile`.
3. **Simultaneous Execution:** Both profiles can run at the exact same time without profile locking errors or cookie collisions.

---

## 🎁 11. Installing on a Friend's Machine (Omarchy Turnkey Setup)

Since your friend also uses **Omarchy**, the installation process is identical, automated, and takes less than 30 seconds.

### 📦 What to Give Him
You only need to give him **one file**:
* **Distribution Archive:** [`dist/firefox-neovim-dist.tar.gz`](file:///home/test/Work/firefox-neovim/dist/firefox-neovim-dist.tar.gz) (~88 KB)

*(Alternatively, if you host this in a git repository, you can simply share the repo link with him.)*

### 🛠️ Prerequisites on His Machine
* **Omarchy Linux** (already installed).
* **Firefox** (standard pre-installed package).
* **Python 3** (version 3.11+ with standard `tomllib`).
* **Node.js / web-ext** (standard on Omarchy via `mise` or system packages).

### 🚀 Setup Instructions for Your Friend
Send your friend these exact instructions:

1. **Extract the archive:**
   ```bash
   tar -xzf firefox-neovim-dist.tar.gz
   cd firefox-neovim
   ```

2. **Run the 1-command installer:**
   ```bash
   ./install.sh
   ```

### 🪄 What the Installer Does Automatically
The installer executes non-destructively:
* ✅ Deploys the portable runtime into `~/.local/share/firefox-neovim/`.
* ✅ Registers the native messaging host manifest into `~/.mozilla/native-messaging-hosts/neovim_bridge.json`.
* ✅ Registers `neovim-profile` inside `~/.mozilla/firefox/profiles.ini` **without modifying his default profile**.
* ✅ Installs the Omarchy theme template to `~/.config/omarchy/themed/firefox-userChrome.css.tpl`.
* ✅ Installs the theme-switch hook to `~/.config/omarchy/hooks/theme-set.d/firefox-theme.sh` and syncs his active Omarchy theme.
* ✅ Installs the launcher to `~/.local/bin/firefox-neovim`.
* ✅ Creates the desktop entry `~/.local/share/applications/firefox-neovim.desktop` (making it immediately searchable in the Rofi app menu).
* ✅ Appends the `SUPER + N` hotkey into `~/.config/hypr/bindings.lua` and reloads Hyprland automatically (`hyprctl reload`).

### ✅ Verification Checklist for Your Friend
Once the installer finishes, your friend can verify everything works:
1. **Launch:** Press <kbd>SUPER</kbd> + <kbd>N</kbd> (or type `firefox-neovim` in any terminal).
2. **Which-Key:** Press <kbd>Space</kbd> to see the LazyVim-style menu.
3. **Themes:** Press <kbd>Space</kbd> <kbd>t</kbd> <kbd>s</kbd> to open the fuzzy theme picker and switch themes.
4. **Link Hints:** Open any website (e.g. `https://news.ycombinator.com`) and press <kbd>f</kbd> to click links.
5. **Check Normal Firefox:** Launch regular Firefox from the app menu; verify his normal tabs, bookmarks, and UI are completely untouched.

---

## ❓ 12. Troubleshooting & FAQ

### Q1: I pressed a key and nothing happened.
* **Check your active mode:** Are you focused inside a search bar or text input? In `INSERT` mode, single-letter hotkeys are suspended so you can type freely. Press <kbd>Esc</kbd> to return to `NORMAL` mode.
* **Are you on a privileged Firefox page?** Pages like `about:config`, `about:addons`, and `addons.mozilla.org` are protected by Gecko's internal security sandbox; content scripts cannot run there. Open a regular web page.

### Q2: "Firefox is already running, but is not responding"
* This happens if a previous instance was killed abruptly and left a stale lock file.
* The launcher script `firefox-neovim` automatically cleans up stale locks before launching. If launching manually, run:
  ```bash
  rm -f ~/.mozilla/firefox/neovim-profile/parent.lock ~/.mozilla/firefox/neovim-profile/.*lock
  ```

### Q3: <kbd>SUPER</kbd> + <kbd>N</kbd> doesn't launch Firefox Neovim.
* Ensure `~/.local/bin` is in your `$PATH`.
* Reload your Hyprland configuration manually by running `hyprctl reload` or logging out and back in.
* Check if `~/.config/hypr/bindings.lua` has any syntax errors by running `hyprctl configerrors`.

### Q4: How do I uninstall Firefox Neovim?
Simply remove the created files:
```bash
rm -rf ~/.local/share/firefox-neovim ~/.mozilla/firefox/neovim-profile ~/.local/bin/firefox-neovim
rm -f ~/.mozilla/native-messaging-hosts/neovim_bridge.json ~/.local/share/applications/firefox-neovim.desktop
rm -f ~/.config/omarchy/themed/firefox-userChrome.css.tpl ~/.config/omarchy/hooks/theme-set.d/firefox-theme.sh
# Remove the SUPER + N line from ~/.config/hypr/bindings.lua
```
Your standard Firefox profile will remain 100% intact.


