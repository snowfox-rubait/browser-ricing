# browser-ricing — Cleanup Audit

**Scope:** read-only audit of the local mirror at `~/workspace/browser-ricing`.
No changes made to the mirror; GitHub was not touched.
**Mirror:** 175 files, 3.4 MB. The mirror contains **no `.git` directory**, so
commit history cannot be verified locally — the brief states a single commit
`172e9055` (Oct 28 2026); that is taken on trust, and it matters: with one
commit there is **no repo history to recover ordering from**. Every "older vs
newer" judgement below is inferred from file *contents* (version numbers,
cross-references, superseded paths), not from git log. Any cleanup that deletes
"old" material is therefore irreversible from inside this repo — keep a backup
branch/tag before deleting.

**One-line verdict:** the repo is two projects (a capability audit and a
built product) plus the paper trail of the agent sessions that produced them,
all flattened into one repo with the same documents copied to two levels,
stale build artifacts committed, and a test suite whose headline claim
("100% PASS") is contradicted by the repo's own review document.

---

## 1. Inventory

### 1.1 Top level

| Path | Size | What it is |
|---|---|---|
| `.gitignore` | 99 B | See §3.5 — largely ineffective (below) |
| `README.md` | 5,238 B | Copy of `firefox-neovim/README.md` (md5-identical) |
| `REPORT.md` | 21,145 B | Copy of `firefox-audit/REPORT.md` (md5-identical) |
| `CAPABILITY_MATRIX.md` | 6,221 B | Copy of `firefox-audit/CAPABILITY_MATRIX.md` (md5-identical) |
| `USER_GUIDE.md` | 13,901 B | **Older** version of `firefox-neovim/docs/USER_GUIDE.md` (NOT identical — see §2.3) |
| `browser_readme.md` | 20,370 B, 1,117 lines | The audit *brief/prompt* ("Do NOT design the final system yet") |
| `firefox_ricing.md` | 72,141 B, 2,413 lines | The product *design specification*, §§1–60 Markdown, §§61–110 raw HTML |
| `Built report.md` | 7,287 B, 127 lines | Agent "V1 Final Product" completion report (note the space in the filename) |
| `browser ricing.md` | 763 B, 4 lines | Original seed idea (note the space in the filename) |
| `firefox-audit/` | 107 files, ~1.8 MB | Phase 1: capability audit + experiments + research dump |
| `firefox-neovim/` | 59 files, ~1.5 MB | Phase 2: the built product |

Root total: 9 files. No `LICENSE`, no root `docs/`, no CI, no `tree.txt`
(despite 8 references to it — see §4.3).

### 1.2 `firefox-audit/` (107 files) — the research/audit project

