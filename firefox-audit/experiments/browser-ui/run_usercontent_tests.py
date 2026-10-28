#!/usr/bin/env python3
import os
import sys
import time
import json
import subprocess

BASE_DIR = "/home/test/Work/firefox-audit"
PROFILE_DIR = os.path.join(BASE_DIR, "test-profile")
CHROME_DIR = os.path.join(PROFILE_DIR, "chrome")
SCREENSHOT_DIR = os.path.join(BASE_DIR, "screenshots")
USERCONTENT_DIR = os.path.join(BASE_DIR, "userContent")

# Test userContent.css on internal pages
test_css = """
/* Test userContent on about:blank */
@-moz-document url("about:blank") {
    html, body {
        background-color: #1e1e2e !important;
        color: #cdd6f4 !important;
    }
}

/* Test userContent on about:preferences */
@-moz-document url-prefix("about:preferences") {
    :root, body, #categories {
        background-color: #11111b !important;
        color: #89b4fa !important;
    }
}

/* Test userContent on about:addons */
@-moz-document url-prefix("about:addons") {
    :root, body {
        background-color: #181825 !important;
    }
}
"""

with open(os.path.join(USERCONTENT_DIR, "test-usercontent.css"), "w") as f:
    f.write(test_css)

with open(os.path.join(CHROME_DIR, "userContent.css"), "w") as f:
    f.write(test_css)

# Test loading about:blank and taking screenshot
proc = subprocess.Popen(
    ["firefox", "--profile", PROFILE_DIR, "about:blank"],
    stdout=subprocess.DEVNULL,
    stderr=subprocess.DEVNULL
)
time.sleep(2.5)

out = subprocess.check_output(["hyprctl", "clients", "-j"])
clients = json.loads(out)
ff_client = next((c for c in clients if "firefox" in c.get("class", "").lower()), None)

if ff_client:
    x, y = ff_client["at"]
    w, h = ff_client["size"]
    geo = f"{x},{y} {w}x{h}"
    screenshot_file = os.path.join(SCREENSHOT_DIR, "test-usercontent-aboutblank.png")
    subprocess.run(["grim", "-g", geo, screenshot_file])
    print(f"Captured: {screenshot_file}")

proc.terminate()
try:
    proc.wait(timeout=3)
except subprocess.TimeoutExpired:
    proc.kill()
    proc.wait()

print("userContent test completed!")
