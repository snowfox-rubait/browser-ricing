# firefox-audit — frozen history

> **Frozen as of 2026-12-13.** This directory is the Phase 1 capability
> audit (Firefox 155.0.1, 2026-09-14) that led to `firefox-neovim/`.
> It is evidence/history, not live work: no further edits except
> corrections to this header. Benchmark and capability numbers are
> as measured then and have not been re-measured on current Firefox.

Start with [`REPORT.md`](REPORT.md) and
[`CAPABILITY_MATRIX.md`](CAPABILITY_MATRIX.md).

The audit prototype extension (`extension/prototype/`) is superseded by
`../firefox-neovim/extension/` v1.0.1, the canonical shipping code.
The prototype's tree/buffer sidebar is abandoned; the product uses
transient pickers instead.

## Research dump

The vendored Firefox schemas (`research/schemas/`, `research/browser.xhtml`,
`research/firefox_default_prefs.json`) were removed from git on
2026-12-13 (audit §6 decision 1): they are regenerable from a Firefox
install via `research/parse_schemas.py`, and the summaries
(`REPORT.md`, `CAPABILITY_MATRIX.md`, `research/api_summary.json`)
remain in the repo. A copy of the dump is kept on rubait's PC.

Screenshots likewise live on rubait's PC, not in git.