| Subdir | Files | Size / notes |
|---|---|---|
| `research/schemas/` | **66 JSON files** | **757 KB vendored Firefox schema JSONs**, in two mirrored trees: `chrome/browser/content/browser/schemas/` (22 files) and `chrome/toolkit/content/extensions/schemas/` (44 files). These are copies of files extracted from `/usr/lib/firefox/omni.ja` (per `REPORT.md` §2 and `research/parse_schemas.py`, which hardcodes `SCHEMA_DIR = "/home/test/Work/firefox-audit/research/schemas"`). Largest: `tabs.json` 76 KB, `web_request.json` 68 KB. Generated/vendored, not source. |
| `research/` (non-schema) | 5 files | `browser.xhtml` 340 KB (extracted Firefox UI DOM, 3,050 elements per REPORT.md), `firefox_default_prefs.json` 164 KB (2,785 prefs), `firefox_keys.json` 11 KB (84 shortcuts), `api_summary.json` 32 KB (dict of 67 APIs — matches REPORT.md's "67 APIs"), `parse_schemas.py` 1.8 KB (the generator script). |
| `experiments/` | 8 files, 36 KB | `browser-ui/run_userchrome_tests.py` (192 lines), `run_usercontent_tests.py` (73); `keyboard/test_keyboard_modes.py` (109) + `test_page.html` (83); `link-hints/hint_benchmark.py` (28, simulation only — "Simulates DOM element traversal"); `tabs/tab_benchmark.py` (22) + `tabs/results.json` (9 lines, all values are prose `"POSSIBLE …"`, not measurements); `native-messaging/bridge.py` (61 lines, minimal prototype). |
| `userChrome/` + `userContent/` | 7 files, 87 lines total | Six single-purpose test stylesheets `test-01`–`test-06` (4–22 lines each) + `test-usercontent.css` (23 lines). Prototypes, superseded by the merged file in `firefox-neovim/` (see §3.4). |
| `extension/prototype/` | 7 files | Single-file extension testbed: `background.js` 124 lines, `content.js` 388 lines, `sidebar.html`/`sidebar.js`, `styles.css`, `icon.png`, `manifest.json` (v1.0.0, id `neovim-audit@local`, MV2). |
| `extension/*.zip` | 1 file, 7.8 KB | `firefox_neovim_capability_audit_prototype-1.0.0.zip` — byte-identical contents to `prototype/` (all 7 entries md5-match the source files). Pure duplicate of source. |
| `screenshots/` | 11 PNGs, 256 KB | `test-01`–`test-06`, `test-extension-{cmdbar,hints,normal}-mode`, `test-usercontent-aboutblank`, `test_baseline`. Matches `REPORT.md` §13's "11 screenshots" claim. |
| `REPORT.md`, `CAPABILITY_MATRIX.md` | 2 files | Identical to the root copies (md5 `5f0daec8…`, `4c18159d…`). |

### 1.3 `firefox-neovim/` (59 files) — the built product

| Subdir | Files | Notes |
|---|---|---|
| `extension/` | 25 files | The real extension: `background/` 7 files (28 KB), `content/` 5, `ui/` 5, `config/` 3, `manifest.json` (MV2, v1.0.1, id `firefox-neovim@local`), `newtab.html` + `ui/newtab.js`, icons. No sidebar (contrast prototype). |
| `firefox/` | 3 files | **Canonical per installer:** `user.js` (29 prefs), `userChrome.css` (153 lines), `userContent.css` (7 lines). |
| `chrome/` | 1 file | `userChrome.css`, md5-identical to `firefox/userChrome.css` (`6ba71288…`). Dead duplicate — nothing references it (see §3.1). |
| `profile/` | 1 file | `user.js`, 80 prefs, **different** from `firefox/user.js` (see §3.1). Nothing references it. |
| `native/host/` | 2 files | `bridge.py` (229 lines, production bridge with allowlist + Omarchy theme support) and `neovim_bridge.json` (stale hardcoded path — see §3.3). |
| `install/` + `install.sh` | 2 files | `install/setup.sh` (139 lines, the real installer, 7 steps) + `install.sh` (128 B, thin wrapper: `exec bash "$ROOT_DIR/install/setup.sh"`). Not a conflict — wrapper + implementation. |
| `bin/` | 1 file | `bin/firefox-neovim` launcher (web-ext / `firefox --profile` fallback, stale-lock cleanup). |
| `omarchy/` | 2 files | `themed/firefox-userChrome.css.tpl` (153 lines, `{{ background }}` etc. template — same file as `chrome/userChrome.css` with tokens substituted) + `hooks/theme-set.d/firefox-theme.sh` (copies compiled theme CSS into the profile). |
| `docs/` | 2 files | `PROJECT_OVERVIEW.md` 58,446 B (the review/correction document — the only doc that questions the other docs) and `USER_GUIDE.md` 23,182 B (newer user guide). |
| `tests/` | 17 files | `test_acceptance.py` (423 lines), `acceptance_results.json` (50 keys, all `"PASS"`), `test_page.html`, 14 screenshots (12 `AT-*` + 2 stray — see §4.2). |
| `dist/` | 2 files | `firefox_neovim_environment-1.0.1.zip` (29,694 B) + `firefox-neovim-dist.tar.gz.raw.json` (740 B — see §1.4). |
| `extension/dist/` | 1 file | `firefox_neovim_environment-1.0.1.zip` (33 KB), **different md5 and different contents** from `dist/`'s zip (see §3.5). |
| `README.md` | 1 file | md5-identical to root `README.md` (`f3279571…`). |

### 1.4 Unexamined / absent artifacts

- **`firefox-neovim/dist/firefox-neovim-dist.tar.gz` (1.1 MB) was NOT fetched** (too large for the connector) and is **absent from the mirror** — the mirror contains only `firefox-neovim-dist.tar.gz.raw.json`, a 740 B connector placeholder recording that the file is 1,095,973 bytes, SHA `6ac7192d…`, at a token-redacted `raw.githubusercontent.com` URL. Two consequences: (a) its contents are unverified; (b) it contradicts `firefox-neovim/docs/USER_GUIDE.md` §11, which tells a friend the archive is **"~88 KB"** — 1,095,973 bytes is ~1.1 MB, ~12× larger. One of the two numbers is wrong.
- **`firefox-neovim/extension/dist/` vs `dist/` zips differ** (md5 `29e80e9e…` vs `220dea05…`). The `extension/dist/` copy has 28 entries (includes `ui/newtab.js`); the `dist/` copy has 27 (no `ui/newtab.js`); 10 files differ in content (`background/commands.js`, `main.js`, `tabs.js`, all three `config/*.js`, `content/hints.js`, `input.js`, `modes.js`, `ui/command.js`, `newtab.html`). At least one is stale relative to live source. `install/setup.sh` step 7 regenerates the zip from live source on every install, so both committed zips are redundant as well as mutually inconsistent.
- No `__pycache__` / `*.pyc` present in the mirror (despite `PROJECT_OVERVIEW.md` §18 mentioning a `tests/__pycache__/test_acceptance.cpython-314.pyc` — that file is not in this mirror).

---

## 2. Documentation conflicts and near-duplicates

### 2.1 Exact duplicates (md5-verified — delete all but one copy)

| Files | md5 | Verdict |
|---|---|---|
| `README.md` == `firefox-neovim/README.md` | `f3279571…` | Keep the `firefox-neovim/` copy; delete root copy (its relative link `[USER_GUIDE.md](docs/USER_GUIDE.md)` only resolves inside `firefox-neovim/` — from root it points at nonexistent `docs/`). |
| `REPORT.md` == `firefox-audit/REPORT.md` | `5f0daec8…` | Keep `firefox-audit/` copy; delete root copy. |
| `CAPABILITY_MATRIX.md` == `firefox-audit/CAPABILITY_MATRIX.md` | `4c18159d…` | Keep `firefox-audit/` copy; delete root copy. |

### 2.2 `browser_readme.md` vs `REPORT.md` — brief vs report (same audit, opposite roles)

Same topic (Firefox capability audit), different documents that must not be merged naively:

- `browser_readme.md` (20,370 B, 1,117 lines) is the **brief/prompt given to the auditing agent**: *"Do NOT design the final system yet"* and *"We are trying to discover the actual boundary of what is possible before designing the system."* §§1–33 enumerate what to investigate; "Final Deliverable" (§994) demands a report distinguishing *"Firefox officially exposes this API"* from *"Firefox UI happens to be customizable with CSS"* from *"A privileged extension can do this"* from *"We can hack around it"* from *"This requires changing Firefox itself"* — *"Do not blur these categories."*
- `REPORT.md` (21,145 B, 288 lines) is the **deliverable answering that brief**, dated **September 14, 2026**, platform *"Omarchy 4.0.3 (Arch Linux, Kernel 7.2.3, Hyprland Wayland Compositor)"*, target *"Mozilla Firefox 155.0.1"*.
- Conflict of framing: the brief forbids designing the system; the report's Executive Summary already concludes the architecture: *"We do NOT need to fork or rebuild the Firefox source code… is **100% achievable** using a tri-layer architecture."* That headline **overstates the report's own matrix**: `CAPABILITY_MATRIX.md` marks five capabilities PARTIAL (intercept keys in browser chrome/URL bar, intercept keys on `about:*`/AMO, override native shortcuts `Ctrl+T`/`Ctrl+W`, replace address-bar autocomplete, inject arbitrary JS into browser chrome), each requiring privileged integration or compositor shortcuts. "100% achievable" is only true with the qualifier "via privileged integration where noted" — which the matrix has and the headline drops.
- Numbers disagree across the audit docs: hint benchmark is *"500 DOM elements: **3.7 ms**"* (`REPORT.md` §9, repeated in `firefox_ricing.md` AT-06) vs *"<12ms for 10k nodes"* (`REPORT.md` §"Fast link hint navigation", `CAPABILITY_MATRIX.md` "Link Hint Generation" row). Both may be true of different measurements, but no doc says so; `experiments/link-hints/hint_benchmark.py` is a *simulation* ("Simulates DOM element traversal"), not a measurement against a live page.

### 2.3 `USER_GUIDE.md` (root) vs `firefox-neovim/docs/USER_GUIDE.md` — stale vs current (NOT duplicates)

Root: 13,901 B / 245 lines. Nested: 23,182 B / ~390 lines. The nested copy is a strict superset in content plus a rewrite of the install section. Divergences:

- **Launch:** root guide has no launch section — its install block is `cd /home/test/Work/firefox-neovim` + `npx web-ext run …`. Nested guide adds *"How to Launch Firefox Neovim"*: `SUPER + N` hotkey, `firefox-neovim [url]`, Rofi `SUPER + Space → Firefox Neovim`. A user following the root guide never learns the launcher exists.
- **Leader namespaces:** root: *"`Find`, `Buffers`, `Search`, `Windows`"*; nested: *"`Find`, `Buffers`, `Search`, `Theme`, `Windows`"*. The Theme namespace (`<Space> t s` theme picker, `<Space> f t`) exists in `extension/config/keymaps.js` (`"t": { action: "PICKER_THEMES" … }`, `LEADER.t` "+Theme"), so the **root guide is wrong/omitted** and the nested guide matches code.
- **Modes:** root has only *"Insert Mode Safety (`i` and Form Fields)"* (auto-INSERT on input focus). Nested adds **PASSTHROUGH mode**: *"Press `i` or `I` in `NORMAL` mode on any webpage to enter `-- PASSTHROUGH --`… All keyboard events pass directly and untouched to the underlying website"* (YouTube `j`/`l`/`k`/`f` etc.). Code confirms it: `keymaps.js` maps `"i"/"I"` to `ENTER_PASSTHROUGH_MODE`. Root guide users have no way to use YouTube-style sites.
- **Distribution:** nested adds §11 "share with a friend" (single-file `dist/firefox-neovim-dist.tar.gz`, *"~88 KB"*, `./install.sh`) and §12 Troubleshooting/FAQ (stale lock, `SUPER+N` failure, uninstall). Root has neither. The §11 tarball path does not exist in the mirror (see §1.4), and its size claim conflicts with the placeholder (1.1 MB).
- **Command examples:** root `:tabnew`, `:b`, `:q`; nested adds `:theme`. Minor, consistent with the Theme addition.

### 2.4 `README.md` vs `Built report.md` vs `firefox-neovim/docs/PROJECT_OVERVIEW.md` — the "100% PASS" contradiction

This is the sharpest conflict in the repo. Three documents describe the same V1 and disagree about whether it works:

- `README.md` badge: `Acceptance Suite — 100% PASS`. Tree claims `acceptance_results.json <- Automated test results (100% pass)`, zip `firefox_neovim_environment-1.0.0.zip`.
- `Built report.md`: *"I have completed the full implementation, automated testing, packaging, and documentation"*; *"Automated Acceptance Test Results (100% Pass)"* with a 10-row table (AT-01/02/04/05/07/08/09/10/16/17), each *"PASS"* with a screenshot link. Tree claims the same 1.0.0 zip.
- `firefox-neovim/tests/acceptance_results.json`: **50 keys, all `"PASS"`** (AT-01…AT-50).
- `firefox-neovim/docs/PROJECT_OVERVIEW.md` §7 directly contradicts all of the above: *"**'100% acceptance test pass'** | ❌ Still misleading … `test_acceptance.py` only implements 10 of the 48 named criteria, and **every test unconditionally writes `"PASS"` with no assertion** — it would report PASS even on a blank screen."* It also records the root cause of the reported *"somewhat works"* experience: *"All 7 background scripts were 0-byte empty files"* in the original V1, *"reportedly … hotfixed to v1.0.1"*.
- **What the current test file actually shows (read directly, not via PROJECT_OVERVIEW):** `test_acceptance.py` (423 lines) is *not* what PROJECT_OVERVIEW §7 describes anymore — PROJECT_OVERVIEW's "10 of 48 / unconditional PASS" is itself stale, because it describes the `Built report.md` table, not the current script. The current script:
  - Has **real asserts** for the native bridge (AT-34/35/36/37/46/49/50: bridge ping, allowlist rejection, real `uname` comparison, Omarchy theme extraction/listing) and static source checks (AT-24/25/30, AT-43).
  - Writes **17 results from a single grep**: after asserting only that `"tabrestore"`, `"pin"`, `"mute"`, `"tabhide"` appear in `config/commands.js`, it awards PASS to AT-11, 12, 13, 14, 15, 18, 23, 28, 32, 33, 38, 39, 40, 41, 42, 45, 47 — including AT-38 Tab Persistence and AT-39 Fuzzy Picker Scale, which no grep can establish.
  - The live-browser section (AT-01/02/03/04/05/06/07/08/09/10/16/17/19/20/21/22/27/31) types keys with `wtype`, takes a screenshot, and writes `"PASS"` with **no assertion on browser state or screenshot content** — e.g. AT-09 "Buffer Picker" checks the picker *opens*, not that it lists real tabs (the exact failure the empty-background-scripts bug caused). AT-27 writes PASS with no action at all.
  - So the honest statement is: **50/50 keys written, of which ~8 are genuinely asserted, ~17 are inferred from one grep, and ~19 are screenshot-and-hope**. Neither "100% PASS" (README/Built report) nor "every test unconditionally writes PASS" (PROJECT_OVERVIEW §7) is currently accurate. Both need replacing with a per-criterion evidence table.
- **Acceptance-criteria numbering drift** between spec and test file (spec = `firefox_ricing.md` §§63–110, AT-01…AT-48; test file = AT-01…AT-50):
  - AT-15: spec = **Page Search**; test file = **Restore Buffer Command**. AT-40: spec = **Keyboard-Only Session**; test = **Visual Mode Selection**. AT-41: spec = **Mouse Compatibility**; test = **Pin/Mute Commands**. AT-42: spec = **Restart Persistence**; test = **Mouse Compatibility**. (AT-43/44/45/46/47/48 agree.)
  - AT-49/AT-50 (Omarchy Theme Extraction/Listing) exist **only** in the test file and results JSON — there is no AT-49/50 in the spec. The spec's 48 criteria end at AT-48 Documentation.
  - PROJECT_OVERVIEW §19 lists the spec's AT-31…AT-40 with yet another gloss ("AT-34 Native Bridge Failure" vs test file's "AT-34 Native Bridge Baseline") — the same numbers mean different things in different files.

