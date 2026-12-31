# Status — browser-ricing

Last updated: 2026-12-31 (MV3 part 1, #19; acceptance audit #7).
Previous: 2026-12-13 (audit §6 resolutions, rubait's decisions).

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

The "100% PASS" badge is removed. Of 50 recorded acceptance keys
(audited per key in
[`firefox-neovim/tests/ACCEPTANCE_AUDIT.md`](firefox-neovim/tests/ACCEPTANCE_AUDIT.md),
2026-12-21):

- 6 asserted (native bridge: AT-35, AT-36, AT-37 partially, AT-46,
  plus runner-only AT-49/AT-50);
- 7 inferred from source/config text or file existence;
- 12 screenshot-only, with no assertion on browser state;
- 25 untested (15 of them set PASS after one grep of
  `config/commands.js`; that grep also sets AT-11/AT-12, which count as
  inferred).

Only 4 of the spec's 48 criteria are asserted. Numbering drift: the spec
has 48 criteria, the runner writes 50 keys (AT-49/AT-50 have no spec
section), and AT-15, AT-34, AT-40, AT-41 and AT-42 name a different
criterion than the spec's; the audit lists each.
`acceptance_results.json` records what the runner wrote, not proof.

## Decisions (audit §6, 2026-12-13)

1. Research schemas dump out of git; summaries kept; regenerate via
   `firefox-audit/research/parse_schemas.py`. Copy kept on rubait's PC.
2. One repo, no split.
3. `firefox-neovim/extension/` v1.0.1 canonical; prototype sidebar dead.
4. `firefox-audit/` frozen as history.
5. Screenshots kept on rubait's PC, gitignored, purged from history.
   (Extension icons are product assets and remain tracked. Demo exception
   2026-12-26: dummy-profile shots in `docs/assets/`, issue #9.)
6. Build artifacts gitignored (`**/dist/`, zips, tarballs);
   GitHub Releases only if ever shipped.
7. Honest test status above; badge removed.
8. MV2→MV3 migration: part 1 (#19) migrated the manifest to MV3
   (moved `<all_urls>` to `host_permissions`, added `scripting`, switched
   history back/forward to `browser.scripting.executeScript`, added
   `web-ext lint` to CI). Event-page lifecycle changes and real-Firefox
   dummy-profile verification remain in #20. The old "zero-latency"
   MV2 justification was never evidenced.
9. `PROJECT_OVERVIEW.md` frozen in `archive/` as a dated snapshot;
   this file is the fresh status doc.
10. Tab workspaces: roadmap idea only, not implemented, not promised.

## Roadmap

- MV3 migration (scheduled, see GitHub issue).
- Tab workspaces with sub-groups (idea only).
