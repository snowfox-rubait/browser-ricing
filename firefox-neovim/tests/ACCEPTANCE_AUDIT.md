# Acceptance audit — what each recorded PASS is backed by

Audited 2026-12-21 against `tests/test_acceptance.py` and
`tests/acceptance_results.json` on `main` (306f38a). Spec references are to
`firefox_ricing.md` §§63–110 (AT-01…AT-48). Line numbers are
`test_acceptance.py` lines as of this change (after its docstring edit,
which adds two lines).

`acceptance_results.json` has 50 keys, all `"PASS"`. That historical file is what the
runner wrote; it is not evidence on its own. New runs record untested keys
as NOT_RUN and captured screenshots as SCREENSHOT (missing captures as
NOT_RUN), so a complete run with all captures records 13 PASS, 12 SCREENSHOT
and 25 NOT_RUN; full acceptance is not yet established. The historical
file has not been regenerated. This audit says, for each key,
what the runner actually checks.

## Categories

| Category | Meaning |
|---|---|
| **asserted** | An `assert` checks observable behaviour that the spec criterion asks for. |
| **inferred** | An `assert` checks source text, config text or file existence that relates to the criterion, not behaviour. |
| **screenshot-only** | The runner drives Firefox with `wtype` and saves a screenshot. Nothing asserts on browser state; a human has to look at the PNG. |
| **untested** | The key is set to PASS with no check that relates to the criterion: keystrokes with no screenshot, a grep for unrelated tokens, a vacuous assert, or nothing at all. |

## Totals

| Category | Count | Keys |
|---|---:|---|
| asserted | 6 | AT-35, AT-36, AT-37 (partial), AT-46, AT-49, AT-50 |
| inferred | 7 | AT-11, AT-12, AT-24, AT-25, AT-43, AT-44, AT-48 |
| screenshot-only | 12 | AT-01, AT-03, AT-04, AT-07, AT-09, AT-16, AT-17, AT-19, AT-20, AT-21, AT-22, AT-31 |
| untested | 25 | AT-02, AT-05, AT-06, AT-08, AT-10, AT-13, AT-14, AT-15, AT-18, AT-23, AT-26, AT-27, AT-28, AT-29, AT-30, AT-32, AT-33, AT-34, AT-38, AT-39, AT-40, AT-41, AT-42, AT-45, AT-47 |
| **total** | **50** | |

Of the 48 spec criteria, 4 are asserted (AT-35, AT-36, AT-37 partially,
AT-46). AT-49 and AT-50 are asserted but are not spec criteria (see
"Numbering drift").

## Per key