### 2.5 `firefox_ricing.md` (spec) vs the built product

- **Status line:** *"Project status: Design specification"* — it is a *pre-build* spec (72 KB, 2,413 lines, §§1–60 Markdown + §§61–110 AT-01…AT-48 in **raw HTML**, apparently pasted from a rendered export: `<h1>61. V1 Acceptance Criteria</h1>…`). The HTML tail is a format break: it renders, but it is uneditable as Markdown and is the only HTML-formatted file in the repo.
- **Leader hierarchy:** spec §13 proposes top-level `<leader> f / b / h / w / s / g / d` (find, buffers, history, windows, search, web, downloads) and §14's which-key mock shows `f b h w s d`. Implementation (`keymaps.js`) has `f / b / t / s / w / q` — no top-level `h`, `g`, or `d`; history/downloads/web-search live *under* `f` (`fh`/`fd`/`ff`); `t` is Theme, `q` is Quit. The spec says *"The exact hierarchy should be derived from LazyVim's actual default conventions before implementation"* — that derivation happened, but the spec was never updated, so spec and code disagree on the record.
- **Deferred scope is consistent** (a rare agreement): spec §61.1 excludes registers/marks/macros/operators/splits from V1; `Built report.md`'s closing tip lists the same items as *"post-V1 features"*; PROJECT_OVERVIEW §10/§19 confirms the absence is a scope decision, not a gap. Do not let a cleanup "fix" this into a discrepancy — it is not one.
- **Portability:** spec §§49/51/52 demands a transferable config and (per PROJECT_OVERVIEW §9) adapter separation / a Zen target; as built it is a single flat Firefox-only `extension/` tree with hardcoded `/home/test` paths in docs and in committed `neovim_bridge.json`. PROJECT_OVERVIEW §9 flags this as *"a real gap between stated intent and current structure."*
- **Workspaces:** the seed idea (`browser ricing.md`: *"tabs but devided in workspaces. each workspace has it's group of tabs"*) is recorded in PROJECT_OVERVIEW §1 as *"not yet part of the build"*. The spec's tab/workspace language (§§16–19, §39) never became a workspace feature. Not a contradiction — an unimplemented idea that should be labelled as such, not left as an implied feature.

