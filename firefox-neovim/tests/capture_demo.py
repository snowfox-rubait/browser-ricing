#!/usr/bin/env python3
"""Capture Firefox Neovim demo screenshots with a throwaway dummy profile.

Stdlib only. Drives headless Firefox over the Marionette protocol directly
(no geckodriver / selenium), installs the extension from the repo checkout
into a fresh temporary profile, seeds public dummy tabs, sends real key
actions (Space / f / b / : / Escape), and screenshots each overlay.

Never touches the live neovim-profile, so no personal tabs/history can leak
into the shots (browser-ricing issue #9 acceptance).

Usage:
    python3 -u firefox-neovim/tests/capture_demo.py
        [--repo PATH] [--out DIR] [--port 2829] [--keep-profile]

Requires Firefox on PATH. Shots land in docs/assets/ by default and are
committed for the README; personal captures stay gitignored elsewhere.
"""
import argparse
import base64
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import zipfile
from pathlib import Path

ESC = "\ue00c"  # WebDriver key code for Escape

PREFS = {
    "marionette.port": None,  # filled from --port
    "xpinstall.signatures.required": False,
    "extensions.autoDisableScopes": 0,
    "extensions.enabledScopes": 15,
    "browser.shell.checkDefaultBrowser": False,
    "browser.startup.homepage_override.mstone": "ignore",
    "browser.aboutConfig.showWarning": False,
    "datareporting.policy.dataSubmissionEnabled": False,
    "toolkit.telemetry.enabled": False,
    "browser.newtabpage.activity-stream.feeds.telemetry": False,
    "browser.newtabpage.activity-stream.telemetry": False,
}

SEED_TABS = [
    "https://neovim.io/",
    "https://archlinux.org/",
    "https://wiki.archlinux.org/title/Hyprland",
    "https://example.com/",
]


class Marionette:
    def __init__(self, port, timeout=30):
        self.sock = socket.create_connection(("127.0.0.1", port), timeout=timeout)
        self.sock.settimeout(90)  # Navigate waits for full page load
        self.buf = b""
        self.msgid = 0
        greeting = self._recv()
        print(f"marionette greeting: {greeting}")

    def _recv(self):
        while b":" not in self.buf:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise ConnectionError("marionette socket closed")
            self.buf += chunk
        length, _, rest = self.buf.partition(b":")
        length = int(length)
        while len(rest) < length:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise ConnectionError("marionette socket closed mid-message")
            rest += chunk
        payload, self.buf = rest[:length], rest[length:]
        return json.loads(payload)

    def cmd(self, name, params=None):
        self.msgid += 1
        data = json.dumps([0, self.msgid, name, params or {}]).encode()
        self.sock.sendall(f"{len(data)}:".encode() + data)
        resp = self._recv()
        while resp[1] != self.msgid:  # late/unsolicited packet: skip, stay in sync
            print(f"  warning: discarding packet msgid={resp[1]} waiting for {self.msgid}")
            resp = self._recv()
        # [1, msgid, error, result]
        if resp[2]:
            raise RuntimeError(f"{name} failed: {resp[2]}")
        return resp[3]

    # -- convenience wrappers -------------------------------------------------
    def navigate(self, url):
        for attempt in (1, 2):
            try:
                self.cmd("WebDriver:Navigate", {"url": url})
                break
            except (RuntimeError, TimeoutError) as e:
                # The extension auto-redirects about:blank/newtab tabs to its
                # newtab.html (background/tabs.js onUpdated), which can race
                # and hijack a navigation starting from a blank tab, landing
                # in privileged scope. Let the redirect settle, retry once.
                print(f"  navigate warning for {url} (attempt {attempt}): {e}")
                time.sleep(2)
        else:
            print(f"  warning: navigate to {url} failed twice, continuing")
        try:
            self.wait_js("return document.readyState !== 'loading'",
                         timeout=20, what=f"DOM ready for {url}")
        except TimeoutError:
            print(f"  warning: {url} still loading, continuing anyway")
        time.sleep(0.8)  # content scripts + fonts settle

    def js(self, script):
        result = self.cmd("WebDriver:ExecuteScript", {"script": script, "args": []})
        return result.get("value")

    def wait_js(self, script, timeout=10, what="condition"):
        deadline = time.time() + timeout
        while time.time() < deadline:
            try:
                if self.js(script):
                    return True
            except RuntimeError:
                pass
            time.sleep(0.2)
        raise TimeoutError(f"timed out waiting for {what}: {script}")

    def keys(self, *values):
        actions = []
        for v in values:
            actions.append({"type": "keyDown", "value": v})
            actions.append({"type": "keyUp", "value": v})
            actions.append({"type": "pause", "duration": 250})
        self.cmd("WebDriver:PerformActions", {
            "actions": [{"type": "key", "id": "kbd", "actions": actions}]
        })
        time.sleep(0.5)

    def current(self):
        try:
            url = self.cmd("WebDriver:GetCurrentURL").get("value")
        except Exception:
            url = "?"
        try:
            title = self.cmd("WebDriver:GetTitle").get("value")
        except Exception:
            title = "?"
        return url, title

    def new_tab(self, label=""):
        # NewWindow does NOT switch the browsing context to the new tab;
        # without an explicit switch, Navigate/keys keep hitting the old tab.
        res = self.cmd("WebDriver:NewWindow", {"type": "tab", "focus": True})
        handle = res.get("handle") or res["value"]["handle"]
        self.switch(handle, label or "new tab")
        return handle

    def switch(self, handle, label=""):
        self.cmd("WebDriver:SwitchToWindow", {"handle": handle, "focus": True})
        time.sleep(0.5)
        url, title = self.current()
        print(f"  switched {label}: {title!r} {url}")
        return url

    def fit_viewport(self, width=1920, height=1080):
        # SetWindowRect sizes the whole window; headless chrome eats ~86px.
        # Measure inner size and correct once so shots are exactly WxH.
        self.cmd("WebDriver:SetWindowRect", {"width": width, "height": height})
        time.sleep(0.3)
        try:
            inner = self.js("return [window.innerWidth, window.innerHeight]")
        except Exception:
            inner = None
        if inner and (inner[0] != width or inner[1] != height):
            self.cmd("WebDriver:SetWindowRect", {
                "width": width + (width - inner[0]),
                "height": height + (height - inner[1])})
            time.sleep(0.3)
            inner = self.js("return [window.innerWidth, window.innerHeight]")
        print(f"viewport: {inner}")

    def screenshot(self, path):
        try:
            result = self.cmd("WebDriver:TakeScreenshot", {"full": False})
            data = base64.b64decode(result["value"])
        except RuntimeError as e:
            if "privileged scope" not in str(e):
                raise
            # Extension pages (newtab.html) are privileged: WebDriver refuses
            # to screenshot them. With -remote-allow-system-access we can
            # draw the content window to a canvas from chrome context.
            self.cmd("Marionette:SetContext", {"value": "chrome"})
            try:
                result = self.cmd("WebDriver:ExecuteScript", {"script": """
                    const win = Services.wm.getMostRecentWindow("navigator:browser");
                    const cw = win.gBrowser.selectedBrowser.contentWindow;
                    const canvas = win.document.createElementNS(
                        "http://www.w3.org/1999/xhtml", "canvas");
                    canvas.width = cw.innerWidth;
                    canvas.height = cw.innerHeight;
                    const ctx = canvas.getContext("2d");
                    ctx.drawWindow(cw, 0, 0, cw.innerWidth, cw.innerHeight, "#11111b");
                    return canvas.toDataURL("image/png").split(",")[1];
                """, "args": []})
                data = base64.b64decode(result["value"])
            finally:
                self.cmd("Marionette:SetContext", {"value": "content"})
        Path(path).write_bytes(data)
        print(f"  shot {path} ({len(data) // 1024} KiB)")
        return len(data)


