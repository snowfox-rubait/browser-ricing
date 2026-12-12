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

Canonical shipping code is `firefox-neovim/extension/` v1.0.1. The audit
prototype's tree/buffer sidebar is abandoned; the product uses transient
pickers. `firefox-audit/` is frozen history (see its README). This stays
one repo: audit evidence next to the implementation it led to.

Honest test status: of 50 recorded acceptance keys, ~8 criteria are
genuinely asserted, ~17 are inferred from a single grep, ~19 are
screenshot-checked without assertions on browser state, and the rest are
untested. The former "100% PASS" badge has been removed; see
[`STATUS.md`](STATUS.md) and audit §2.4/§4.2.

Build artifacts are not committed (`**/dist/`, zips and tarballs are
gitignored); publish via GitHub Releases if this is ever shipped.
Screenshots and the vendored Firefox research schemas likewise live on
rubait's PC, not in git.

MV2→MV3 migration is scheduled before Firefox deprecates MV2 (tracked in
GitHub issues); the extension is still MV2 today.

## Roadmap

- Tab workspaces with sub-groups: future idea only, not implemented and
  not a promised feature.