### 2.6 `PROJECT_OVERVIEW.md` vs everything — the corrector that is itself stale

58,446 B, 20 sections. It is the most valuable doc in the repo (only one that checks claims against source) and also unreliable in places:

- §4: *"Confirmed against `tree.txt` (14 directories, 41 files)"* — `tree.txt` **does not exist** in the mirror. Actual `firefox-neovim/`: 59 files. The structure block it prints omits `bin/`, `chrome/`, `dist/`, `install.sh`, `omarchy/`, `profile/` and lists the 1.0.0 zip — i.e. it describes the *V1* tree, not the current one.
- §7 (see §2.4): its "10 of 48 / unconditional PASS" verdict describes `Built report.md`'s table, not the current 423-line test script. Its hotfix narrative (empty background scripts → v1.0.1) rests on *"the agent's own diagnosis message (given directly to you…)"* and on `firefox-neovim.zip` — **neither the message nor the zip is in the repo**. In the current mirror the background scripts are non-empty (`tabs.js` 12,019 B, `commands.js` 6,379 B, `main.js` 5,981 B, others 691–1,568 B), which is consistent with the hotfix story but does not prove it: with a single commit there is no before/after to diff.
- §12/§16/§19: long passages agonise over whether the audit artifacts were "lost" — then §19 resolves it: they were *"never lost, they're just in a sibling directory (`firefox-audit/`)"*. That resolution is now moot in the merged repo (both dirs are present), but the anxious §§12–16 text remains, reading as if the artifacts are still missing. A reader new to the repo will be misled.
- §18: *"Stray test artifacts … `actual_workspace2_screen.png` and `current_user_firefox.png` … plus a compiled `tests/__pycache__/…pyc`"* — the two PNGs exist (192 KB and 172 KB, the two largest screenshots in the repo); the `.pyc` does not (see §1.4). It also says *"only 6 official AT-* screenshots"*; the mirror has **12** `AT-*` screenshots (AT-01, 03, 04, 07, 09, 16, 17, 19, 20, 21, 22, 31) — the count changed between the doc's writing and this mirror, another undated drift.
- Provenance references with no source in the repo: `tree.txt` (×8), `another_conversation.md` (×3), `conversation_part_3.md` / `conversation_part_4.md` (×2 each), `guide_review.md` (×2), `firefox-neovim.zip` (×2). If those transcripts are not being published, the sentences depending on them ("the agent said…", "you noted explicitly…") are unverifiable and should be rewritten as repo-grounded claims or dropped.
- No date anywhere in the document ("Status as of last check-in" — undated).

### 2.7 Dates / versions — what can actually be ordered

| Claim | Source | Status |
|---|---|---|
| Audit: Firefox 155.0.1, Omarchy 4.0.3, Kernel 7.2.3, Sept 14 2026 | `REPORT.md` header | Only dated doc in the repo. |
| Extension v1.0.0 | `Built report.md`, `README.md` tree, prototype manifest, audit zip name | The documented V1. |
| Extension v1.0.1 | `firefox-neovim/extension/manifest.json`, both 1.0.1 zips, `setup.sh` step 7 | The shipped code. `PROJECT_OVERVIEW.md` §18: *"every prior doc refers to 1.0.0… at least one build iteration happened after the documentation was last written."* |
| Firefox 155.0.1 | `REPORT.md`, `PROJECT_OVERVIEW.md` §14 ("Tested on Firefox 155.0.1") | Consistent. No other Firefox version appears anywhere. |
| MV2 vs MV3 | `Built report.md`: *"MV2, zero-latency"*; `PROJECT_OVERVIEW.md` §7/§16: *"Still MV2, still unresolved… No evidence this was actually investigated."* | Agreed fact, unresolved decision. MV2 is a real future-migration risk for a daily-driver extension; the "zero-latency" justification is asserted, never evidenced. |
| "100% of your screen space" / zero-chrome | `README.md`, root + nested `USER_GUIDE.md` | Consistent as a design claim; the final CSS autohides rather than removes the nav bar (see §3.4), so "zero-chrome by default" is the accurate phrasing, "100%" is marketing. |

No other dates exist in any doc. The relative order audit → spec → V1 build → hotfix → review is reconstructable from content only.

---

## 3. Code / config conflicts

### 3.1 `chrome/` vs `firefox/` vs `profile/` — three userChrome/user.js homes, one live

- `firefox-neovim/chrome/userChrome.css` **==** `firefox-neovim/firefox/userChrome.css` (md5 `6ba71288…`, 153 lines each). Exact duplicate.
- `firefox-neovim/firefox/user.js` (29 prefs, curated: stylesheets on, backdrop-filter on, newtab Catppuccin, telemetry off, `xpinstall.signatures.required=false`, activity-stream feeds off) is the one `install/setup.sh` step 3 actually copies: `cp "$INSTALL_DIR/firefox/userChrome.css" …/chrome/userChrome.css`, `userContent.css`, `user.js`.
- `firefox-neovim/profile/user.js` (80 prefs) is **never referenced** by `setup.sh`, `bin/firefox-neovim`, `README.md`, or `PROJECT_OVERVIEW.md` (verified by grep). It is a different file, not a copy: it reads like a Selenium/WebDriver test-profile template — `webdriver_accept_untrusted_certs`, `webdriver_enable_native_events`, `webdriver_assume_untrusted_issuer`, `extensions.autoDisableScopes=10`, `browser.safebrowsing.*` disabled wholesale including dummy `http://localhost/safebrowsing-dummy/…` provider URLs, `dom.max_script_run_time=30`, `offline-apps.allow_by_default=true`. It shares many prefs with `firefox/user.js` (same values for `browser.startup.page`, telemetry, typeaheadfind, etc.) but adds ~50 prefs the shipped profile does not set, and omits the activity-stream prefs the shipped one sets. `.gitignore` contains a `test-profile/` entry — `profile/` looks like a leftover of a test-profile directory that was renamed, not a live config. **If both were ever applied, `profile/user.js` would silently disable Safe Browsing and updates in a daily-driver profile** — that is a live footgun, not just clutter.
- `firefox-neovim/chrome/` is likewise unreferenced anywhere. `firefox/` is the canonical dir (installer + launcher + docs agree).
- **Resolution:** keep `firefox/`; delete `chrome/` (byte-duplicate) and `profile/` (superseded test template) — or, if `profile/user.js` was the *audit's* test profile, move it to `firefox-audit/` with a README note and delete it from the product. Do not keep two `user.js` files in the product tree.

