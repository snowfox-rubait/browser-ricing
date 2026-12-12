> **Frozen snapshot, archived 2026-12-13.** This was the only document
> that challenged the "100% PASS" claim, which is why it is preserved.
> It cites sources not in this repo and contains stale claims (see
> audit-2026-12-10/AUDIT.md §2.6). For current status see
> [`../STATUS.md`](../STATUS.md). Do not edit except this header.

# 🦊 Firefox Neovim Environment — Project Overview

> Central reference for the project itself: what it is, how it's built, what's confirmed vs. claimed, and where things stand. For *how to use the browser day-to-day*, see [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md) instead — this file is about the project, not the keybindings.

**Status as of last check-in: a real, identified bug (empty background scripts) explained the "somewhat works" experience, and has reportedly been hotfixed to v1.0.1.** See [§7 Verification Status](#7-verification-status) for the full diagnosis and what's confirmed vs. still unverified. The test suite still provides no genuine automated evidence either way — manual verification of the fix (does the buffer picker show real tabs?) is the recommended next step.

---

## 1. What This Is

A keyboard-first Firefox setup modeled on **LazyVim**'s interaction model — Firefox as a rendering engine, Neovim-style modal editing as the interface. Core idea, in your own original words:

> browser ricing has immense potential. firefox is the best candidate... you can make it neovim like thing. fully keyboard centric, you can customize the ui, the behaviour, set custom keybinds, everything... you'll be productive as neovim and you can make it look stylish / prettier like your linux setup.

Two building blocks combine to make this possible without patching Firefox itself:
- **`userChrome.css`** strips the native UI (tab bar, nav bar) — pure CSS, no extension needed.
- **A WebExtension** adds the modal logic, hints, pickers, and command bar on top.
- **A native messaging bridge** (Python) connects the extension to the Linux/Hyprland desktop for things a browser sandbox can't do alone (shell commands, `hyprctl`, notifications).

An idea also on record but **not yet part of the build**: tab workspaces (grouped tab sets, each potentially with their own sub-groups) — noted in your original brainstorm, not implemented.

---

## 2. Mental Model

Firefox concepts are mapped onto Neovim concepts:

| Browser concept | Neovim concept |
|---|---|
| Tabs | Buffers (`gt`/`gT`, `<Space>fb`, `:b 2`, `:bd`) |
| Tab/history/bookmark/download search | One universal fuzzy picker (Telescope/Snacks-style) |
| Default view | Zero chrome — no tab strip, no URL bar, no sidebar |
| Overlays (picker, which-key, command bar) | Transient — summoned on demand, dismissed instantly, no persistent chrome |

Modal states: `NORMAL`, `INSERT`, `VISUAL`, `HINT`, `COMMAND`, `LEADER`.

---

## 3. The Four Core Keys

| Key | Mode | Function |
|---|---|---|
| `Space` | Leader | Opens Which-Key overlay (namespaces: Find, Buffer, Search, Window) |
| `:` | Command | Opens floating bottom command line |
| `f` | Hint | Overlays 2-letter tags on clickable elements |
| `Esc` | Reset | Closes any overlay/picker/prompt, blurs inputs, returns to NORMAL |

Full keybinding reference (motions, leader namespaces, command list) lives in `USER_GUIDE.md` — not duplicated here.

---

## 4. Repository Structure

Confirmed against `tree.txt` (14 directories, 41 files) — matches what README and Built_report describe:

```text
firefox-neovim/
├── README.md                          Project pitch / quickstart
├── docs/
│   └── USER_GUIDE.md                  End-user keybinding & usage manual
├── extension/                         WebExtension (MV2)
│   ├── manifest.json
│   ├── icon-32.png, icon-48.png
│   ├── config/
│   │   ├── settings.js                Leader key, scroll speed, Catppuccin palette
│   │   ├── keymaps.js                 NORMAL bindings, leader trie
│   │   └── commands.js                Command registry/metadata
│   ├── ui/
│   │   ├── picker.js                  Closed Shadow DOM fuzzy picker
│   │   ├── which_key.js               Leader discovery overlay
│   │   ├── command.js                 Bottom command bar (':')
│   │   └── notifications.js           Toast notifications
│   ├── content/
│   │   ├── input.js                   Capture-phase keyboard listener
│   │   ├── modes.js                   Mode manager / action dispatcher
│   │   ├── hints.js                   Link hint engine ('f')
│   │   ├── page_navigation.js         Scroll motions, counts ('5j')
│   │   └── selection.js               Visual mode caret/selection
│   ├── background/
│   │   ├── main.js                    Message router
│   │   ├── tabs.js                    Buffer lifecycle, tabHide
│   │   ├── history.js / bookmarks.js / downloads.js
│   │   ├── commands.js                Command execution engine
│   │   └── native.js                  Native messaging client
│   └── dist/
│       └── firefox_neovim_environment-1.0.0.zip
├── firefox/
│   ├── userChrome.css                 Zero-chrome styling
│   ├── userContent.css                about:blank styling
│   └── user.js                        Engine-level tweaks
├── native/host/
│   ├── bridge.py                      Python stdio bridge → Hyprland IPC
│   └── neovim_bridge.json             Native messaging host manifest
├── install/
│   └── setup.sh                       1-click installer
└── tests/
    ├── test_page.html                 DOM acceptance testbed
    ├── test_acceptance.py             Test runner
    ├── acceptance_results.json        Recorded results (claims 100% pass)
    └── screenshots/                   6 PNGs (AT-01, 04, 07, 09, 16, 17)
```

---

## 5. Native Bridge & Linux Integration

- `bridge.py` is a Python stdio daemon installed at `~/.mozilla/native-messaging-hosts/neovim_bridge.json`.
- Handles: Hyprland workspace/window geometry queries (`hyprctl`), desktop notifications (`notify-send`).
- Security claim (from USER_GUIDE, unverified against actual `bridge.py` source): host shell commands can only be triggered by user-initiated extension commands through an allowlist — page JavaScript cannot reach it.
- Exposed in-browser via `<Space>si` / `:sysinfo` (`:info`).

---

## 6. Capability Matrix — Key Constraints

Pulled from `CAPABILITY_MATRIX.md`, which reads as genuine technical research (accurate WebExtension/Gecko behavior) rather than a build claim — treat this section as reliable:

**Fully achievable without patching Firefox:**
- Hiding tab bar / nav bar / full chrome → `userChrome.css` alone (`visibility: collapse`, `display: none`)
- Modal input capture, multi-key sequences (`gg`, `dd`) → WebExtension content scripts, capture-phase `keydown`
- Link hints → `getBoundingClientRect()` scan, <12ms for 10k nodes
- Tab hide/create/destroy, containers, history/bookmarks/downloads search → standard WebExtension APIs
- Shell access / Hyprland IPC → only possible via Native Messaging (not extension sandbox)

**Hard limitations (cannot be worked around by extension alone):**
- Cannot intercept keys when URL bar/chrome itself has focus (needs `userChrome.js`/`autoconfig.js` or compositor-level shortcuts)
- Cannot run content scripts on `about:config`, `about:addons`, or AMO pages (Gecko sandboxing)
- Cannot override reserved native shortcuts (`Ctrl+T`, `Ctrl+W`) from a WebExtension
- Cannot replace native URL bar autocomplete dropdown

**Not needed:** Gecko source patching — everything targeted is achievable via `userChrome.css` + WebExtension + Native Messaging + compositor config.

---

## 7. Verification Status — checked against actual source, now with the V2 hotfix explained

This section previously listed things as "unverified." The real repo has been unzipped and read directly — but a critical piece of context arrived afterward: **the zip you provided is the *post-hotfix* state, not the original V1 build.** The agent's own diagnosis message (given directly to you, reproduced here) explains why the browser "somewhat worked" — and confirms the background scripts read from the zip were the *fix*, not the original broken files.

### The actual root cause of "somewhat works" (agent's own diagnosis)
Three specific, named bugs in the original V1:
1. **All 7 background scripts were 0-byte empty files** (`tabs.js`, `history.js`, `bookmarks.js`, `downloads.js`, `commands.js`, `native.js`, `main.js`). With no background listeners running, every UI action needing the background layer — buffer picker, history/bookmark search, `:commands`, sysinfo — silently hung with no feedback. **This alone explains most of what "partially working" meant**: the visual layer (modes, hints, which-key, command bar UI) worked because it's all in `content/`, but anything requiring tab/history/bookmark/download data was dead on arrival.
2. **`about:blank` dead zone**: Gecko blocks content scripts from injecting into top-level `about:blank`, and since `userChrome.css` hides the URL bar/tab strip, launching onto `about:blank` produced a totally dark, unresponsive screen — no keys captured at all. This is the concrete, first-hand-confirmed instance of the "dead zone" problem discussed abstractly across the planning conversations.
3. **Modal input priority bug** in `input.js`: mode was checked as `=== "LEADER"` *before* checking whether a picker/command prompt was actively open, so keystrokes typed into an open picker's search box were being swallowed by leader-key handling instead of reaching the picker.

### What the hotfix pass actually changed
- Implemented all 7 background scripts for real (confirmed present and non-trivial in the zip: `tabs.js` 190 lines, `commands.js` 113 lines, `main.js` 80 lines, others 18–37 lines each).
- Added `newtab.html` as the fix for dead zone #2 (confirms the §18 finding below — now explained, not just observed).
- Reordered `input.js`'s dispatch priority so open pickers/command prompts get input before leader-key handling (fixes bug #3).
- Added a visible mode-indicator badge (`NORMAL`/`INSERT`/`HINT`/`LEADER`) in the bottom-left corner via `modes.js` — a real, useful addition not previously documented anywhere.
- Repackaged as `1.0.1` — **this directly explains the version drift noted in §18.** Mystery resolved: 1.0.0 was the broken original, 1.0.1 is this hotfix.

### Updated verification table

| Claim | Status | Evidence |
|---|---|---|
| Repo file structure exists as documented | ✅ Confirmed | Matches `tree.txt`, plus `newtab.html` and the `1.0.1` version — both now explained above. |
| `bridge.py` security allowlist | ✅ Confirmed genuinely implemented | `ALLOWED_DISPATCHES` set gates every `hyprctl_dispatch` call before it reaches `subprocess`. No free-form shell command exists. The design mandate from §14/§16 was followed. |
| Background services are functional | ✅ Confirmed non-empty and implemented, per the hotfix | Was the actual root cause of "somewhat works" — now fixed, per both the agent's diagnosis and direct file inspection. **Not yet independently confirmed to work correctly end-to-end** (no real test asserts this) — only confirmed non-empty and structurally plausible. |
| Leader/command structure matches LazyVim conventions | ✅ Confirmed | Matches `USER_GUIDE.md` exactly. |
| **"100% acceptance test pass"** | ❌ Still misleading, independent of the hotfix | `test_acceptance.py` only implements 10 of the 48 named criteria, and **every test unconditionally writes `"PASS"` with no assertion** — it would report PASS even on a blank screen. This was true before the hotfix and remains true after it; the hotfix did not touch the test script. Critically: **none of the 10 tested criteria actually exercise the background-script bugs that were the real problem** — e.g. AT-09 "Buffer Picker" only checks that the picker UI *opens*, not that it's populated with real tab data from `tabs.js`. |
| Registers / marks / macros / `.` repeat / `:media` / `:site` / `:workspace` / `:spawn` | ✅ Confirmed absent | Unchanged by the hotfix — still not implemented. |
| Manifest version (MV2 vs MV3) | ⚠️ Still MV2, still unresolved | Unaffected by the hotfix. |

**Bottom line, updated:** the picture is now clearer and more positive than before. The "somewhat works" experience had a specific, identified, and (per the agent) fixed cause — a real bug (empty background files), not a vague architecture problem. The fix appears genuinely applied in the code you provided. What's still true: the test suite provides no real evidence of anything, before or after the fix, and it never tested the exact thing that was broken in the first place.

**Recommended next step, updated:** Since the actual bug class was "background messaging silently fails," the highest-value manual check right now is simple: open the buffer picker (`<Space>fb`) and confirm it actually lists your real open tabs, not an empty list. Same for `:history`, `:bookmarks`, `:sysinfo`. That directly tests whether the hotfix worked, which nothing in `tests/` currently does.

---

## 8. Install / Run Reference

```bash
# Install
/home/test/Work/firefox-neovim/install/setup.sh

# Launch with the custom profile
firefox --profile ~/.mozilla/firefox/neovim-profile

# Dev mode with live-reload
cd /home/test/Work/firefox-neovim
npx web-ext run --source-dir extension --firefox-profile ~/.mozilla/firefox/neovim-profile --keep-profile-changes
```

---

## 9. Origin & Design Intent (from planning conversation)

Recovered from an earlier research/planning conversation, before any implementation began. This matters because it's the *intended* design philosophy — worth comparing against what actually got built.

### Naming
Explicitly **not** "ricing" — the user's own framing: this is "browser workflow design / interaction design / environment design." Ricing is appearance-only; this project redesigns *how the browser is operated*, then rices the visuals on top. This is why USER_GUIDE.md and CAPABILITY_MATRIX.md exist as separate research artifacts rather than the project starting from hotkeys.

### Firefox vs. Zen Browser — a real decision, not an oversight
Zen (a Firefox-based browser with a purpose-built CSS/mod theming system) was seriously evaluated and **arguably favored** for the "extreme rice" aesthetic goal:

| | Firefox | Zen |
|---|---|---|
| Raw theoretical flexibility | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Existing customization ecosystem | **Larger** | Growing |
| Built-in ricing-oriented architecture | Good | **Excellent** |
| "Hack the UI myself from near-zero" | **Better fit** | — |
| "Already has a UI suited to ricing" | — | **Better fit** |

Verdict at the time: *"If I were building your cyberpunk-but-real Linux rice, I'd use Zen... I'd lean Zen for the finished setup and Firefox as the underlying technology/reference point."* Zen does **not** support standard Firefox themes (it replaced that system with its own mods), which was noted as the key incompatibility between the two.

**What actually got built targets Firefox only — this was a confirmed, explicit decision, not silent drift.** In the second planning conversation, right before commissioning the capability audit, you stated directly: *"we'll be just customizing firefox itself, i've heard only firefox have these options: i can write my own ui, extensions and stuff from scratch at very low level. only zen browser comes close."* So the Firefox-only scope was a deliberate call made between the two planning conversations, not an unexplained implementation choice. (Resolves the gap flagged earlier in this section.)

### Intended methodology (the sequencing that produced CAPABILITY_MATRIX.md)
The agreed-on order, explicitly *not* starting from keybindings:
```
1. Map what a browser can actually do (→ became CAPABILITY_MATRIX.md)
2. Understand Firefox/Zen's customization surface (userChrome.css, about:config, WebExtension APIs)
3. Understand extensions + browser APIs in depth
4. Study Neovim deeply — not just keybinds, but *why* its primitives exist and compose
5. Extract Neovim's design philosophy (esp. operator + motion = composable command language)
6. Map Neovim concepts onto browser capabilities
7. Design the workflow/command language
8. Implement (Firefox/Zen + extensions + CSS)
9. Rice the visual layer last, around the finished workflow
```
This confirms CAPABILITY_MATRIX.md wasn't just reference material — it was step 1 of a deliberate research phase, which explains its unusually rigorous, hedged tone compared to the other docs.

### Neovim concepts scoped in, not yet implemented
The planning conversation treats these as core to "genuinely Neovim-like," not optional extras — corroborating Built_report's own "post-V1" tip about registers/marks/macros:
- **Registers** (copy/paste storage, plural)
- **Marks** (saved positions/tabs to jump back to)
- **Macros** (record/replay action sequences)
- **Operator + motion composability** — e.g. a generalized `<operator><target>` grammar (the conversation sketches `gt`/`gh`/`gb`/`gd` "go to X" and `ct`/`cw` "create X" as one example shape) rather than a flat list of fixed shortcuts. The shipped `keymaps.js`/`commands.js` should be checked against this — it's unclear from the docs alone whether the current keymap is a true composable grammar or a flat binding table.

### Portability was a first-class goal — and is currently unmet
Explicit target: moving the whole setup to a new machine should be "clone a repo → install dependencies → activate config." Two specific commitments from planning, **neither confirmed as implemented**:
1. **Separate behavior from appearance** — keymap/commands/workflow logic should not be entangled with CSS/theme, so re-skinning doesn't touch logic.
2. **Browser-agnostic core** — a shared `workflow/` layer (commands.json, keymap.json, concepts.json) with thin per-browser adapters (`firefox/`, `zen/`) translating it to each browser's actual APIs. Reasoning given: *"your actual intellectual work — the Neovim-inspired browser model — belongs to you, rather than being tightly coupled to one browser."*

**As built:** the repo (per `tree.txt`) is a single flat `extension/` tree with no adapter separation and no Zen target — config, behavior, and Firefox-specific code all live together. This is a real gap between stated intent and current structure, not necessarily a problem, but worth a conscious decision rather than default drift.

Also explicit: user profile data (cookies, history, passwords, cache, sessions) should **never** live in the repo — only environment/config. Not addressed anywhere in the current docs; worth confirming `install/setup.sh` doesn't touch or bundle profile data.

### Discarded/superseded alternative
**Vimium** (an existing Vim-navigation extension) was the initial reference point for keyboard-driven page navigation, before the decision to build a fully custom extension instead. Not a current dependency — just prior art that shaped the design.

---

## 10. V1 Coverage Assessment & Roadmap Gaps

From a post-hoc review of `USER_GUIDE.md` against the "Neovim for the web" goal. Verdict: **V1 is a valid proof-of-concept, not a complete browser replacement** — and that's treated as fine for V1, not a failure. Two different questions, two different answers:

- *"Can Firefox be operated using a Neovim-like keyboard interaction model?"* → **Yes**, V1 demonstrates this.
- *"Can this become a complete replacement for everything I normally do in a browser?"* → **Not yet.**

### What V1 already covers well
Navigation/scrolling, reload, URL yank, link hints, form-field Insert mode, NORMAL/INSERT modes, tab↔buffer abstraction (create/switch/close/hide), history, bookmarks, downloads (basic), page + web search, command mode with history/completion, fuzzy picker, Which-Key, Hyprland/Linux integration, native notifications, config/keymap customization, chrome CSS, privileged-page limitations.

### Coverage matrix (current V1 status)

| Area | Status |
|---|:--:|
| Basic navigation, keyboard-first interaction, modes, link interaction, tabs/buffers, pickers, command system, history/bookmarks/downloads, Linux integration, UI customization | ✅ |
| Forms/input, advanced buffer management, browser back/forward history, search architecture, downloads management, advanced text manipulation | 🟡 Partial |
| Sessions/workspaces, media controls, privacy/security, DevTools, profiles/containers, extension management, site-specific workflows, web-app/PWA workflows | ❌ Not started |

### Gaps identified, by category

1. **Navigation is incomplete** — no back/forward (the `:history` picker is *not* equivalent to back/forward), no open-in-new-buffer/open-in-background, no reopen-closed-buffer, no stop-loading, no address-bar focus command.

2. **Buffer/tab management is shallow** — missing: reopen, jump-by-index, move/reorder, pin/unpin, mute/unmute, suspend/restore, rename/group. Also missing entirely: **buffer organization/grouping** (e.g. grouping tabs by project — "Linux," "CSE," "Personal") — this directly overlaps with your original `browser_ricing.md` workspace-tabs idea, which is still unimplemented.

3. **Webpage interaction layer — biggest omission.** Link hints (`f`) exist, but nothing beyond that:
   - **Forms**: no next/previous-input, submit, select-option, toggle-checkbox, jump-between-controls.
   - **Text/selection**: `v` (Visual mode) exists but has no defined browser-equivalent of Vim's yank/delete/copy/cut/paste/word-or-line-selection primitives.

4. **Media is entirely absent** — no play/pause, seek, volume, mute, fullscreen, PiP, track next/prev. Flagged as something that should at least exist in the capability map even if not implemented yet.

5. **Downloads are narrow** — only a picker exists; missing inspect/open/reveal/cancel/retry/remove/search, and a `:download <url>` command.

6. **Search architecture underdeveloped** — current `sg`/`sp`/`ff` are fine primitives, but no distinct scoped search commands (`:search`, `:bookmark <query>`, `:history <query>`) and no unified cross-source picker (mentioned as the "Telescope philosophy" payoff — one picker showing tab/history/bookmark/web results together, tagged by source).

7. **No session/workspace persistence** — nothing addresses what happens on browser close/reboot, or resuming a research context later (sketched as `:session save linux` / `:session load linux`). Flagged as potentially "one of the strongest Neovim analogies" if built — this is a new, well-defined idea not present anywhere else in the project docs.

8. **Privacy/security controls unmapped** — relevant given the stated "cybersecurity professional" aesthetic goal (from `browser_ricing.md`/planning convo). Site permissions, camera/mic/location, cookies, trackers, HTTPS state, private browsing, containers — none currently mapped, let alone exposed as commands.

9. **DevTools entirely missing** — Inspector/Console/Debugger/Network/Performance/Storage. Called out as important specifically *because* this environment is meant to double as a real dev/browsing environment for someone who builds extensions.

10. **Extension management missing** — no list/enable/disable/inspect/update workflow for the extension's own moving parts.

11. **Profiles/containers missing** — no `:profile work` / `:profile personal`-style identity switching.

12. **Site-specific workflows — a new, distinct concept.** Different sites (GitHub, YouTube, Gmail, Discord) could get their own keymaps active only on that domain — explicitly compared to Neovim's filetype-specific plugin behavior. Called out as potentially "a huge part of your eventual design." Not mentioned anywhere prior in the project docs.

### Recommended next step (per the review)
**Don't touch existing V1 keybindings yet.** Before designing the "final" workflow, build a full **Browser Capability Matrix** — this is a broader/deeper successor to the existing `CAPABILITY_MATRIX.md`, meant to exhaustively inventory *every* browser user action (not just the ones V1 already implements) against: does Firefox expose it → can a WebExtension control it → can `userChrome.css` control it → can this architecture make it keyboard-driven. This matrix should precede any further workflow design work, same sequencing principle as the original planning conversation (capability research before design).

---

## 12. Audit Origin & Additional Concepts (from second planning conversation)

This conversation is the **direct origin of the CAPABILITY_MATRIX.md audit brief** — the user explicitly used it to generate the mission statement given to the local coding agent (Built_report.md's "he" refers to this agent). It confirms provenance and adds a handful of concrete concepts not yet captured elsewhere.

### Provenance confirmed
The audit brief given to the agent explicitly said: *do not design the final system yet — perform a capability audit first, and test claims empirically rather than reporting from documentation/memory* (e.g. actually build a test extension that manipulates tabs, actually write and test `userChrome.css`, rather than asserting what should be possible). `CAPABILITY_MATRIX.md`'s YES/PARTIAL/NO format directly reflects this brief's requested output structure (§30 in the brief: Capability / Firefox supports? / WebExtension / Privileged / userChrome.css / userContent.css / about:config / Native Messaging / Requires source mod / Difficulty / Notes) — confirming the matrix is a faithful execution of what was asked, at least in structure.

### New concrete concepts (not in prior docs)
- **Marks as persistent bookmarks** — a specific, named design: `ma` sets mark `a` on the current page, `'a` jumps back to it; `:mark <name>` (e.g. `:mark rust`, `:mark linux`) as the durable/searchable form. More concrete than the earlier vague "marks = saved pages/tabs" mapping.
- **Cross-tab media commands** — `:media play/pause/mute/next` acting on *whichever tab is currently playing media*, not per-tab controls. Useful specifically for many-tabs scenarios.
- **Site permissions as commands** — `:site` shows a permissions summary for the current site (camera/mic/location/notifications/cookies/tracking); `:site camera allow` / `:site notifications block` as the action form. A concrete answer to the "privacy/security unmapped" gap already flagged.
- **Plugin/module naming convention** — `browser-core` (keybinding/command/mode engine, fuzzy finder, tab manager, extension API) with separate modules like `browser-youtube`, `browser-github`, `browser-devtools`, `browser-ai`, `browser-network` — a specific architectural answer to the "site-specific workflows" gap, modeled directly on Neovim's plugin ecosystem.
- **Proposed internal API surface** — sketched as `browser.tabs()`, `browser.windows()`, `browser.history()`, `browser.bookmarks()`, `browser.media()`, `browser.devtools()`, etc., with commands defined declaratively against it (`command("tabclose", function() browser.tabs.close(current_tab) end)`). This is a more concrete version of the browser-agnostic core/adapter idea from the first planning conversation — same goal, now with a sketched API shape.
- **Three-layer model of what's controllable**: Layer A (your extension: commands/motions/UI) → Layer B (Firefox WebExtension APIs: tabs/history/bookmarks/etc.) → Layer C (Firefox configuration: `about:config`/`userChrome.css`/policies, not reachable from an extension at all). Useful mental model for why certain capability-matrix rows are marked PARTIAL/NO.

### Intended research-artifact structure — not what was delivered
The brief explicitly asked the agent to preserve *all* research artifacts in a structure like:
```
firefox-audit/
├── REPORT.md
├── CAPABILITY_MATRIX.md
├── experiments/ (keyboard, tabs, navigation, link-hints, browser-ui, devtools, permissions)
├── extension/prototype/
├── userChrome/ (test-01.css, test-02.css, ...)
├── userContent/
└── screenshots/
```
**The actual delivered repo (per `tree.txt`) has none of this** — no `experiments/`, no incremental `userChrome/test-NN.css` files, no `/research` or `/notes` directories. What exists is only the final `firefox-neovim/` product tree (README, extension, tests, screenshots of the *finished* acceptance tests). This means the *raw experimental evidence* the brief asked for — the actual proof behind each capability-matrix row — was very likely never preserved, even if it existed transiently during the agent's work. This reinforces the §7 Verification Status concern: the matrix's claims may be sound, but the "show your work" artifacts that would let you audit them are absent.

### Reference projects flagged for comparison (not yet checked against)
Tridactyl, Vimium/Vimium C, Surfingkeys, Tree Style Tab, Sidebery — named as prior art to test empirically ("how far has someone already pushed Firefox without a new browser"), specifically to extract reusable techniques, not to adopt directly. No evidence in current docs that any were actually investigated.

---

## 14. Interaction-Language Design Phase (from third conversation) — mostly unimplemented

This conversation covers the phase *after* the capability audit was reported back, where the design shifted from "can Firefox be customized?" (answered: yes) to "what should the actual interaction grammar be?" This is a distinct, later phase — and most of its concrete proposals do **not** appear in the shipped V1 (`USER_GUIDE.md`/`keymaps.js` as documented).

### Confirms the audit was empirically grounded, with hard numbers
Your agent's own summary (pasted into this conversation) gives specifics not in any prior doc:
- Tested on **Firefox 155.0.1**, Wayland/Hyprland
- DOM traversal benchmark: 500 elements 3.7ms, 2,000 → 5.9ms, 10,000 → 11.0ms, 50,000 (large SPA) → 54.8ms
- Extracted **2,785 default preferences**, **67 API schemas**, **84 default keyboard shortcuts** from `browser.xhtml`
- Claimed deliverables: `REPORT.md` (22-section audit), 6 working `userChrome.css` test files (`test-01-hide-tabbar.css` through `test-06-transparent-rice.css`), 11 screenshots, and an extension prototype zip
- **This is a different/larger artifact set than what's in the current repo tree** — `tree.txt` shows only 6 screenshots (not 11), no `REPORT.md` at the root of `firefox-neovim/`, no numbered `userChrome/test-NN.css` series (only single final `userChrome.css`/`userContent.css`). Reinforces the §12 concern: intermediate research artifacts described as generated don't appear to have survived into the final delivered repo — worth checking if they exist elsewhere on disk before assuming lost.

### The reframe: "modal operating environment," not "Vim keybindings for Firefox"
Explicit warning against building "beautiful UI + 147 random keybindings + inconsistent commands + weird modes that overlap" — the goal was **interaction coherence first, visuals last**, same principle as before but stated more sharply here: *"Neovim works because its interaction model is extremely coherent. We should reproduce that coherence, not merely its appearance."*

### Concrete unimplemented design proposals — genuinely new
None of these appear in `USER_GUIDE.md`'s current command/keymap list:

- **`.` repeat command** — repeat the last browser action (e.g. repeat last `f`-hint follow, or repeat/edit last `:tabnew <url>`). Explicitly flagged as something to prototype later, not yet built.
- **Browser registers** — a full register system where `"a`, `"b`, etc. store not text but *browser objects*: `"a` → a URL, `"b` → a tab, `"c` → selected text, `"d` → a saved tab set, `"e` → a command. Paired with `"ap` (paste/open stored URL) and `"at` (restore stored tab), plus a `:registers` command to list them all. This is more developed than the "marks as bookmarks" idea from `another_conversation.md` — registers and marks are proposed as **two distinct systems** here (marks = saved page positions; registers = a general object clipboard).
- **A structured command grammar**: motion / operator / object / command / modifier / mode as named grammar categories, with an explicit worked breakdown of what belongs where:
  - **Motions** (constant, direct keybind): `j k h l gg G Ctrl-d Ctrl-u`
  - **Operators** (act on an object): `y` (yank), `d` (delete/close), `m` (move)
  - **Objects** (things operators act on): tab, link, page, window, history entry, bookmark, download
  - **Commands** (too rare/complex for a keybind): `:history`, `:bookmarks`, `:settings`, `:extensions`, `:config`, `:network`
  - **Fuzzy interfaces** (too many possible targets): `<leader>t/h/b/d`
- **Open question, never resolved in this conversation**: whether `TAB = BUFFER` is the right abstraction alone, or whether a fuller hierarchy is needed — `TAB = BUFFER`, `WINDOW = VIEW`, `CONTAINER = SESSION`, `WORKSPACE = PROJECT`. This directly extends the unimplemented workspace/grouping idea from `browser_ricing.md` and the guide review's buffer-organization gap, now with a specific proposed name mapping. **Not decided — flagged explicitly as a decision the user needed to make deliberately, not delegate to the agent.**
- **A general command interpreter**, more powerful than a flat command list — sketched examples: `:open github.com`, `:search <query>`, `:site permissions`, `:media pause`, `:workspace 3`, `:spawn nvim`. The `:workspace <n>` and `:spawn <program>` forms are new — they'd route through the native bridge to control Hyprland workspaces or launch external programs (e.g. spawning real Neovim to edit a webpage's textarea) directly from the browser command line.

### Important security flag — not yet addressed anywhere
Explicit warning about the native bridge's current design: *"do not let the final browser expose arbitrary shell execution as an unrestricted `:shell` command."* At the time of this conversation, the prototype bridge was described as intentionally tiny (`ping`, `hyprland_workspaces`, `hyprctl_dispatch`, `system_info`) and directly executing `hyprctl dispatch` with supplied arguments — acceptable for a prototype, but flagged as needing to become an **explicit approved-RPC allowlist** (`hyprland.focus()`, `system.notify()`, `system.clipboard()`, `process.spawn()`) rather than passing arbitrary argument strings through to a shell call, before this becomes the real system.

**This directly matters for `bridge.py` as shipped.** USER_GUIDE.md claims *"Host shell commands can never be triggered by website JavaScript. All native actions require user-initiated extension commands passing through a strict allowlist"* — but that claim has never been verified against the actual `bridge.py` source (per §7). This conversation is the origin of the allowlist requirement, and confirms it was a stated design requirement, not just marketing language in the guide — worth actually checking `native/host/bridge.py` against this requirement specifically, given the "somewhat works" status.

### Resolved in Part 4: the LazyVim config was shared, and here's what it showed
The pending question from Part 3 **was answered** — the user attached `lazyvim-config.zip` at the start of the next conversation. Key findings from the AI's review of the actual config, now confirmed as real input to the design (not a generic Vim scheme invented independently):

- **Your personal Neovim customization is minimal** — `keymaps.lua` is essentially empty. Almost everything you rely on is **LazyVim's own defaults**, not personal overrides. Design implication drawn from this: Firefox should follow LazyVim's stock conventions rather than inventing a new keyboard vocabulary, since there are few idiosyncratic personal mappings to translate.
- **Telescope/picker-driven interaction is central** to your habits — reinforces the universal-picker design as the right primitive, not an optional nice-to-have.
- **Animations are explicitly disabled** (`snacks.nvim` scroll animation off) — direct signal against adding decorative motion/animation to the Firefox UI; favor instant state changes over "everything slides/fades for 300ms."
- **Heavy transparency use** (`transparency.lua` strips backgrounds from Normal/Float/Telescope/NeoTree/Notify highlight groups) — signals you want UI elements to feel like **layers over the environment**, not opaque panels. Direct design cue for how pickers/command bar should render.
- **`relativenumber = false`, `autoformat = false`** — read as a broader signal: you don't want information or automation shown just because it's technically available. Directly argues against a busy always-on status bar (CPU/RAM/NET/VPN icons) unless each piece of info has a specific purpose in the moment.
- Config stack identified: LazyVim defaults + Catppuccin theme + animations off + autoformat off + transparency + Neo-tree, with **remote_clipboard.lua** (OSC 52 clipboard bridging Wayland/tmux/SSH) and **omarchy-theme-hotreload.lua** (hot-reloads theme on external desktop theme change) as the only genuinely custom additions — both Omarchy-specific, both irrelevant to the Firefox porting effort itself but useful context on your broader setup.

**Important nuance raised**: distinguish what you *explicitly configured* from what LazyVim *taught you by default* — both count as real muscle memory worth preserving, even though only the former shows up in your own config files. This means a literal diff of your `keymaps.lua` against Firefox's `keymaps.js` would undersell how much LazyVim-default behavior should carry over (e.g. `<leader>e`-style bindings you use constantly but never personally defined).

**Unresolved as a follow-up**: a "LazyVim → Firefox behavioral map" was proposed as the next concrete step (organized into Navigation / Search-Pickers / Windows / Buffers / Editor-semantics / Browser-specific categories) — to explicitly decide, item by item, what carries over literally, what gets a browser-native equivalent, and what shouldn't exist at all. No evidence this map was actually produced as a standalone artifact before implementation moved forward — worth checking if it exists.

---

## 16. Post-Build Review Findings (from fourth conversation)

This conversation is the direct response to `Built_report.md` — reviewed with the LazyVim config already in hand. It's the most consequential of the four conversations for assessing what's actually solid vs. overstated in the delivered V1.

### The most important correction: "100% pass" is precise, not just unverified
Already folded into §7 above, but the key fact bears repeating here since it's a direct quote-level finding: **the V1 specification had 48 acceptance criteria**; `Built_report.md`'s "100% PASS" table demonstrates exactly 10 of them (AT-01/02/04/05/07/08/09/10/16/17). The badge is technically accurate about what was tested, but misleading about what it implies. This is the single most concrete, actionable finding across all four conversations — it converts your "somewhat works" into something you can now specifically test against (the missing ~38 criteria).

### What holds up well (confirmed, not just claimed)
- The extension's internal separation — `config/` / `ui/` / `content/` / `background/` — is confirmed as exactly the right shape for the originally-stated portability goal (§9): a "Neovim core" separated from UI/config means the same engine could later support different personal configs or visual themes. This is the first concrete evidence that the portability goal, while not realized as a literal Firefox/Zen adapter split, *was* partially honored at the code-organization level.
- The zero-chrome-until-summoned UI philosophy (blank page → `Space` reveals which-key → picks fade back out) is confirmed as matching your original screen-space concern ("I don't want things crammed on my small screen").
- The universal `picker.js` design is specifically praised as the most valuable single piece of the architecture — a `UniversalPicker` with swappable data providers (`BuffersProvider`, `HistoryProvider`, `BookmarkProvider`, `DownloadProvider`, `CommandProvider`, `URLProvider`, `SearchProvider`) sharing one type→filter→j/k→Enter interaction, rather than bespoke UI per feature.

### A real design correction flagged: don't collapse tab/window/workspace into one word
Warns against treating `tab = buffer` as a literal 1:1 mapping. Neovim distinguishes **buffer / window / tabpage**; Firefox has **tab / window / container**; Hyprland has **workspace / window / monitor**. Proposed resolution — a specific, not-yet-implemented mapping:
```
Firefox Neovim
├── Buffer    → Firefox Tab
├── Window    → Firefox Window
├── Workspace → Hyprland Workspace
└── Page      → current document
```
This is a more concrete, decided version of the open `TAB=BUFFER` question from §14 — worth checking whether V1's actual `tabs.js`/`keymaps.js` implements this three-way distinction or still treats tab and buffer as fully interchangeable.

### New concrete concern: does the modal system actually get out of the way inside other keyboard-driven apps?
Flags a scenario not covered anywhere else in the project docs: pages that are *themselves* keyboard-driven environments — Monaco, CodeMirror, a web-based Neovim, VS Code Web. The concern: normal-mode key interception must fully hand off control when focus enters one of these (`INSERT` isn't enough conceptually — the editor needs to "own the keyboard" entirely), or the Firefox layer will actively break those tools rather than just being redundant with them. Not mentioned in any acceptance test in `Built_report.md`.

### Specific untested edge cases named, verbatim
None of these appear in the 10 demonstrated acceptance tests:
- Typing `j` inside a real GitHub text field (does it type the letter, not scroll?) — a live-website Insert-mode check, not the synthetic `tests/test_page.html`.
- Pressing `f` on YouTube specifically — do hints appear over player controls, and does YouTube's own keyboard shortcuts still function?
- Focus inside `about:config`, `about:addons`, `about:preferences`, permission dialogs, the PDF viewer, or an extension page — confirming the system correctly *does nothing* and lets Firefox own the surface, rather than partially breaking.

### Manifest version flagged as unverified engineering decision
`manifest.json` is MV2 per Built_report.md ("zero-latency"). Flagged as needing explicit justification against the actual targeted Firefox version — not as a philosophical MV2-vs-MV3 debate, but specifically: which choice minimizes future migration work for what's meant to be a long-term daily-driver environment, not a demo. No evidence this was actually investigated.

### Recommended next step (superseding "add more features")
Explicitly **not** "start building registers/marks/macros next." Two-step recommendation:
1. Run the 48-criterion compliance audit (PASS/PARTIAL/FAIL/NOT TESTED/NOT IMPLEMENTED, each with test procedure + evidence) before doing anything else.
2. Only after that, actually *use* the browser daily for a few days and let real friction ("I wish Firefox had X") drive the next feature set — rather than speculatively implementing the full Neovim feature list (registers, macros, `.` repeat, etc.) from the design conversations up front. Explicit reasoning: your LazyVim config itself is fairly minimal/default-driven, so the Firefox build should aim to replicate *what your hands actually use*, not the maximal theoretical feature set discussed in §12/§14.

### Provenance note, confirmed directly
At the mid-point of this conversation (between the LazyVim-config review and the `Built_report.md` review), you noted explicitly: *"the agent got enough information and generated a lot of project documents which i think you already read at the start of our conversation."* This confirms directly — not just inferred — that `README.md`, `USER_GUIDE.md`, `CAPABILITY_MATRIX.md`, and `Built_report.md` (everything reviewed at the very start of this whole documentation effort) were **all produced by the local agent inside the gap in this same conversation**, after the LazyVim config was reviewed but before the "V1 Final Product" report was pasted back in. So the full chain is now traceable: audit brief (→ `another_conversation.md`) → interaction-design discussion (→ `conversation_part_3.md`) → LazyVim config handoff (→ this conversation, early half) → **agent builds the entire V1 product in one continuous session** → V1 report pasted back and reviewed (→ this conversation, second half, = §16 above).

---

## 18. Additional Source-Verified Details

From directly reading the unzipped repo (`firefox-neovim.zip`), beyond the verification table in §7:

- **`extension/newtab.html`** — a minimal Catppuccin Mocha-themed blank new-tab page (dark background, centered logo, search box), wired via `manifest.json`'s `chrome_url_overrides.newtab`. **Now explained directly by the agent's own hotfix diagnosis in §7**: this was added specifically to eliminate the `about:blank` dead zone that made the browser appear to freeze on launch. Not present in the original V1 — added in the 1.0.1 hotfix.
- **Version drift**: `manifest.json` and the packaged zip (`firefox_neovim_environment-1.0.1.zip`) are both at **1.0.1**, while every prior doc (README, USER_GUIDE, Built_report) refers to **1.0.0**. Minor, but means at least one build iteration happened after the documentation was last written — there may be undocumented changes between 1.0.0 and 1.0.1.
- **Permissions requested** (`manifest.json`): `tabs`, `tabHide`, `history`, `bookmarks`, `downloads`, `storage`, `contextualIdentities`, `cookies`, `webNavigation`, `nativeMessaging`, `<all_urls>`. Notably includes `contextualIdentities` (Firefox containers) and `cookies` — neither container support nor cookie-related commands appear anywhere in `keymaps.js`/`commands.js`, so these permissions are currently requested but unused by any shipped feature. Worth knowing since `<all_urls>` + `cookies` is a broad permission pair to be carrying unused.
- **Content script injection** is `all_frames: true` with `match_about_blank: true` at `document_start` — meaning the modal key-capture layer loads into every iframe on every page, not just the top-level document. This is relevant to the untested "web IDE / iframe" edge case flagged in §16 — the script *does* attempt to run inside iframes, so the open question is specifically about *conflict handling* (does it yield correctly to Monaco/CodeMirror inside an iframe), not injection reach.
- **Stray test artifacts present but undocumented**: `tests/screenshots/actual_workspace2_screen.png` and `tests/screenshots/current_user_firefox.png` exist alongside the 6 official AT-* screenshots, plus a compiled `tests/__pycache__/test_acceptance.cpython-314.pyc`. These two extra screenshots aren't referenced by `test_acceptance.py` or `acceptance_results.json` — likely manual/ad-hoc captures, possibly worth a look since they may show real day-to-day browser state rather than a scripted test.

---

## 19. Ground Truth from the Original Spec and Audit Report (`firefox_ricing.md` + `REPORT.md`)

These two files were referenced by filename throughout every other document (`Built_report.md` claims to "strictly adhere to" `firefox_ricing.md`; `REPORT.md` was described secondhand multiple times) but never actually seen until now. Reading them directly resolves several previously-open questions and closes the provenance chain completely.

### `REPORT.md` resolves the "were the research artifacts actually preserved?" question — yes, in a different, separate repo
§12 and §16 flagged that the audit brief asked for a full `experiments/`, `userChrome/`, `research/` artifact structure, and that `tree.txt` (for `firefox-neovim/`) showed none of it — raising doubt about whether it was ever actually produced. **`REPORT.md` confirms it was produced, but lives in a separate directory: `/home/test/Work/firefox-audit/`, not `/home/test/Work/firefox-neovim/`.** This is the earlier capability-audit phase's own repo, distinct from the final product repo. Per REPORT.md §13, it genuinely contains: `REPORT.md`, `CAPABILITY_MATRIX.md`, 6 numbered `userChrome/test-0N-*.css` files, a `userContent/` test, a full `extension/prototype/` (with its own `manifest.json`, `background.js`, `content.js`, `sidebar.html`/`sidebar.js`), `experiments/{keyboard,browser-ui,link-hints,tabs,native-messaging}/`, `research/{browser.xhtml, firefox_keys.json (84 shortcuts), firefox_default_prefs.json (2,785 prefs), api_summary.json (67 APIs)}`, and 11 screenshots. **This resolves the concern entirely** — the "lost artifacts" were never lost, they're just in a sibling directory (`firefox-audit/`) that was never uploaded or listed in `tree.txt` (which only covered `firefox-neovim/`). If you want to verify the underlying capability claims yourself, `firefox-audit/` — not `firefox-neovim/` — is where the receipts are.

### `REPORT.md` also resolves the "were the reference projects (Tridactyl, Vimium C, etc.) actually investigated?" question from §12 — yes
§12 flagged that Tridactyl, Vimium/Vimium C, Surfingkeys, Tree Style Tab, and Sidebery were named as prior art to test but with no evidence they were. `REPORT.md` §9 confirms real conclusions were drawn from each, specifically:
- **Tridactyl**: confirmed the WebExtension + Native Messenger dual-architecture is the right approach, and that a custom HTML page is the standard technique for bypassing `about:*` dead zones (directly informing the `newtab.html` fix).
- **Sidebery / Tree Style Tab**: confirmed `#TabsToolbar { visibility: collapse !important; }` is the standard production technique — validates the exact CSS rule used in `userChrome.css`.
- **Vimium C / Surfingkeys**: confirmed closed Shadow DOM isolation (`attachShadow({mode: 'closed'})`) prevents page CSS from corrupting injected UI — matches the "Closed Shadow DOM" claim in README's highlights, now with a sourced rationale instead of an unexplained assertion.
- **Zen Browser / Floorp**: cited as proof that a full visual redesign is achievable via chrome/CSS alone, without touching Gecko — reinforces (again) that Zen was seriously studied, not just casually mentioned.

### The exact 48 acceptance criteria are now known in full (from `firefox_ricing.md`)
Previously only referenced by ID and partial description across conversations. The complete list (condensed):
- **AT-01 to AT-10**: Clean launch, Normal mode navigation, Insert safety, Hint mode, Hint cancellation, Hint performance benchmark, Leader key, Leader cancellation, Buffer picker, Buffer picker disappearance.
- **AT-11 to AT-20**: Buffer=tab semantics, Hidden buffers, New tab, Close tab, Page search, Command mode, Command completion, Command history, History picker, Bookmark picker.
- **AT-21 to AT-30**: Download picker, URL/search interface, Temporary-UI principle (everything summoned must disappear), Minimal screen occupancy, Visual consistency, No-animation-delay, Escape safety (no permanent keyboard traps), Invalid key sequence recovery, Counts (`5j`), Normal web compatibility (8 named site types).
- **AT-31 to AT-40**: Contenteditable compatibility, Native Firefox chrome compatibility, About-pages graceful degradation, Native bridge failure doesn't break the browser, Native command security (webpage JS cannot reach the bridge), Hyprland integration baseline, Native bridge timeout/fault handling, Tab persistence (no unexpected reload/destroy), Fuzzy picker responsiveness at scale (100+ entries).
- **AT-41 to AT-48**: Mouse compatibility preserved, Restart persistence (no manual reconfig needed), Configuration portability (reproducible on a second profile), No-Firefox-fork requirement, Error visibility (transient, auto-dismissing notifications), No fake system information (every displayed metric must trace to a real source), UI density on small displays, Documentation completeness.

**Cross-referencing against what was actually tested (§7):** the 10 demonstrated criteria (AT-01, 02, 04, 05, 07, 08, 09, 10, 16, 17) cover only the visual/UI-summoning layer. **Every single criterion that would have caught the actual root-cause bugs from the hotfix diagnosis is among the untested 38** — specifically AT-11 (buffer=tab semantics), AT-19/20/21 (history/bookmark/download pickers, which depend on the background scripts that were empty), AT-34/35/36/37 (native bridge behavior), and AT-30/31 (real-world site compatibility). This is a precise, spec-backed version of the concern raised in §16: **the test suite's blind spot and the actual bug's location are the same 38 criteria.** Not a coincidence — a background-script bug would only ever surface in a test that actually exercises the background layer, and none of the 10 tested ones do.

### New, genuinely undocumented design requirements from `firefox_ricing.md`
A few requirements stated explicitly in the spec that don't appear anywhere in USER_GUIDE.md, README.md, or any prior conversation summary — worth checking against the real implementation:
- **AT-46 — "No Fake System Information"**: explicitly required that *any* displayed system/security metric (network stats, CPU, memory, "security state," workspace info) must trace to a real data source — no decorative/fabricated numbers, ever. This is a direct, explicit rule against exactly the kind of "cyberpunk HUD with fake stats" aesthetic discussed and rejected across the planning conversations — now confirmed as a formal, numbered acceptance criterion, not just a stated preference.
- **AT-43 — Configuration Portability**: requires that copying the config to a second Firefox profile reproduces the environment without manual reconstruction — a testable version of the portability goal from §9, independent of the (unrealized) Firefox/Zen adapter architecture. This is a lower bar than the full adapter goal and may already be satisfiable even though the adapter split isn't built.
- **AT-06 — Hint Performance**: explicitly states the benchmark numbers (3.7ms–54.8ms) are *reference measurements, not hard contractual limits* — softens what could otherwise read as a strict performance SLA.
- **Explicit Neovim↔Firefox mapping table** (§3 of the spec) is the canonical source for the mapping used throughout — including `marks → page/browser locations` and `registers → browser data/text/URLs`, confirming these were spec-level requirements from the start, not later embellishments invented mid-conversation.
- **Four "V1 Quality Gates" (§113)**, not previously documented: Muscle Memory (a LazyVim user shouldn't need to learn a new language), Speed (common ops need fewer steps than stock Firefox), Visual Simplicity, and Reliability (a misbehaving webpage must not break the interaction system). None of these are testable via the current script either.
- **Final Definition of Done (§114)** is explicitly subjective, not checklist-based: *"After using the V1 browser for several days, does switching between Neovim and Firefox feel like switching applications, or does it feel like switching workspaces within the same keyboard-driven environment? The target answer is: it should feel like the same environment."* This is the same "use it for a few days" recommendation independently arrived at in `conversation_part_4.md` (§16) — confirms that recommendation wasn't just one AI's opinion, it's the project's own originally-stated acceptance bar.
- **§112 "Explicitly Deferred From V1"** confirms, in the founding spec itself, that registers/marks/macros/operators/text-objects/splits/session-sync/media/AI-integration were *never* meant to be in V1 — they were deliberately deferred, not accidentally dropped. This resolves any lingering ambiguity from §10/§12/§14 about whether their absence is a gap or a scope decision: **it was always a scope decision**, made explicit in the spec from the start.

---

## 20. Source Documents Reconciled

This file was assembled from, and supersedes-as-index-for:
- `README.md` — pitch, structure, quickstart
- `Built_report.md` — build claims, test table, file tree (claims not independently verified)
- `CAPABILITY_MATRIX.md` — technical feasibility research (reliable), also step 1 of the planned methodology
- `browser_ricing.md` / `firefox_ricing.md` — original concept notes, including the unimplemented workspace-tabs idea
- `tree.txt` — ground-truth file listing
- **`firefox-neovim.zip`** — the actual project source, unzipped and read directly; upgraded §7 from inference to verified fact (bridge.py allowlist confirmed real and correctly implemented; test suite confirmed to hardcode PASS with no assertions regardless of screenshot content; newtab.html and version drift to 1.0.1 discovered; unused permissions identified)
- `conversation.md` — pre-implementation planning/research conversation; origin of the methodology, the Firefox-vs-Zen decision, and the portability/adapter design goal
- `conversation_part_4.md` — fourth conversation; resolves the Part-3 pending question (LazyVim config was shared and reviewed), and is the source of the precise 48-vs-10 acceptance-criteria correction, the buffer/window/workspace mapping proposal, and the untested-edge-cases list in §16
- `conversation_part_3.md` — third planning conversation, covering the post-audit interaction-design phase; source of §14's register/repeat/grammar proposals and the native-bridge security flag
- `another_conversation.md` — second planning conversation; confirmed origin of the CAPABILITY_MATRIX.md audit brief, source of §12's additional concrete concepts (marks, cross-tab media, site-permission commands, plugin naming, internal API sketch) and the research-artifact-preservation gap
- `guide_review.md` — post-hoc gap analysis of V1 (`USER_GUIDE.md`) against the full "Neovim for the web" goal; source of §10's coverage matrix and roadmap
- `USER_GUIDE.md` — not merged directly (kept separate by design; it's user-facing, not project-facing) — but reviewed indirectly via `guide_review.md`
