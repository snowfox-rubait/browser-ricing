# Status — browser-ricing

Last updated: 2026-12-13 (audit §6 resolutions, rubait's decisions).

## Current state

- One repo, two projects: `firefox-audit/` (Phase 1, frozen history)
  and `firefox-neovim/` (Phase 2, live product). Evidence stays next
  to the implementation; no split.
- Canonical shipping code: `firefox-neovim/extension/` v1.0.1.
  The audit prototype's tree/buffer sidebar is abandoned; the product
  uses transient pickers. The deleted dist tarball was not a newer
  build (rubait confirmed).
- `firefox-audit/` is frozen as of 2026-12-13; its numbers are
  as-measured on Firefox 155.0.1 (2026-09-14), not re-measured.

## Honest test status

The "100% PASS" badge is removed. Of 50 recorded acceptance keys:
~8 criteria genuinely asserted (native bridge + static checks),
~17 inferred from a single grep of `config/commands.js`,
~19 screenshot-checked with no assertion on browser state, and the
rest untested. Spec/test numbering also drifted (48 vs 50 criteria).
`acceptance_results.json` records what the runner wrote, not proof.
Next step when wanted: a real per-criterion audit.

## Decisions (audit §6, 2026-12-13)

1. Research schemas dump out of git; summaries kept; regenerate via
   `firefox-audit/research/parse_schemas.py`. Copy kept on rubait's PC.
2. One repo, no split.
3. `firefox-neovim/extension/` v1.0.1 canonical; prototype sidebar dead.
4. `firefox-audit/` frozen as history.
5. Screenshots kept on rubait's PC, gitignored, purged from history.
   (Extension icons are product assets and remain tracked.)
6. Build artifacts gitignored (`**/dist/`, zips, tarballs);
   GitHub Releases only if ever shipped.
7. Honest test status above; badge removed.
8. MV2→MV3 migration scheduled before Firefox deprecates MV2
   (GitHub issue); extension is MV2 today. The old "zero-latency"
   MV2 justification was never evidenced.
9. `PROJECT_OVERVIEW.md` frozen in `archive/` as a dated snapshot;
   this file is the fresh status doc.
10. Tab workspaces: roadmap idea only, not implemented, not promised.

## Roadmap

- MV3 migration (scheduled, see GitHub issue).
- Tab workspaces with sub-groups (idea only).