### 3.2 `install.sh` (128 B) vs `install/setup.sh` (139 lines) — not a conflict

`install.sh` is a 4-line wrapper: `exec bash "$ROOT_DIR/install/setup.sh" "$@"`. Keep both; the wrapper is the documented entry point (`./install.sh` in the nested USER_GUIDE §11). Note the README/Built report still document the old entry point (`/home/test/Work/firefox-neovim/install/setup.sh` — absolute, machine-specific, dead on any other machine).

### 3.3 Native bridge: prototype vs production; stale committed manifest

- `firefox-audit/experiments/native-messaging/bridge.py`: 61 lines, minimal prototype (stdio framing, ping/system_info/workspaces dispatch).
- `firefox-neovim/native/host/bridge.py`: 229 lines, md5 `c77a1730…` vs prototype `e73537ce…`. Adds: `ALLOWED_DISPATCHES` allowlist (`workspace`, `movetoworkspace`, `focuswindow`, `togglefloating`, `fullscreen`, …), Omarchy theme get/list/set (`get_omarchy_theme`, `list_omarchy_themes`, `set_omarchy_theme` reading `~/.local/state/omarchy/current/theme/`), input validation on theme names. The production bridge is a strict superset in capability; the prototype is audit evidence, not a competing implementation. Keep both in their own projects; do not "merge" them.
- `firefox-neovim/native/host/neovim_bridge.json` (committed) contains `"path": "/home/test/Work/firefox-neovim/native/host/bridge.py"` — a hardcoded path to the agent's machine. `setup.sh` step 2 regenerates this file correctly with `"$INSTALL_DIR/native/host/bridge.py"`, so the committed copy is never used by the installer and is wrong everywhere except the original machine. Either delete it (installer generates it) or template it (`$INSTALL_DIR` placeholder). Same class of bug as the `file:///home/test/…` links (§4.3).
- The audit prototype manifest has **no** `nativeMessaging` permission and id `neovim-audit@local`; the real manifest has `nativeMessaging` + `cookies` and id `firefox-neovim@local`. Consistent with prototype→product, not a conflict — but the two manifests must not be confused during install (the prototype zip is also named `firefox_neovim_…`, inviting exactly that confusion).

### 3.4 `firefox-audit/userChrome/test-*.css` vs `firefox-neovim/*/userChrome.css` — experiments vs merged product

| Audit test file | Fate in the final 153-line `userChrome.css` |
|---|---|
| `test-01-hide-tabbar.css` (8 lines, `#TabsToolbar { visibility: collapse }`) | Folded in verbatim (final §1, plus `#PersonalToolbar`). |
| `test-02-hide-navbar.css` (4 lines, `#nav-bar` collapse) | Superseded: final **autohides** the nav bar (`#navigator-toolbox:not(:hover) #nav-bar { visibility: collapse … margin-top: -100px }`) instead of removing it. |
| `test-03-hide-all-chrome.css` (4 lines, `#navigator-toolbox { display: none }`) | Superseded: final keeps the toolbox (transparent, `min-height: 0`, no border) so the autohide nav bar can return. `display: none` and autohide are mutually exclusive designs. |
| `test-04-autohide-navbar.css` (16 lines) | Folded in (final §4). This is the winning design. |
| `test-05-floating-commandline-urlbar.css` (22 lines, centered `#urlbar`) | Folded in (final styles `#urlbar` as a floating centered bar). |
| `test-06-transparent-rice.css` (10 lines, `rgba(24,24,37,0.75)` backgrounds) | **Not** carried over: final uses solid `#1e1e2e` + `transparent` toolbox, relying on `layout.css.backdrop-filter.enabled` instead. The transparency experiment's conclusion is undocumented — was it dropped for readability, performance, or Wayland blur behaviour? Unknown. |
| `userContent/test-usercontent.css` (23 lines: `about:blank` + `about:preferences` + `about:addons` styling) | Partially carried over: final `userContent.css` (7 lines) styles only `about:blank` / `about:newtab` / `about:home`. The `about:preferences`/`about:addons` dark styling was dropped without a note. |

The audit test files are the evidence behind the final CSS and should be kept **in the audit project**, clearly labelled as experiments — not deleted, not merged into the product. What is missing is a one-paragraph note saying which experiment won and why test-03/test-06 lost.

### 3.5 `.gitignore` vs what is actually committed

```
__pycache__/  *.py[cod]  *$py.class  *.log  .DS_Store  Thumbs.db
test-profile/
dist/*.zip
dist/*.tar.gz
```

- `dist/*.zip` / `dist/*.tar.gz` only match a **root-level** `dist/` directory, which does not exist. They do **not** match `firefox-neovim/dist/*.zip`, `firefox-neovim/extension/dist/*.zip`, or `firefox-audit/extension/*.zip` — all three zips are committed despite the evident intent to ignore build output. Fix: `**/dist/*.zip`, `**/dist/*.tar.gz`, `**/*.zip` (or keep one release zip deliberately and ignore the rest — decide, see §6).
- `test-profile/` is ignored but no such directory exists; `firefox-neovim/profile/` (see §3.1) is not covered by it — consistent with the theory that `profile/` is a renamed leftover of a test profile.
- `*.log` is ignored, but `firefox-audit` experiments write results as JSON, not logs — no conflict.
- `firefox-neovim/dist/firefox-neovim-dist.tar.gz.raw.json` is a **connector fetch placeholder, not a repo file**: it records a failed/oversize fetch of the 1.1 MB tarball. It should never have been committed — it contains a (redacted) tokenised GitHub URL and describes a file that is not in the repo. Delete it; re-fetch the tarball properly or drop the tarball from the release story.

### 3.6 Extension: prototype vs real (not a conflict, but two things with confusingly similar names)

| | Audit prototype (`firefox-audit/extension/prototype/`) | Real (`firefox-neovim/extension/`) |
|---|---|---|
| Manifest | v1.0.0, MV2, id `neovim-audit@local`, no `nativeMessaging` | v1.0.1, MV2, id `firefox-neovim@local`, `nativeMessaging` + `cookies` |
| Background | 1 file, 124 lines, audit metrics (`auditMetrics`, `tabsQueried`…) | 7 files, 28 KB, real tab/history/bookmark/download/command/native modules |
| Content | 1 file, 388 lines | 5 files (`modes.js` 356 lines is the state machine; `input.js`, `hints.js`, `page_navigation.js`, `selection.js`) |
| UI | `sidebar.html`/`sidebar.js` — **tree/buffer sidebar** | No sidebar; picker/which-key/command bar/newtab (`newtab.html`, added in the 1.0.1 hotfix per PROJECT_OVERVIEW §18) |
| Zip | `firefox_neovim_capability_audit_prototype-1.0.0.zip` (byte-identical to source) | Two divergent 1.0.1 zips (see §1.4) |

