# 🦊 Firefox Neovim Environment

> **A keyboard-first Firefox operating environment modeled after the interaction architecture and muscle memory of LazyVim on Linux/Hyprland.**

[![Platform](https://img.shields.io/badge/Platform-Arch%20%7C%20Hyprland%20%7C%20Wayland-blue)]()
[![Theme](https://img.shields.io/badge/Theme-Catppuccin%20Mocha-mauve)]()

---

> Canonical shipping extension: `extension/` v1.0.1 (MV2 today; MV3
> migration scheduled). Test status: ~8 criteria genuinely asserted,
> ~17 inferred from one grep, ~19 screenshot-checked without state
> assertions, rest untested — see [`../STATUS.md`](../STATUS.md).

## 🌟 Highlights

* **Minimal Zero-Chrome by Default:** Eliminates horizontal tab bars and bloated navigation toolbars via `userChrome.css`. 100% of your screen space belongs to web content.
* **Modal State Machine:** Strict modal separation (`NORMAL`, `INSERT`, `VISUAL`, `HINT`, `COMMAND`, `LEADER`).
* **Universal Transient Picker (Snacks / Telescope model):** Reusable fuzzy finder for open buffers (`<Space>fb`), browsing history (`<Space>fh`), bookmarks (`<Space>fm`), downloads (`<Space>fd`), and commands (`<Space>fc`).
* **Which-Key Progressive Disclosure:** Pressing `<Space>` presents a floating Catppuccin overlay revealing available namespaces.
* **Instant Link Hints (<kbd>f</kbd>):** Fast viewport query assigning two-letter alphanumeric tags.
* **Native Hyprland Bridge:** Native messaging daemon (`bridge.py`) connecting browser commands to Hyprland IPC (`hyprctl`) and desktop notifications.
* **Closed Shadow DOM:** All extension overlays live in closed Shadow DOMs, ensuring website CSS never distorts custom UI.
* **Universal Escape Reset:** Pressing <kbd>Esc</kbd> from any modal state, picker, or overlay safely restores clean `NORMAL` browsing.

---

## 📁 Repository Structure

```text
firefox-neovim/
├── README.md                          <- Project overview & quick start
├── docs/
│   └── USER_GUIDE.md                  <- Complete user manual & cheatsheet
├── extension/
│   ├── manifest.json                  <- WebExtension manifest
│   ├── config/
│   │   ├── settings.js                <- Scroll speeds, leader key, Catppuccin palette
│   │   ├── keymaps.js                 <- Normal mappings & Leader trie definitions
│   │   └── commands.js                <- Command registry & metadata
│   ├── ui/
│   │   ├── picker.js                  <- Universal closed Shadow DOM fuzzy picker
│   │   ├── which_key.js               <- Which-key progressive disclosure overlay
│   │   ├── command.js                 <- Bottom command bar prompt (':')
│   │   └── notifications.js           <- Transient Catppuccin toast notifications
│   ├── content/
│   │   ├── input.js                   <- Master capture-phase keyboard listener
│   │   ├── modes.js                   <- Central mode manager & action dispatcher
│   │   ├── hints.js                   <- Link hint overlay engine ('f')
│   │   ├── page_navigation.js         <- Scrolling, motions, counts ('5j')
│   │   └── selection.js               <- Visual mode caret & text selection
│   ├── background/
│   │   ├── main.js                    <- Message router & commands coordinator
│   │   ├── tabs.js                    <- Buffer lifecycle & tabHide management
│   │   ├── history.js                 <- Browsing history queries
│   │   ├── bookmarks.js               <- Bookmarks management
│   │   ├── downloads.js               <- Download queries & openers
│   │   ├── commands.js                <- Command execution engine
│   │   └── native.js                  <- Native messaging bridge client
├── firefox/
│   ├── userChrome.css                 <- Zero-chrome / tabbar collapse styling
│   ├── userContent.css                <- about:blank styling
│   └── user.js                        <- Core Firefox engine customizations
├── native/
│   └── host/
│       ├── bridge.py                  <- Python stdio native bridge for Hyprland IPC
│       └── neovim_bridge.json         <- Native messaging host manifest
├── install/
│   └── setup.sh                       <- 1-click automated installation script
└── tests/
    ├── test_page.html                 <- Interactive DOM acceptance testbed
    ├── test_acceptance.py             <- Automated test runner
    ├── acceptance_results.json        <- Recorded results (see ../../STATUS.md for honest status)
    └── screenshots/                   <- Local captures, kept on PC (gitignored)
```

---

## 🚀 Quick Installation

Run the 1-click installer:
```bash
bash install/setup.sh
```

Then launch Firefox using the customized profile:
```bash
firefox --profile ~/.mozilla/firefox/neovim-profile
```
Or run directly with auto-reload for development:
```bash
npx web-ext run --source-dir ./extension --firefox-profile ~/.mozilla/firefox/neovim-profile --keep-profile-changes
```

For the complete keybinding reference and commands manual, see [USER_GUIDE.md](docs/USER_GUIDE.md).
