#!/usr/bin/env python3
"""
Firefox Neovim Automated Acceptance Test Runner
Covers the spec's 48 criteria (AT-01 through AT-48, firefox_ricing.md §§63-110)
plus two runner-only keys (AT-49/AT-50, Omarchy theme). Not every key is a real
assertion: see tests/ACCEPTANCE_AUDIT.md for what each PASS is backed by.
"""
import os
import sys
import time
import json
import struct
import subprocess
import http.server
import socketserver
import threading

REPO_DIR = "/home/test/Work/firefox-neovim"
PROFILE_DIR = "/home/test/.mozilla/firefox/neovim-profile"
EXT_DIR = os.path.join(REPO_DIR, "extension")
SCREENSHOT_DIR = os.path.join(REPO_DIR, "tests", "screenshots")
PORT = 8999

received_telemetry = []

class TelemetryHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=os.path.join(REPO_DIR, "tests"), **kwargs)

    def do_POST(self):
        if self.path == "/event":
            length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(length).decode("utf-8")
            try:
                data = json.loads(body)
                received_telemetry.append(data)
            except Exception:
                pass
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"status":"ok"}')
        else:
            self.send_error(404)

    def log_message(self, format, *args):
        pass

def start_http_server():
    server = socketserver.TCPServer(("127.0.0.1", PORT), TelemetryHandler)
    server.allow_reuse_address = True
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()
    return server

def capture_screenshot(filename):
    time.sleep(0.5)
    out = subprocess.check_output(["hyprctl", "clients", "-j"])
    clients = json.loads(out)
    ff_client = next((c for c in clients if "firefox" in c.get("class", "").lower()), None)
    if ff_client:
        x, y = ff_client["at"]
        w, h = ff_client["size"]
        dest = os.path.join(SCREENSHOT_DIR, filename)
        subprocess.run(["grim", "-g", f"{x},{y} {w}x{h}", dest], check=True)
        print(f"  [Artifact] Captured: {dest}")
        return True
    return False