The sidebar is the one feature the prototype had that the product dropped: REPORT.md's Executive Summary promises *"tree/buffer sidebar management"*, the final product replaces it with the transient buffer picker. That is a design change, undocumented anywhere except by omission. If the sidebar is intentionally dead, say so; if it is a planned feature, it belongs on the roadmap, not silently absent.

---

## 4. Dead / stale / superseded material

### 4.1 Superseded by a later version (delete or archive, do not keep as live docs)

- Root `README.md`, `REPORT.md`, `CAPABILITY_MATRIX.md` — exact duplicates (§2.1).
- Root `USER_GUIDE.md` — older guide superseded by `firefox-neovim/docs/USER_GUIDE.md` (§2.3). Dangerous precisely because it is *almost* the same file: it omits Theme/PASSTHROUGH/launcher.
- `firefox-neovim/chrome/userChrome.css` — byte-duplicate (§3.1).
- `firefox-neovim/profile/user.js` — superseded test-profile template (§3.1).
- `firefox-neovim/dist/firefox_neovim_environment-1.0.1.zip` — stale build (missing `ui/newtab.js`, 10 files differ from the other zip; §1.4). Regenerable by `setup.sh` step 7.
- `firefox-neovim/extension/dist/firefox_neovim_environment-1.0.1.zip` — also regenerable; keep at most one, and only if releases are distributed as zips (see §6).
- `firefox-audit/extension/firefox_neovim_capability_audit_prototype-1.0.0.zip` — byte-identical to `prototype/` source; regenerable with one `zip` command.
- `firefox-neovim/dist/firefox-neovim-dist.tar.gz.raw.json` — fetch placeholder, not a repo file (§3.5).
- `README.md` / `Built report.md` references to `firefox_neovim_environment-1.0.0.zip` — that filename exists nowhere in the repo.

### 4.2 Test results that contradict the README's claims

- See §2.4 in full. Short version: README badge "100% PASS" + `acceptance_results.json` 50/50 PASS vs `PROJECT_OVERVIEW.md` §7 ("misleading… would report PASS even on a blank screen") vs the actual `test_acceptance.py`, which genuinely asserts ~8 criteria, infers 17 from one grep, and screenshot-hopes ~19. The `AT-03`/`AT-31` screenshots are **byte-identical** (md5 `23eef9b8…`, 48 KB each) despite supposedly capturing two different tests (insert-mode typing vs contenteditable editing — `test_acceptance.py` lines 270–282 vs 387–399 run different `wtype` sequences and save to different filenames). At least one of those two screenshots is not evidence for its named test. The other 10 `AT-*` screenshots are unique files.
- Screenshot coverage: 12 `AT-*` screenshots exist for 50 result keys; 38 results have no visual evidence (many are non-visual by nature, but `Built report.md`'s table implies screenshot proof for its 10, and only those 10 exist from the original run — AT-19/20/21/22/31 screenshots exist in the mirror but are **not** in `Built report.md`'s table, i.e. the report predates them).
- Stray screenshots `tests/screenshots/actual_workspace2_screen.png` (192 KB) and `current_user_firefox.png` (172 KB) are unreferenced by `test_acceptance.py` and `acceptance_results.json` (PROJECT_OVERVIEW §18 flags them). They appear to be ad-hoc captures of a real desktop, possibly containing personal browsing state — review before keeping; they are the two largest screenshots in the repo.

### 4.3 Broken references (links to files that don't exist, paths that don't work)

- **All `file:///home/test/Work/…` links are dead off the original machine.** Counted across `README.md`, `Built report.md`, `REPORT.md`, `firefox-neovim/docs/PROJECT_OVERVIEW.md`, and both USER_GUIDEs: links to `firefox-audit/`, `firefox-neovim/`, `firefox_ricing.md`, `research/api_summary.json`, `experiments/…`, `tests/test_acceptance.py`, `tests/screenshots/AT-*.png`, `docs/USER_GUIDE.md`, `extension/config/keymaps.js`, `native/host/bridge.py`, `dist/firefox-neovim-dist.tar.gz`, and more. In a GitHub repo these should be relative links (`../firefox-audit/…`, `docs/USER_GUIDE.md`). This is the single most mechanical cleanup: a global replace of the `file:///home/test/Work/` prefix.
- **Missing files referenced from docs:** `tree.txt` (8× in PROJECT_OVERVIEW), `another_conversation.md` (3×), `conversation_part_3.md` / `conversation_part_4.md` (2× each), `guide_review.md` (2×), `firefox-neovim.zip` (2×), `Built_report.md` (9× — note the underscore: the actual file is `Built report.md` with a space, so even the filename reference is wrong), `dist/firefox-neovim-dist.tar.gz` (2× — absent from mirror, see §1.4), `firefox_neovim_environment-1.0.0.zip` (README + Built report — absent; only 1.0.1 zips exist).
- **Root `README.md`'s** `[USER_GUIDE.md](docs/USER_GUIDE.md)` link resolves to a nonexistent root `docs/` (only correct inside `firefox-neovim/`).
- **`PROJECT_OVERVIEW.md` §4** claims its structure block was "confirmed against `tree.txt`" — unverifiable, and the block is wrong for the current tree (omits `bin/`, `chrome/`, `dist/`, `install.sh`, `omarchy/`, `profile/`; lists the 1.0.0 zip).
- **Spec §49 "Suggested Project Structure"** (`firefox_ricing.md`) vs the actual tree: the spec's proposed layout was not followed (no adapter separation, no `experiments/` inside the product) — flag as "spec structure superseded by as-built structure", not as a bug to fix by restructuring code.
- **Filenames with spaces:** `Built report.md`, `browser ricing.md`. They work, but they break naive shell/glob handling and are inconsistent with every other file in the repo. Rename to `Built-report.md` / `browser-ricing-idea.md` (or fold into docs) during cleanup.

### 4.4 Earlier prototypes superseded by later ones

- Audit `userChrome/test-02` (hide navbar) and `test-03` (hide all chrome) superseded by `test-04` autohide as the final design (§3.4). Keep as experiments; do not present as alternatives in the product docs.
- Audit prototype extension superseded by the real extension (§3.6); the sidebar concept inside it is the only unaccounted-for feature.
- `profile/user.js` superseded by `firefox/user.js` (§3.1).
- `test_acceptance.py`'s predecessor (the 10-criterion run behind `Built report.md`) superseded by the current 50-key script — but the docs were never updated to match, leaving three different counts (10 / 48 / 50) in circulation.

---

## 5. Proposed target structure

**Recommendation: one repo, two projects, plus a small archive.** The audit and the product have different audiences (audit = evidence for "can Firefox do X?"; product = "install and use it") and different lifecycles (audit is frozen history; product is live). Splitting into two repos would lose the link between evidence and implementation and would strand the root docs; keeping them flat at root (current state) causes the duplication. So: one repo, two top-level projects, one root README as a router, docs kept with the project they describe, and an `archive/` for the agent paper trail.