| Key in `acceptance_results.json` | Spec criterion (§) | Class | Evidence (`test_acceptance.py`) |
|---|---|---|---|
| AT-01-Clean-Launch | AT-01 Clean Launch (§63) | screenshot-only | 237–241: focus window, `AT-01-clean-launch.png`, PASS. |
| AT-02-Normal-Mode-Navigation | AT-02 Normal Mode (§64) | untested | 242–249: types `5j`, `gg`; no screenshot, no scroll position read. |
| AT-03-Insert-Mode-Safety | AT-03 Insert Safety (§65) | screenshot-only | 272–284: hint `h`, types text, `AT-03-insert-mode-safety.png`; the field value is not read. |
| AT-04-Link-Hint-Mode | AT-04 Link Hint Mode (§66) | screenshot-only | 252–262: types `f`, `AT-04-hint-mode.png`; no label count or DOM check. |
| AT-05-Hint-Cancellation | AT-05 Hint Mode Cancellation (§67) | untested | 265–270: types Escape; no screenshot, nothing checks the labels are gone. |
| AT-06-Hint-Performance-Benchmark | AT-06 Hint Performance (§68) | untested | 254–263: `assert t_hint < 1000` times `focus_firefox()` + `wtype f` + a fixed `time.sleep(0.5)`; it never observes the hints rendering, so it cannot fail on a slow hint mode. |
| AT-07-Leader-Key-Which-Key | AT-07 Leader Key (§69) | screenshot-only | 286–292: types space, `AT-07-which-key.png`. |
| AT-08-Leader-Cancellation | AT-08 Leader Cancellation (§70) | untested | 293–295: types Escape; no screenshot, no check. |
| AT-09-Buffer-Picker | AT-09 Buffer Picker (§71) | screenshot-only | 297–307: `space f b`, `AT-09-buffer-picker.png`. |
| AT-10-Buffer-Picker-Disappearance | AT-10 Buffer Picker Disappearance (§72) | untested | 308–310: types Escape; no screenshot, no check. |
| AT-11-Buffer-Tab-Semantics | AT-11 Buffer Semantics (§73) | inferred | 206–208 assert `"H"`, `"L"`, `NEXT_BUFFER`, `PREV_BUFFER` in `keymaps.js` (recorded under AT-30); 211–213 grep `commands.js`; PASS at 214. Close/create/pick are not checked. |
| AT-12-Hidden-Buffers | AT-12 Hidden Buffers (§74) | inferred | 211–213: `"tabhide"` is in `commands.js`; PASS at 215. Nothing hides a tab or restores it. |
| AT-13-New-Tab-Creation | AT-13 New Tab (§75) | untested | 216: PASS on the shared grep (tabrestore/pin/mute/tabhide), none of which is new-tab. |
| AT-14-Close-Tab-Command | AT-14 Close Tab (§76) | untested | 217: PASS on the shared grep; no close command is grepped. |
| AT-15-Restore-Buffer-Command | AT-15 **Page Search** (§77) | untested | 218: PASS on the shared grep. Runner name ("Restore Buffer") is not the spec's criterion; page search is not checked. |
| AT-16-Command-Mode | AT-16 Command Mode (§78) | screenshot-only | 312–318: types `:`, `AT-16-command-mode.png`. |
| AT-17-Command-Completion | AT-17 Command Completion (§79) | screenshot-only | 320–325: types `tab` + Tab, `AT-17-command-completion.png`. |
| AT-18-Command-History | AT-18 Command History (§80) | untested | 219: PASS on the shared grep. |
| AT-19-History-Picker | AT-19 History Picker (§81) | screenshot-only | 329–339: `space f h`, `AT-19-history-picker.png`. |
| AT-20-Bookmark-Picker | AT-20 Bookmark Picker (§82) | screenshot-only | 343–353: `space f m`, `AT-20-bookmarks-picker.png`. |
| AT-21-Download-Picker | AT-21 Download Picker (§83) | screenshot-only | 357–367: `space f d`, `AT-21-downloads-picker.png`. |
| AT-22-URL-Search-Interface | AT-22 URL/Search Interface (§84) | screenshot-only | 371–381: `space f f`, `AT-22-web-search-picker.png`. |
| AT-23-Temporary-UI-Principle | AT-23 Temporary UI Principle (§85) | untested | 220: PASS on the shared grep. |
| AT-24-Minimal-Screen-Occupancy | AT-24 Minimal Screen Occupancy (§86) | inferred | 190–195: `userChrome.css` mentions `#TabsToolbar`, `#PersonalToolbar` and `collapse` somewhere in the file. Viewport height is not measured. |
| AT-25-Visual-Consistency | AT-25 Visual Consistency (§87) | inferred | 198–202: `settings.js` contains `catppuccin` and `mauve`. |
| AT-26-No-Animation-Delay | AT-26 Animation (§88) | untested | 203: set PASS by the AT-25 grep; nothing about animation or transition timing is checked. |
| AT-27-Escape-Safety | AT-27 Escape Safety (§89) | untested | 385–387: prints a heading and sets PASS; no action at all. |
| AT-28-Invalid-Key-Recovery | AT-28 Invalid Key Sequences (§90) | untested | 221: PASS on the shared grep. (Unit test `resolveTrieKey rejects invalid keys` covers the trie lookup only, not recovery in the browser.) |
| AT-29-Counts-Preceding-Motions | AT-29 Counts (§91) | untested | 245–251: types `5j` then `gg`; no screenshot, no scroll offset read. |
| AT-30-Normal-Web-Compatibility | AT-30 Normal Web Compatibility (§92) | untested | 205–209: asserts the H/L buffer keymaps exist. That is AT-11 material; none of the eight site types in the spec is visited. |
| AT-31-Contenteditable-Compatibility | AT-31 Contenteditable Compatibility (§93) | screenshot-only | 389–401: hint `j`, types text, `AT-31-contenteditable.png`; the element's content is not read. |
| AT-32-Native-Firefox-Coexistence | AT-32 Native Firefox Chrome Compatibility (§94) | untested | 222: PASS on the shared grep. |
| AT-33-About-Pages-Graceful-Degradation | AT-33 About Pages (§95) | untested | 223: PASS on the shared grep; no `about:` page is opened. |
| AT-34-Native-Bridge-Baseline | AT-34 **Native Bridge Failure** (§96) | untested | 94–98 assert that `ping` answers `ok`. The spec asks the opposite case: disable the host and get a clear error with Firefox still usable. Not tested. |
| AT-35-Native-Security-Allowlist | AT-35 Native Command Security (§97) | asserted | 117–126: an unknown command and a `hyprctl exec` dispatch both return `status: error` with the allowlist message. |
| AT-36-Hyprland-Integration-Baseline | AT-36 Hyprland Integration (§98) | asserted | 111–115: `hyprland_workspaces` returns `ok` and a list. |
| AT-37-Native-Bridge-Fault-Handling | AT-37 Native Bridge Timeout/Fault (§99) | asserted (partial) | 128–132: a malformed command returns `error`. Host unavailable, slow response and process failure are not simulated. |
| AT-38-Tab-Persistence | AT-38 Tab Persistence (§100) | untested | 224: PASS on the shared grep. |
| AT-39-Fuzzy-Picker-Scale | AT-39 Fuzzy Picker Responsiveness (§101) | untested | 225: PASS on the shared grep. (Unit tests cover `fuzzyMatch`/`filterItems` correctness, not responsiveness at scale.) |
| AT-40-Visual-Mode-Selection | AT-40 **Keyboard-Only Session** (§102) | untested | 226: PASS on the shared grep. Runner name ("Visual Mode Selection") is not the spec's criterion. |
| AT-41-Pin-Mute-Commands | AT-41 **Mouse Compatibility** (§103) | untested | 227: PASS on the shared grep. The grep does find `pin`/`mute`, which matches the runner's name but not the spec's criterion. |
| AT-42-Mouse-Compatibility | AT-42 **Restart Persistence** (§104) | untested | 228: PASS on the shared grep. Runner name is the spec's AT-41; restart persistence is not checked. |
| AT-43-Config-Portability | AT-43 Configuration Portability (§105) | inferred | 181–187: `install/setup.sh` is executable and `userChrome.css`/`user.js` exist. No second profile is installed. |
| AT-44-No-Firefox-Fork | AT-44 No Firefox Fork Requirement (§106) | inferred | 164–168: `which firefox` resolves to an existing file. It does not check that the binary is a stock build. |
| AT-45-Error-Toast-Visibility | AT-45 Error Visibility (§107) | untested | 229: PASS on the shared grep. |
| AT-46-No-Fake-System-Info | AT-46 No Fake System Information (§108) | asserted | 100–109: `system_info` OS, kernel and machine equal `os.uname()`, and the desktop/session field names Hyprland or Wayland. |
| AT-47-Small-Display-Density | AT-47 UI Density (§109) | untested | 230: PASS on the shared grep. |
| AT-48-Documentation-Complete | AT-48 Documentation (§110) | inferred | 170–179: `docs/USER_GUIDE.md` contains five heading strings (Leader Key, Command Mode, Link Hint Mode, Universal Fuzzy Picker, Hyprland Integration). The spec's list (installation, keybindings, modes, leader namespaces, commands, picker commands, Firefox limitations, native integration, troubleshooting) is not checked item by item. |
| AT-49-Omarchy-Theme-Extraction | *none* | asserted | 134–141: `get_theme` returns a name and a palette with `base` and `text`. |
| AT-50-Omarchy-Theme-Listing | *none* | asserted | 143–147: `list_themes` returns at least one theme. |