def build_profile(repo: Path, profile: Path, port: int):
    ext_dir = repo / "firefox-neovim" / "extension"
    manifest = json.loads((ext_dir / "manifest.json").read_text())
    ext_id = manifest["browser_specific_settings"]["gecko"]["id"]
    # Release Firefox ignores xpinstall.signatures.required, so dropping the
    # xpi into profile/extensions/ gets it deleted as unsigned. Install it
    # as a temporary add-on over Marionette instead (same route web-ext uses).
    xpi = profile / f"{ext_id}.xpi"
    with zipfile.ZipFile(xpi, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(ext_dir.rglob("*")):
            if not f.is_file():
                continue
            rel = f.relative_to(ext_dir)
            z.write(f, rel)
    prefs = dict(PREFS, **{"marionette.port": port})
    lines = [f"user_pref({json.dumps(k)}, {json.dumps(v)});" for k, v in prefs.items()]
    (profile / "user.js").write_text("\n".join(lines) + "\n")
    print(f"dummy profile {profile} (extension {ext_id} v{manifest['version']} from {ext_dir})")
    return xpi


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=None,
                    help="repo checkout (default: two levels above this script)")
    ap.add_argument("--out", default=None,
                    help="output dir (default: <repo>/docs/assets)")
    ap.add_argument("--port", type=int, default=2829)
    ap.add_argument("--keep-profile", action="store_true")
    args = ap.parse_args()

    repo = (Path(args.repo).expanduser() if args.repo
            else Path(__file__).resolve().parents[2])
    out = Path(args.out).expanduser() if args.out else repo / "docs" / "assets"
    out.mkdir(parents=True, exist_ok=True)
    profile = Path(tempfile.mkdtemp(prefix="ffnvim-demo-profile-"))
    xpi = build_profile(repo, profile, args.port)

    env = dict(os.environ, MOZ_HEADLESS_WIDTH="1920", MOZ_HEADLESS_HEIGHT="1080",
               MOZ_REMOTE_ALLOW_SYSTEM_ACCESS="1")
    proc = subprocess.Popen(
        ["firefox", "--headless", "--marionette", "--no-remote",
         "-remote-allow-system-access",
         "--profile", str(profile), "about:blank"],
        env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    shots = []
    try:
        deadline = time.time() + 30
        while True:
            try:
                m = Marionette(args.port, timeout=5)
                break
            except (ConnectionRefusedError, socket.timeout, ConnectionError):
                if time.time() > deadline or proc.poll() is not None:
                    raise RuntimeError("headless firefox/marionette did not come up")
                time.sleep(0.5)

        m.cmd("WebDriver:NewSession", {"capabilities": {"alwaysMatch": {
            "acceptInsecureCerts": True}}})
        m.cmd("WebDriver:SetTimeouts", {"pageLoad": 25000, "script": 30000})
        installed = m.cmd("Addon:Install", {"path": str(xpi), "temporary": True})
        print(f"temporary add-on installed: {installed}")
        time.sleep(2)  # startup scan redirects the initial about:blank tab

        # Seed dummy tabs (public pages only).
        handles = []
        for i, url in enumerate(SEED_TABS):
            if i:
                handles.append(m.new_tab(f"seed tab {i + 1}"))
                time.sleep(1.5)  # extension redirects blank tab to newtab.html
            else:
                res = m.cmd("WebDriver:GetWindowHandle")
                handles.append(res.get("value") or res["handle"])
            print(f"seed tab {i + 1}: {url}")
            m.navigate(url)
            try:
                print(f"  title: {m.js('return document.title')!r}")
            except RuntimeError as e:
                print(f"  title unavailable: {e}")

        m.switch(handles[0], "seed tab 1 for viewport fit")
        m.fit_viewport(1920, 1080)

        # 1. Newtab. WebDriver refuses to navigate to about:newtab or
        # moz-extension:// URLs, so open a fresh tab and let the extension's
        # own redirect land on newtab.html, then screenshot that tab.
        print("shot 1: newtab (fresh tab, extension redirect)")
        newtab_handle = m.new_tab("newtab shot tab")
        time.sleep(2.5)  # blank -> load-complete -> redirect to newtab.html
        url, title = m.current()
        print(f"  newtab tab: {title!r} {url}")
        shots.append(("newtab.png", m.screenshot(out / "newtab.png")))
        m.cmd("WebDriver:CloseWindow")
        time.sleep(0.5)

        # Content-script overlays on the neovim.io seed tab.
        m.switch(handles[0], "neovim seed tab")
        m.js("window.focus(); if (document.body) document.body.focus(); return true")
        m.wait_js("return !!document.getElementById('neovim-mode-badge')",
                  what="mode badge (content scripts loaded)")

        # 2. Which-key leader menu: Space.
        print("shot 2: which-key (Space)")
        m.keys(" ")
        m.wait_js("return !!document.getElementById('neovim-whichkey-host')",
                  what="which-key overlay")
        shots.append(("which-key.png", m.screenshot(out / "which-key.png")))

        # 3. Buffer picker: Space f b (continue from the open which-key).
        print("shot 3: buffer picker (f b)")
        m.keys("f", "b")
        m.wait_js("return !!document.getElementById('neovim-picker-host')",
                  what="buffer picker")
        time.sleep(0.8)  # picker populates from background tab list
        shots.append(("buffer-picker.png", m.screenshot(out / "buffer-picker.png")))

        # 4. Link hints: Escape, then f, on the link-rich wiki tab.
        print("shot 4: link hints (f) on wiki tab")
        m.keys(ESC)
        m.switch(handles[2], "wiki seed tab")
        m.js("window.focus(); if (document.body) document.body.focus(); return true")
        m.wait_js("return !!document.getElementById('neovim-mode-badge')",
                  what="mode badge on wiki tab")
        m.keys("f")
        m.wait_js("return !!document.getElementById('neovim-hints-overlay')",
                  what="hints overlay")
        shots.append(("link-hints.png", m.screenshot(out / "link-hints.png")))

        # 5. Command prompt: Escape, then : and type a command name.
        print("shot 5: command prompt (:tabnew)")
        m.keys(ESC)
        m.keys(":")
        m.wait_js("return !!document.getElementById('neovim-cmdprompt-host')",
                  what="command prompt")
        m.keys(*"tabnew")
        time.sleep(0.5)
        shots.append(("command-prompt.png", m.screenshot(out / "command-prompt.png")))
        m.keys(ESC)

        m.cmd("WebDriver:DeleteSession")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
        if args.keep_profile:
            print(f"kept dummy profile at {profile}")
        else:
            shutil.rmtree(profile, ignore_errors=True)

    print("\ndone:")
    for name, size in shots:
        print(f"  {out / name}  {size // 1024} KiB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