```
browser-ricing/
├── README.md                    # router only: what the two projects are, which to read, install in 3 lines
├── .gitignore                   # fixed: **/dist/*.zip, **/dist/*.tar.gz, **/*.zip (or allowlist one release zip)
├── firefox-audit/               # Phase 1 — FROZEN. Evidence for the capability claims.
│   ├── README.md                # NEW: 1 page — what was audited, on what (FF 155.0.1, 2026-09-14), verdict + PARTIALs
│   ├── REPORT.md                # keep (canonical; delete root copy)
│   ├── CAPABILITY_MATRIX.md     # keep (canonical; delete root copy)
│   ├── userChrome/ userContent/ # keep (experiments)
│   ├── experiments/             # keep (incl. prototype bridge.py)
│   ├── research/                # keep, but see decision Q1 (schemas/ is 757 KB vendored data)
│   ├── screenshots/             # keep (11 audit screenshots)
│   └── extension/prototype/     # keep; DELETE the .zip (byte-identical to source)
├── firefox-neovim/              # Phase 2 — LIVE product.
│   ├── README.md                # keep (canonical; delete root copy); fix tree, version 1.0.1, relative links
│   ├── docs/
│   │   ├── USER_GUIDE.md        # keep (canonical; delete root copy)
│   │   ├── PROJECT_OVERVIEW.md  # keep but REWRITE §§4/7/12/16/18/19 (see §5.2) or demote to archive/
│   │   └── SPEC.md              # MOVED: firefox_ricing.md (renamed; HTML tail converted back to Markdown)
│   ├── extension/               # keep; DELETE extension/dist/*.zip (regenerated by setup.sh)
│   ├── firefox/                 # keep (canonical user.js/userChrome.css/userContent.css)
│   ├── native/                  # keep; DELETE or template neovim_bridge.json (hardcoded /home/test path)
│   ├── install/ install.sh bin/ omarchy/  # keep
│   ├── tests/                   # keep test_acceptance.py + results; see §5.2 on the PASS claim
│   └── dist/                    # DELETE the whole dir (stale zip + fetch placeholder); releases via GitHub Releases, not committed zips
└── archive/                     # NEW. Agent paper trail — history, not documentation.
    ├── browser-ricing-idea.md   # renamed from `browser ricing.md`
    ├── audit-brief.md           # renamed from `browser_readme.md`
    └── build-report-v1.md       # renamed from `Built report.md`
```

### 5.1 Delete list (each with reason)

| Item | Reason |
|---|---|
| `README.md` (root) | Byte-duplicate of `firefox-neovim/README.md`; its `docs/USER_GUIDE.md` link is broken from root. Replaced by a new router README. |
| `REPORT.md` (root) | Byte-duplicate of `firefox-audit/REPORT.md`. |
| `CAPABILITY_MATRIX.md` (root) | Byte-duplicate of `firefox-audit/CAPABILITY_MATRIX.md`. |
| `USER_GUIDE.md` (root) | Stale copy — omits Theme namespace, PASSTHROUGH mode, launcher, §11/§12. Superseded by `firefox-neovim/docs/USER_GUIDE.md`. |
| `firefox-neovim/chrome/userChrome.css` | Byte-duplicate of `firefox/userChrome.css`; unreferenced by installer, launcher, and docs. |
| `firefox-neovim/profile/user.js` | Unreferenced test-profile template (WebDriver prefs, Safe Browsing disabled); superseded by `firefox/user.js`. Footgun if ever applied. |
| `firefox-neovim/dist/` (entire dir) | Stale 1.0.1 zip (27 entries, missing `ui/newtab.js`, 10 files differ from the other zip) + `firefox-neovim-dist.tar.gz.raw.json` fetch placeholder for a 1.1 MB tarball that is not in the repo. Both regenerable (`setup.sh` step 7). |
| `firefox-neovim/extension/dist/firefox_neovim_environment-1.0.1.zip` | Build output, regenerated on install; keeping it committed guarantees it drifts from source (it already has). |
| `firefox-audit/extension/firefox_neovim_capability_audit_prototype-1.0.0.zip` | Byte-identical to `prototype/` source (all 7 entries md5-match). Regenerable with one `zip` command. |
| `firefox-neovim/native/host/neovim_bridge.json` | Hardcoded `/home/test/Work/…` path; installer regenerates it correctly. Delete, or replace with a `$INSTALL_DIR` template. |
| `firefox-neovim/tests/screenshots/AT-31-contenteditable.png` **or** `AT-03-insert-mode-safety.png` (one of them) | Byte-identical files (md5 `23eef9b8…`); one is not evidence for its named test. Keep one, rename/re-capture the other honestly — do not keep both under different test names. |
| `firefox-neovim/tests/screenshots/actual_workspace2_screen.png`, `current_user_firefox.png` | Unreferenced ad-hoc captures (192 KB + 172 KB, largest screenshots in repo); review for personal browsing state, then delete unless they document a specific bug. |

### 5.2 Merge / rewrite list (which doc becomes canonical for each topic)

| Topic | Canonical doc | Action |
|---|---|---|
| Project pitch + quick start | `firefox-neovim/README.md` | Fix tree (add `bin/`, `dist/` removal, `docs/PROJECT_OVERVIEW.md`, `install.sh`, `omarchy/`, `profile/` removal), version 1.0.0 → 1.0.1, replace `100% PASS` badge with an honest status, replace `/home/test/Work/…` paths with relative paths / `~/` paths. |
| How to use (keybindings, modes, pickers) | `firefox-neovim/docs/USER_GUIDE.md` | Canonical already. Fix the `dist/firefox-neovim-dist.tar.gz` "~88 KB" claim (actual 1.1 MB per placeholder, or drop the tarball story), convert `file:///` links to relative links. |
| Design spec + acceptance criteria AT-01…AT-48 | `firefox-neovim/docs/SPEC.md` (moved from root `firefox_ricing.md`) | Rename; convert §§61–110 from raw HTML back to Markdown; update §13/§14 leader hierarchy to the as-built `f/b/t/s/w/q` (or mark spec as aspirational); add a header: "spec, frozen at design time — implementation divergences are listed in PROJECT_OVERVIEW §7/§10". |
| Audit verdict + evidence | `firefox-audit/REPORT.md` + `CAPABILITY_MATRIX.md` | Keep. Qualify the "100% achievable" headline with the matrix's five PARTIALs; reconcile the 3.7 ms vs <12 ms hint numbers (state what each measured); add a note that `hint_benchmark.py` is a simulation. |
| Audit brief | `archive/audit-brief.md` (from `browser_readme.md`) | Move, don't delete — it is the provenance for why the audit exists. Rename; it is not user documentation. |
| Build report | `archive/build-report-v1.md` (from `Built report.md`) | Move; label "agent completion report for V1.0.0, Sept 2026 — historical; its 100% PASS table covers 10 of 48 criteria". Do not let it pose as current status. |
| Seed idea | `archive/browser-ricing-idea.md` (from `browser ricing.md`) | Move; label workspaces as "idea, not implemented". |
| Project review / corrections | `firefox-neovim/docs/PROJECT_OVERVIEW.md` | **Rewrite or demote.** Either (a) update §§4/7/12/16/18/19 to the current mirror (59 files, 12 AT screenshots, current test script behaviour, `firefox-audit/` present in-repo) and remove/replace references to absent sources (`tree.txt`, conversation transcripts, `firefox-neovim.zip`), or (b) move the whole file to `archive/` as a dated review snapshot and write a short current-status note in its place. Do not keep it as-is: it is the doc a newcomer will trust most, and parts of it are now wrong. |
| Test evidence | `firefox-neovim/tests/acceptance_results.json` + `test_acceptance.py` | Replace the 50×`"PASS"` JSON with a per-criterion table: PASS-with-assertion / PASS-by-inspection (screenshot) / NOT TESTED / NOT IMPLEMENTED, and renumber or annotate AT-15/40/41/42 where test numbering diverges from the spec. Do not re-run to "fix" the numbers — record what the script actually asserts (see §2.4). |
| Install instructions | `firefox-neovim/install/setup.sh` (code) + nested USER_GUIDE §1/§11 | Single source: installer is truth; guides must not restate paths. Root README's `/home/test/Work/firefox-neovim/install/setup.sh` and Built report's copy die with those files. |
| Research dump | `firefox-audit/research/` | Keep as-is pending decision Q1. At minimum add `research/README.md` (2 paragraphs: what was extracted, from which Firefox, with which script, and that `schemas/` is vendored upstream data). |

