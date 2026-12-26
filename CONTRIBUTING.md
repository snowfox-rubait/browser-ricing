# Contributing

Thanks for your interest. This repo holds two projects: `firefox-neovim/`
(the live product) and `firefox-audit/` (frozen Phase 1 research — please
don't change it except for typos/links).

## Ground rules

- **Honest status is a feature.** Test claims must match evidence; see
  `STATUS.md`. Don't add badges or pass-rates the tests don't prove.
- The extension is **Manifest V2 today**; MV3 migration is tracked in
  issue #3. Coordinate there before starting MV3 work.
- Screenshots and build artifacts are gitignored by design — don't commit
  PNGs, zips, or `dist/` output.
- Never commit personal profile data, cookies, or absolute home paths.

## Dev setup

Requires Arch / Hyprland / Wayland (Omarchy) for the full environment.
The extension itself can be loaded in any Firefox for UI work:

```bash
npx web-ext run --source-dir firefox-neovim/extension
```

Full install: `bash firefox-neovim/install/setup.sh`, then launch the
`neovim-profile` profile. See `firefox-neovim/docs/USER_GUIDE.md`.

## Checks

CI runs the Node.js and Python unit tests, validates the extension manifest
JSON, and checks JavaScript syntax. Before a PR, run:

```bash
npm test
python3 -m unittest discover -s firefox-neovim/tests -p 'test_*.py' -v
python3 -m json.tool firefox-neovim/extension/manifest.json > /dev/null
find firefox-neovim/extension -name '*.js' -exec node --check {} \;
```

Acceptance tests (`firefox-neovim/tests/`) need a real Firefox/Hyprland
session; describe what you ran manually in the PR.

## PRs

Small, scoped, one concern per PR. Link the issue. Describe behaviour
change and how you verified it — screenshots of UI changes are welcome
in the PR description (not committed to git).
