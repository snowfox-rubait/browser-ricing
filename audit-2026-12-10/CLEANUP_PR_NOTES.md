# browser-ricing — safe-deletes PR, prepared 2026-12-10 (local only, NOT pushed)

Source audit: `~/workspace/browser-ricing-audit/AUDIT.md` (§5.1 delete list).
Mirror (untouched original): `~/workspace/browser-ricing/` — 175 files, 3.4 MB.
Prepared tree: `~/workspace/browser-ricing-cleanup/` — 162 files, 2.9 MB.
Verified with `diff -rq` against the mirror: the only differences are the 13
deletions below plus the new router README and the `.gitignore` fix. No other
file was edited. Nothing has been pushed to GitHub and no backup tag exists
yet — create the backup tag first, then open the PR from this tree.

## What this PR deletes (13 files, ~0.5 MB) and why each is safe

| Deleted | Verification (done 2026-12-10, local mirror) |
|---|---|
| `README.md` (root) | md5 `f3279571…` = `firefox-neovim/README.md`; replaced by a new router README (no 100% PASS claim, relative links only). |
| `REPORT.md` (root) | md5 `5f0daec8…` = `firefox-audit/REPORT.md`. |
| `CAPABILITY_MATRIX.md` (root) | md5 `4c18159d…` = `firefox-audit/CAPABILITY_MATRIX.md`. |
| `USER_GUIDE.md` (root) | Stale copy; canonical `firefox-neovim/docs/USER_GUIDE.md` has Theme namespace, PASSTHROUGH (`i`/`I`), `SUPER+N` launcher, §§11–12 that the root copy omits. |
| `firefox-neovim/chrome/` (whole dir, 1 file) | Only file is `userChrome.css`, md5 `6ba71288…` = `firefox/userChrome.css`. Installer (`install/setup.sh:58`) copies from `firefox/`, never from `chrome/`. |
| `firefox-neovim/profile/` (whole dir, 1 file) | Only file is `user.js`, a WebDriver-style test profile: `browser.safebrowsing.enabled=false`, `malware.enabled=false`, blocklist and updates disabled. Installer (`setup.sh:60`) copies `firefox/user.js` instead; `firefox/user.js` does NOT disable Safe Browsing. Unreferenced anywhere else; deleting removes the footgun. |
| `firefox-neovim/dist/` (whole dir: 1.0.1 zip + `firefox-neovim-dist.tar.gz.raw.json` fetch placeholder) | The zip (27 entries) lacks `ui/newtab.js` and 11 of its files differ from the `extension/dist` zip — it is a stale build. The tarball was never in the repo (placeholder only). `setup.sh:124–128` regenerates the zip on install. |
| `firefox-neovim/extension/dist/firefox_neovim_environment-1.0.1.zip` | Build output; `setup.sh:124–128` recreates it (`mkdir`, `zip -r`, copies to the Firefox profile as `.xpi`). The other committed 1.0.1 zip differs from it in 11 files, so at least one of them is wrong — neither should be committed. |
| `firefox-audit/extension/firefox_neovim_capability_audit_prototype-1.0.0.zip` | Byte-identical to `firefox-audit/extension/prototype/` source: all 7 entries md5-match. Regenerable with one `zip` command. |
| `firefox-neovim/native/host/neovim_bridge.json` | Hardcoded `/home/test/Work/…` path. `setup.sh:33` regenerates it into `~/.mozilla/native-messaging-hosts/` on install. |
| `firefox-neovim/tests/screenshots/AT-31-contenteditable.png` | md5 `23eef9b8…` = `AT-03-insert-mode-safety.png` — same image under two test names. Kept AT-03. `test_acceptance.py:396` re-captures AT-31 on the next run, so deleting the committed copy does not break the harness; it only removes false evidence. Note: `acceptance_results.json` still claims AT-31 PASS — that is the pre-existing reporting issue (audit Q7), not fixed here. |
| `firefox-neovim/tests/screenshots/actual_workspace2_screen.png` | Viewed 2026-12-10: a Hyprland desktop capture of the agent debug session (Gemini CLI terminal + `npx web-ext run`), no browser tabs or URLs visible, no personal browsing state. Unreferenced by `test_acceptance.py` and `acceptance_results.json`. Documents no test criterion. |
| `firefox-neovim/tests/screenshots/current_user_firefox.png` | Viewed 2026-12-10: same session, different scroll position (leader-namespace doc on the left, same terminal on the right). Same conclusion as above. |

## What else changed

- Root `README.md` rewritten as a router (two projects, install in 2 commands,
  links are relative). It deliberately does NOT repeat the "100% PASS" badge —
  that claim is pending decision Q7.
- `.gitignore`: `dist/*.zip` / `dist/*.tar.gz` (matched nothing — the zips live
  in `firefox-neovim/dist/` and `firefox-neovim/extension/dist/`) replaced with
  `**/dist/`, `**/*.zip`, `**/*.tar.gz`. No zips/tarballs remain in the tree
  after this PR, so nothing currently tracked is newly ignored.

## Deliberately NOT in this PR (needs rubait's answers, audit §6)

- Archive moves (`browser ricing.md`, `browser_readme.md`, `Built report.md`),
  renaming `firefox_ricing.md` → `docs/SPEC.md`, rewriting
  `PROJECT_OVERVIEW.md`, fixing the PASS badge / `acceptance_results.json`.
- The research dump (`firefox-audit/research/schemas/`, 757 KB) — Q1.
- `firefox-neovim/README.md`'s file tree still lists `dist/`,
  `neovim_bridge.json` and version 1.0.0 — stale after this PR; fix with the
  README rewrite, not mixed into a deletes PR.
- `firefox-neovim/docs/USER_GUIDE.md:319` still references
  `dist/firefox-neovim-dist.tar.gz` (~88 KB) — that tarball was never in the
  repo; the reference already dangled before this PR. Needs the Q6 decision
  (releases vs committed zip) before it can be fixed honestly.

## To open the PR (delivery / main agent — needs GitHub write access)

1. Confirm the GitHub App is installed on `snowfox-rubait/browser-ricing`
   (not confirmed in the audit).
2. Create a backup tag on main first (single-commit repo, no history to
   recover from).
3. Clone the repo, create a branch, copy the prepared tree over it, commit,
   push the branch, open the PR with this file as the description.
4. Network note: `git ls-remote` and SSH to the PC were both blocked from
   this background run (egress denied during preparation), so the clone/push
   step could not be done here — it needs the main agent.
