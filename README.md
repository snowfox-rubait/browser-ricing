# browser-ricing

Two projects in one repo: a Firefox capability audit and the Firefox-Neovim
environment it led to.

- **`firefox-audit/`** — Phase 1, frozen evidence. What Firefox can do
  (tab hiding, userChrome, native messaging, link hints), on Firefox 155.0.1,
  2026-09-14. Start at [`firefox-audit/REPORT.md`](firefox-audit/REPORT.md)
  and [`firefox-audit/CAPABILITY_MATRIX.md`](firefox-audit/CAPABILITY_MATRIX.md).
- **`firefox-neovim/`** — Phase 2, the live product. A keyboard-first Firefox
  environment (modal NORMAL/INSERT/VISUAL/HINT/COMMAND, `<Space>` leader,
  transient pickers, Hyprland bridge). Start at
  [`firefox-neovim/README.md`](firefox-neovim/README.md), full manual in
  [`firefox-neovim/docs/USER_GUIDE.md`](firefox-neovim/docs/USER_GUIDE.md).

## Install

```bash
bash firefox-neovim/install/setup.sh
firefox --profile ~/.mozilla/firefox/neovim-profile
```

Requires Arch / Hyprland / Wayland (Omarchy). The installer copies the
extension, native bridge, Firefox profile files and launcher to
`~/.local/share/firefox-neovim`, registers the native-messaging host, and
builds the extension zip itself — no committed build artifacts needed.

## Status

Test status is under review: the acceptance suite's headline claim is being
re-checked against what `firefox-neovim/tests/test_acceptance.py` actually
asserts (see `firefox-neovim/docs/PROJECT_OVERVIEW.md` §7). Treat the
per-criterion results in `firefox-neovim/tests/acceptance_results.json` with
caution until that lands.
