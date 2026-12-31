# browser-ricing — Firefox Neovim

**Vim-style modal browsing for Firefox/Zen on Arch + Hyprland:** NORMAL /
INSERT / VISUAL / HINT / COMMAND modes, `<Space>` leader with which-key,
fuzzy pickers for buffers/history/bookmarks/downloads, link hints,
zero-chrome `userChrome.css`, and a native-messaging bridge to Hyprland.
Built for LazyVim muscle memory; keyboard-first, mouse optional.

> Status, honestly: extension v1.0.1, **Manifest V3 (part 1 done; part 2
> tracked in #20)**, acceptance coverage is partial (6 of 50 keys
> genuinely asserted — see [`STATUS.md`](STATUS.md)). Personal project,
> MIT licensed, contributions welcome.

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

## Demo

Captured headlessly with a throwaway dummy profile and public dummy tabs
only — no personal tabs or history. Regenerate with
`python3 -u firefox-neovim/tests/capture_demo.py`.

![Firefox Neovim new-tab workspace: LazyVim-style start screen with search box, shortcut grid (Space which-key, f link hints, Space f b buffer picker, Space f h history, colon command prompt, Esc reset), catppuccin (dark) theme badge and NORMAL mode indicator](docs/assets/newtab.png)

![Which-key leader menu opened with Space over neovim.io, listing the +Find, +Buffer, +Theme, +Search, +Window and +Quit namespaces, with a LEADER mode badge](docs/assets/which-key.png)

![Buffer picker opened with Space f b, fuzzy-listing the four open dummy tabs: Neovim, Arch Linux, Hyprland ArchWiki and Example Domain](docs/assets/buffer-picker.png)

![Link-hint mode opened with f over the ArchWiki Hyprland page, letter labels overlaid on every visible link, with a HINT mode badge](docs/assets/link-hints.png)

![Command prompt opened with colon at the bottom of the ArchWiki Hyprland page, tabnew typed with its completion shown above](docs/assets/command-prompt.png)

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

Honest test status: of 50 recorded acceptance keys, 6 are genuinely
asserted, 7 are inferred from source text, 12 are screenshot-checked
without assertions on browser state, and 25 are untested (per-key audit:
[`firefox-neovim/tests/ACCEPTANCE_AUDIT.md`](firefox-neovim/tests/ACCEPTANCE_AUDIT.md)).
The former "100% PASS" badge has been removed; see
[`STATUS.md`](STATUS.md) and audit §2.4/§4.2.

Build artifacts are not committed (`**/dist/`, zips and tarballs are
gitignored); publish via GitHub Releases if this is ever shipped.
Personal screenshots and the vendored Firefox research schemas likewise
live on rubait's PC, not in git. Sole exception: the dummy-profile demo
shots in `docs/assets/` above (issue #9).

MV2→MV3 migration: part 1 (manifest, host permissions, scripting API,
linter in CI) is in; event-page lifecycle is tracked in #20.

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Good first issues are labelled;
`firefox-audit/` is frozen history, `firefox-neovim/` is where work happens.

## License

[MIT](LICENSE) © 2026 rubait.

## Roadmap

- Tab workspaces with sub-groups: future idea only, not implemented and
  not a promised feature.