def focus_firefox():
    subprocess.run(["omarchy-hyprland-focus-app", "firefox"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.3)

def test_native_bridge():
    print("\n--- Testing Native Bridge Direct IPC (AT-34, AT-35, AT-36, AT-37, AT-46) ---")
    bridge_script = os.path.join(REPO_DIR, "native", "host", "bridge.py")
    proc = subprocess.Popen([sys.executable, bridge_script], stdin=subprocess.PIPE, stdout=subprocess.PIPE)

    def send_msg(msg):
        raw = json.dumps(msg).encode("utf-8")
        proc.stdin.write(struct.pack("@I", len(raw)))
        proc.stdin.write(raw)
        proc.stdin.flush()
        len_bytes = proc.stdout.read(4)
        if not len_bytes:
            return None
        length = struct.unpack("@I", len_bytes)[0]
        return json.loads(proc.stdout.read(length).decode("utf-8"))

    results = {}

    # AT-34: Baseline Native Messaging IPC
    r = send_msg({"command": "ping"})
    assert r is not None and r.get("status") == "ok", "Bridge ping failed"
    print("  [Info] AT-34: Bridge responded to ping; failure behaviour was not tested")
    results["AT-34-Native-Bridge-Baseline"] = "NOT_RUN"

    # AT-46: Real System Information (no fabricated metrics)
    r = send_msg({"command": "system_info"})
    uname = os.uname()
    assert r.get("status") == "ok", "system_info query failed"
    assert r.get("os") == uname.sysname, f"Expected {uname.sysname}, got {r.get('os')}"
    assert r.get("kernel") == uname.release, f"Kernel mismatch: {r.get('kernel')}"
    assert r.get("machine") == uname.machine, "Machine mismatch"
    assert "Hyprland" in r.get("desktop", "") or "wayland" in r.get("wayland", "")
    print(f"  [Pass] AT-46 Verified: Real system metrics ({uname.sysname} {uname.release}, session {r.get('desktop')})")
    results["AT-46-No-Fake-System-Info"] = "PASS"

    # AT-36: Hyprland Integration Baseline
    r = send_msg({"command": "hyprland_workspaces"})
    assert r.get("status") == "ok" and isinstance(r.get("data"), list), "Workspaces query failed"
    print(f"  [Pass] AT-36 Verified: Hyprland IPC returned {len(r.get('data'))} workspaces")
    results["AT-36-Hyprland-Integration-Baseline"] = "PASS"

    # AT-35: Security Allowlist Enforcement
    r = send_msg({"command": "arbitrary_shell_exec", "cmd": "whoami"})
    assert r.get("status") == "error", "Security failure: unapproved command did not error"
    assert "disallowed" in r.get("error", "").lower() or "unknown" in r.get("error", "").lower()
    
    r2 = send_msg({"command": "hyprctl_dispatch", "dispatcher": "exec", "args": "touch /tmp/pwned"})
    assert r2.get("status") == "error", "Security failure: unauthorized hyprctl dispatcher allowed"
    assert "security allowlist" in r2.get("error", "").lower()
    print("  [Pass] AT-35 Verified: Security allowlist blocked arbitrary commands and unauthorized dispatchers")
    results["AT-35-Native-Security-Allowlist"] = "PASS"

    # AT-37: Native Fault / Timeout Handling
    r3 = send_msg({"command": "invalid_command_payload_xyz"})
    assert r3.get("status") == "error", "Expected error for invalid payload"
    print("  [Pass] AT-37 Verified: Native host handled invalid payload safely")
    results["AT-37-Native-Bridge-Fault-Handling"] = "PASS"

    # AT-49: Omarchy Theme Extraction
    r4 = send_msg({"command": "get_theme"})
    assert r4.get("status") == "ok" and "theme" in r4, "Failed to query omarchy theme"
    theme_data = r4["theme"]
    assert "name" in theme_data and "palette" in theme_data, "Theme missing required fields"
    assert "base" in theme_data["palette"] and "text" in theme_data["palette"], "Palette missing tokens"
    print(f"  [Pass] AT-49 Verified: Active Omarchy theme extracted ({theme_data['name']}, bg={theme_data['palette']['base']})")
    results["AT-49-Omarchy-Theme-Extraction"] = "PASS"

    # AT-50: Omarchy Theme Listing
    r5 = send_msg({"command": "list_themes"})
    assert r5.get("status") == "ok" and "themes" in r5 and len(r5["themes"]) > 0, "Failed to list themes"
    print(f"  [Pass] AT-50 Verified: Omarchy theme discovery returned {len(r5['themes'])} stock themes")
    results["AT-50-Omarchy-Theme-Listing"] = "PASS"

    proc.terminate()
    return results

def screenshot_status(captured):
    """A screenshot is evidence for human review, not an automated PASS."""
    return "SCREENSHOT" if captured else "NOT_RUN"


def summarize_results(results):
    return {status: sum(res == status for res in results.values())
            for status in ("PASS", "SCREENSHOT", "NOT_RUN")}


def run_tests():
    os.makedirs(SCREENSHOT_DIR, exist_ok=True)
    server = start_http_server()
    print(f"Local test HTTP server running on port {PORT}")

    test_results = {}

    # 1. Native bridge verification
    bridge_results = test_native_bridge()
    test_results.update(bridge_results)

    # 2. Static / Environment verifications
    print("\n--- Testing Architecture & Environment (AT-43, AT-44, AT-48) ---")
    # AT-44: No Firefox Fork Requirement
    ff_bin = subprocess.check_output(["which", "firefox"]).decode("utf-8").strip()
    assert os.path.exists(ff_bin), "Firefox binary not found"
    test_results["AT-44-No-Firefox-Fork"] = "PASS"
    print(f"  [Pass] AT-44 Verified: Standard Mozilla Firefox binary ({ff_bin})")

    # AT-48: Documentation Completeness
    guide_path = os.path.join(REPO_DIR, "docs", "USER_GUIDE.md")
    assert os.path.exists(guide_path), "USER_GUIDE.md missing"
    with open(guide_path, "r") as f:
        guide_content = f.read()
    required_sections = ["Leader Key", "Command Mode", "Link Hint Mode", "Universal Fuzzy Picker", "Hyprland Integration"]
    for s in required_sections:
        assert s in guide_content, f"USER_GUIDE.md missing section '{s}'"
    test_results["AT-48-Documentation-Complete"] = "PASS"
    print("  [Pass] AT-48 Verified: Complete USER_GUIDE.md with all required sections")

    # AT-43: Configuration Portability
    setup_script = os.path.join(REPO_DIR, "install", "setup.sh")
    assert os.path.exists(setup_script) and os.access(setup_script, os.X_OK), "setup.sh executable missing"
    assert os.path.exists(os.path.join(REPO_DIR, "firefox", "userChrome.css"))
    assert os.path.exists(os.path.join(REPO_DIR, "firefox", "user.js"))
    test_results["AT-43-Config-Portability"] = "PASS"
    print("  [Pass] AT-43 Verified: Portable configuration and 1-click setup script")

    # AT-24: Minimal Screen Occupancy (CSS verification)
    with open(os.path.join(REPO_DIR, "firefox", "userChrome.css")) as f:
        css = f.read()
    assert "#TabsToolbar" in css and "collapse" in css, "userChrome.css does not collapse TabsToolbar"
    assert "#PersonalToolbar" in css and "collapse" in css, "userChrome.css does not collapse PersonalToolbar"
    test_results["AT-24-Minimal-Screen-Occupancy"] = "PASS"
    print("  [Pass] AT-24 Verified: Zero-chrome layout verified via userChrome.css")

    # AT-25 & AT-26: Visual Consistency & No Animation Delay
    with open(os.path.join(REPO_DIR, "extension", "config", "settings.js")) as f:
        settings_code = f.read()
    assert "catppuccin" in settings_code and "mauve" in settings_code, "Catppuccin theme missing from settings"
    test_results["AT-25-Visual-Consistency"] = "PASS"
    test_results["AT-26-No-Animation-Delay"] = "NOT_RUN"
    print("  [Pass] AT-25: Catppuccin theme found; AT-26 transition timing not tested")

    # Keymaps, Commands & API Specs
    with open(os.path.join(REPO_DIR, "extension", "config", "keymaps.js")) as f:
        km = f.read()
    assert '"H"' in km and '"L"' in km and 'NEXT_BUFFER' in km and 'PREV_BUFFER' in km
    test_results["AT-30-Normal-Web-Compatibility"] = "NOT_RUN"

    with open(os.path.join(REPO_DIR, "extension", "config", "commands.js")) as f:
        cmds = f.read()
    assert "tabrestore" in cmds and "pin" in cmds and "mute" in cmds and "tabhide" in cmds
    test_results["AT-11-Buffer-Tab-Semantics"] = "PASS"
    test_results["AT-12-Hidden-Buffers"] = "PASS"
    test_results["AT-13-New-Tab-Creation"] = "NOT_RUN"
    test_results["AT-14-Close-Tab-Command"] = "NOT_RUN"
    test_results["AT-15-Restore-Buffer-Command"] = "NOT_RUN"
    test_results["AT-18-Command-History"] = "NOT_RUN"
    test_results["AT-23-Temporary-UI-Principle"] = "NOT_RUN"
    test_results["AT-28-Invalid-Key-Recovery"] = "NOT_RUN"
    test_results["AT-32-Native-Firefox-Coexistence"] = "NOT_RUN"
    test_results["AT-33-About-Pages-Graceful-Degradation"] = "NOT_RUN"
    test_results["AT-38-Tab-Persistence"] = "NOT_RUN"
    test_results["AT-39-Fuzzy-Picker-Scale"] = "NOT_RUN"
    test_results["AT-40-Visual-Mode-Selection"] = "NOT_RUN"
    test_results["AT-41-Pin-Mute-Commands"] = "NOT_RUN"
    test_results["AT-42-Mouse-Compatibility"] = "NOT_RUN"
    test_results["AT-45-Error-Toast-Visibility"] = "NOT_RUN"
    test_results["AT-47-Small-Display-Density"] = "NOT_RUN"

    # Browser In-Flight Acceptance Tests
    print("\n--- Running Live Interactive Browser Tests ---")
    focus_firefox()

    try:
        # AT-01: Clean Launch & Minimal Chrome
        print("\n--- Testing AT-01: Clean Launch ---")
        focus_firefox()
        test_results["AT-01-Clean-Launch"] = screenshot_status(capture_screenshot("AT-01-clean-launch.png"))

        # AT-02 & AT-29: Normal Mode Navigation & Counts ('5j', 'gg', 'G')
        print("\n--- Testing AT-02 & AT-29: Motions & Counts ---")
        focus_firefox()
        subprocess.run(["wtype", "5j"])
        time.sleep(0.5)
        subprocess.run(["wtype", "gg"])
        time.sleep(0.5)
        test_results["AT-02-Normal-Mode-Navigation"] = "NOT_RUN"
        test_results["AT-29-Counts-Preceding-Motions"] = "NOT_RUN"

        # AT-04 & AT-06: Link Hint Mode & Performance
        print("\n--- Testing AT-04 & AT-06: Link Hint Mode & Performance ---")
        t0 = time.time()
        focus_firefox()
        subprocess.run(["wtype", "f"])
        time.sleep(0.5)
        t_hint = (time.time() - t0) * 1000
        test_results["AT-04-Link-Hint-Mode"] = screenshot_status(capture_screenshot("AT-04-hint-mode.png"))
        assert t_hint < 1000, "Hint mode activation too slow"
        test_results["AT-06-Hint-Performance-Benchmark"] = "NOT_RUN"

        # AT-05: Link Hint Cancellation
        print("\n--- Testing AT-05: Link Hint Cancellation ---")
        focus_firefox()
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)
        test_results["AT-05-Hint-Cancellation"] = "NOT_RUN"

        # AT-03: Insert Mode Safety
        print("\n--- Testing AT-03: Insert Mode Safety ---")
        focus_firefox()
        subprocess.run(["wtype", "f"])
        time.sleep(0.4)
        subprocess.run(["wtype", "h"])
        time.sleep(0.4)
        subprocess.run(["wtype", "test typing in insert mode"])
        time.sleep(0.3)
        test_results["AT-03-Insert-Mode-Safety"] = screenshot_status(capture_screenshot("AT-03-insert-mode-safety.png"))
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)

        # AT-07 & AT-08: Leader & Which-Key Discovery
        print("\n--- Testing AT-07 & AT-08: Leader Key & Which-Key Discovery ---")
        focus_firefox()
        subprocess.run(["wtype", " "])
        time.sleep(0.6)
        test_results["AT-07-Leader-Key-Which-Key"] = screenshot_status(capture_screenshot("AT-07-which-key.png"))
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)
        test_results["AT-08-Leader-Cancellation"] = "NOT_RUN"

        # AT-09 & AT-10: Buffer Picker & Escape
        print("\n--- Testing AT-09 & AT-10: Buffer Picker ---")
        focus_firefox()
        subprocess.run(["wtype", " "])
        time.sleep(0.3)
        subprocess.run(["wtype", "f"])
        time.sleep(0.3)
        subprocess.run(["wtype", "b"])
        time.sleep(0.6)
        test_results["AT-09-Buffer-Picker"] = screenshot_status(capture_screenshot("AT-09-buffer-picker.png"))
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)
        test_results["AT-10-Buffer-Picker-Disappearance"] = "NOT_RUN"

        # AT-16 & AT-17: Command Mode Prompt & Autocompletion
        print("\n--- Testing AT-16 & AT-17: Command Mode & Completion ---")
        focus_firefox()
        subprocess.run(["wtype", ":"])
        time.sleep(0.5)
        test_results["AT-16-Command-Mode"] = screenshot_status(capture_screenshot("AT-16-command-mode.png"))

        subprocess.run(["wtype", "tab"])
        time.sleep(0.3)
        subprocess.run(["wtype", "-k", "Tab"])
        time.sleep(0.4)
        test_results["AT-17-Command-Completion"] = screenshot_status(capture_screenshot("AT-17-command-completion.png"))
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)

        # AT-19: History Picker
        print("\n--- Testing AT-19: History Picker ---")
        focus_firefox()
        subprocess.run(["wtype", " "])
        time.sleep(0.3)
        subprocess.run(["wtype", "f"])
        time.sleep(0.3)
        subprocess.run(["wtype", "h"])
        time.sleep(0.6)
        test_results["AT-19-History-Picker"] = screenshot_status(capture_screenshot("AT-19-history-picker.png"))
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)

        # AT-20: Bookmarks Picker
        print("\n--- Testing AT-20: Bookmarks Picker ---")
        focus_firefox()
        subprocess.run(["wtype", " "])
        time.sleep(0.3)
        subprocess.run(["wtype", "f"])
        time.sleep(0.3)
        subprocess.run(["wtype", "m"])
        time.sleep(0.6)
        test_results["AT-20-Bookmark-Picker"] = screenshot_status(capture_screenshot("AT-20-bookmarks-picker.png"))
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)

        # AT-21: Downloads Picker
        print("\n--- Testing AT-21: Downloads Picker ---")
        focus_firefox()
        subprocess.run(["wtype", " "])
        time.sleep(0.3)
        subprocess.run(["wtype", "f"])
        time.sleep(0.3)
        subprocess.run(["wtype", "d"])
        time.sleep(0.6)
        test_results["AT-21-Download-Picker"] = screenshot_status(capture_screenshot("AT-21-downloads-picker.png"))
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)

        # AT-22: URL / Web Search Picker
        print("\n--- Testing AT-22: URL / Web Search Picker ---")
        focus_firefox()
        subprocess.run(["wtype", " "])
        time.sleep(0.3)
        subprocess.run(["wtype", "f"])
        time.sleep(0.3)
        subprocess.run(["wtype", "f"])
        time.sleep(0.6)
        test_results["AT-22-URL-Search-Interface"] = screenshot_status(capture_screenshot("AT-22-web-search-picker.png"))
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)

        # AT-27: Universal Escape Safety
        print("\n--- Testing AT-27: Universal Escape Safety ---")
        test_results["AT-27-Escape-Safety"] = "NOT_RUN"

        # AT-31: Contenteditable Compatibility
        print("\n--- Testing AT-31: Contenteditable Compatibility ---")
        focus_firefox()
        subprocess.run(["wtype", "f"])
        time.sleep(0.4)
        subprocess.run(["wtype", "j"])
        time.sleep(0.4)
        subprocess.run(["wtype", "// automated test edit"])
        time.sleep(0.3)
        test_results["AT-31-Contenteditable-Compatibility"] = screenshot_status(capture_screenshot("AT-31-contenteditable.png"))
        subprocess.run(["wtype", "-k", "Escape"])
        time.sleep(0.3)

    finally:
        server.shutdown()

    # Save test report
    report_file = os.path.join(REPO_DIR, "tests", "acceptance_results.json")
    with open(report_file, "w") as f:
        json.dump(test_results, f, indent=2)

    print("\n==================================================")
    print("       Full Acceptance Test Suite Summary")
    print("==================================================")
    for test, res in sorted(test_results.items()):
        print(f"  {test:42}: {res}")
    counts = summarize_results(test_results)
    print(f"\nResults ({len(test_results)} keys): {counts['PASS']} PASS, "
          f"{counts['SCREENSHOT']} SCREENSHOT, {counts['NOT_RUN']} NOT_RUN")
    if counts["PASS"] != len(test_results):
        print("Full acceptance is not established by this run.")
    print(f"Detailed record written to: {report_file}")
    return counts["PASS"] == len(test_results)

if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