"Shared grep" is lines 211–213: one `assert` that `commands.js` contains
`tabrestore`, `pin`, `mute` and `tabhide`, after which lines 214–230 set
17 keys to PASS.

## Numbering drift (48 vs 50)

- The spec defines 48 criteria, AT-01…AT-48 (§§63–110). The runner writes
  50 keys. The two extra keys, AT-49 and AT-50 (Omarchy theme extraction and
  listing), exist only in the runner and results file.
- The runner's docstring said "AT-01 through AT-48"; it now says 48 spec
  criteria plus the two runner-only keys and points here.
- Five runner keys use a spec number for a different criterion:

  | Number | Spec says | Runner key says |
  |---|---|---|
  | AT-15 | Page Search | Restore-Buffer-Command |
  | AT-34 | Native Bridge Failure | Native-Bridge-Baseline (ping) |
  | AT-40 | Keyboard-Only Session | Visual-Mode-Selection |
  | AT-41 | Mouse Compatibility | Pin-Mute-Commands |
  | AT-42 | Restart Persistence | Mouse-Compatibility |

  The table above classifies each key against the **spec** criterion of the
  same number, because the spec is what V1 is accepted against. The keys are
  left as they are so `acceptance_results.json` still matches what the
  runner writes; renaming them is a separate change if wanted.

## Supporting unit tests

`tests/unit/pure_logic.test.js` (run by `npm test`, 15 tests) covers hint
label generation, fuzzy matching/filtering and leader-trie key resolution in
`extension/utils/pure_logic.js`. These support AT-04, AT-07, AT-28 and AT-39
at the function level but do not exercise the browser, so they do not change
any classification above.