### 5.3 Keep list (with reason)

| Item | Reason |
|---|---|
| `firefox-audit/` (all source, experiments, screenshots, research) | The only evidence behind the capability matrix; REPORT.md §13's structure is accurate for this dir (verified: 11 screenshots, 6 test CSS + 1 userContent, prototype + zip, 5 experiment groups, 4 research files + generator). |
| `firefox-neovim/extension/` (source) | The live product. |
| `firefox-neovim/firefox/` | Canonical config; the installer's source of truth. |
| `firefox-neovim/native/host/bridge.py` | Production bridge (allowlist + Omarchy themes); the audit prototype is not a substitute. |
| `firefox-neovim/install/`, `install.sh`, `bin/`, `omarchy/` | Installer + launcher + theming; all referenced and mutually consistent. |
| `firefox-neovim/tests/test_acceptance.py`, `test_page.html` | The test harness itself is real (native-bridge asserts are genuine); only its *reporting* is dishonest. Fix the reporting, keep the harness. |
| `firefox-neovim/tests/screenshots/AT-*.png` (11 of 12, after dedup) | Visual evidence for the 10 original + later AT runs. |
| `firefox-neovim/docs/PROJECT_OVERVIEW.md` (after rewrite) or its archived form | The only doc that ever challenged the "100% PASS" claim; losing it would lose the correction. |
| Root `browser ricing.md` content (as archive) | The origin of the project ("firefox is the best candidate… neovim like thing… workspaces") — 763 B of provenance. |

---

## 6. Decisions only rubait can make

1. **Keep the audit/research dump, or drop it?** `firefox-audit/research/schemas/` is 66 vendored Firefox schema JSONs (757 KB, ~40% of the repo) plus `browser.xhtml` (340 KB) and `firefox_default_prefs.json` (164 KB). They are regenerable from any Firefox install via `research/parse_schemas.py` — but only if someone still has that Firefox version. Is the audit frozen history worth ~1.4 MB in the repo, or should `research/` be dropped (keeping `REPORT.md` + `CAPABILITY_MATRIX.md` + `api_summary.json` as the summary) and regenerated on demand?
2. **One repo or two?** The proposal above is one repo, two projects. Would you rather split `firefox-audit/` into its own repo (or archive it entirely) so `browser-ricing` is just the product — or keep the evidence next to the implementation?
3. **Which extension is canonical — and is the prototype's sidebar dead?** The audit prototype has a tree/buffer sidebar; the product replaced it with the transient picker. Is the sidebar intentionally abandoned, or a planned feature? And is `firefox-neovim/extension/` v1.0.1 the current shipping code, or has a newer build (the unexamined 1.1 MB `firefox-neovim-dist.tar.gz`) superseded what's in the repo?
4. **Is `firefox-audit/` history or live work?** If history, it should be frozen (no further edits except a README header saying so). If live, the `hint_benchmark.py` simulation, the `tabs/results.json` prose verdicts, and the unreconciled 3.7 ms vs <12 ms numbers need real re-measurement on the current Firefox.
5. **Keep the screenshots?** 28 PNGs across the repo (~1.26 MB total: 11 audit shots, 14 product shots, 3 icons). The 11 audit screenshots are evidence; the 12 product `AT-*` screenshots are partial evidence (one duplicated pair, 38 criteria with no screenshot); the 2 stray desktop captures (`actual_workspace2_screen.png`, `current_user_firefox.png`) look personal. Keep all, keep only `AT-*`/audit shots, or drop screenshots from git entirely and attach them to releases instead?
6. **Ship build artifacts in git, or via releases?** Three committed zips (two mutually inconsistent 1.0.1 builds, one byte-duplicate of source) plus a missing 1.1 MB tarball. Should zips/tarballs be gitignored (`**/dist/*`) and published via GitHub Releases, or is one committed release zip wanted — and if so, which one, built from what?
7. **What is the honest test status to publish?** The README badge says "100% PASS". The evidence supports something like "8 criteria asserted, 19 screenshot-checked, 17 inferred, rest untested; 2 criteria renumbered vs spec". Do you want the badge removed until a real per-criterion audit (the 48-criterion compliance audit PROJECT_OVERVIEW §16 recommends) is run — or is the "somewhat works, hotfixed to 1.0.1" state acceptable to declare as-is, with the manual check (does `<Space>fb` list real tabs?) as the next step?
8. **MV2 or MV3?** The extension is MV2 ("zero-latency" per Built report, justification never evidenced; PROJECT_OVERVIEW flags it unresolved). For a daily-driver extension, is MV2 a deliberate long-term choice, or should migration to MV3 be scheduled before Firefox deprecates MV2?
9. **What happens to `PROJECT_OVERVIEW.md`?** It is the only corrective doc, but it cites sources not in the repo (conversation transcripts, `tree.txt`, `firefox-neovim.zip`) and contains claims that are now stale (§7's test description, §4's file count). Rewrite it against the current tree, or freeze it in `archive/` as a dated review snapshot?
10. **Is the workspaces idea in scope?** The seed note (`browser ricing.md`) proposes tab workspaces with sub-groups — never implemented, never in the spec's acceptance criteria. Keep it as a future idea, or drop it so it stops reading like a promised feature?
