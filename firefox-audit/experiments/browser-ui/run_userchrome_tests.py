#!/usr/bin/env python3
import os
import sys
import time
import json
import subprocess
import shutil

BASE_DIR = "/home/test/Work/firefox-audit"
PROFILE_DIR = os.path.join(BASE_DIR, "test-profile")
CHROME_DIR = os.path.join(PROFILE_DIR, "chrome")
SCREENSHOT_DIR = os.path.join(BASE_DIR, "screenshots")
USERCHROME_DIR = os.path.join(BASE_DIR, "userChrome")
USERCONTENT_DIR = os.path.join(BASE_DIR, "userContent")

os.makedirs(CHROME_DIR, exist_ok=True)
os.makedirs(SCREENSHOT_DIR, exist_ok=True)
os.makedirs(USERCHROME_DIR, exist_ok=True)
os.makedirs(USERCONTENT_DIR, exist_ok=True)

# Define test cases for userChrome.css
TEST_CASES = [
    {
        "name": "test-01-hide-tabbar",
        "description": "Completely hide the horizontal tab bar (#TabsToolbar)",
        "css": """
/* Hide horizontal tab bar */
#TabsToolbar {
    visibility: collapse !important;
}
#titlebar {
    margin-bottom: 0 !important;
}
""",
        "url": "about:blank"
    },
    {
        "name": "test-02-hide-navbar",
        "description": "Completely hide the navigation/URL bar (#nav-bar)",
        "css": """
#nav-bar {
    visibility: collapse !important;
}
""",
        "url": "about:blank"
    },
    {
        "name": "test-03-hide-all-chrome",
        "description": "Ultra-minimalist / zero-chrome appearance (hide entire #navigator-toolbox)",
        "css": """
#navigator-toolbox {
    display: none !important;
}
""",
        "url": "about:blank"
    },
    {
        "name": "test-04-autohide-navbar",
        "description": "Auto-hiding navbar on hover / focus",
        "css": """
#TabsToolbar {
    visibility: collapse !important;
}
#nav-bar {
    margin-top: -38px !important;
    opacity: 0 !important;
    transition: margin-top 0.2s ease, opacity 0.2s ease !important;
    pointer-events: none !important;
}
#navigator-toolbox:hover #nav-bar,
#nav-bar:focus-within {
    margin-top: 0 !important;
    opacity: 1 !important;
    pointer-events: auto !important;
}
""",
        "url": "about:blank"
    },
    {
        "name": "test-05-floating-commandline-urlbar",
        "description": "Center floating Neovim-style command palette URL bar",
        "css": """
#TabsToolbar {
    visibility: collapse !important;
}
#nav-bar {
    background: #1e1e2e !important;
    border-bottom: 2px solid #89b4fa !important;
    padding: 6px !important;
}
#urlbar {
    max-width: 700px !important;
    margin: 0 auto !important;
    border: 1px solid #cba6f7 !important;
    border-radius: 8px !important;
    background-color: #11111b !important;
    color: #cdd6f4 !important;
    font-family: monospace !important;
}
#urlbar-input {
    color: #a6e3a1 !important;
    font-size: 14px !important;
}
""",
        "url": "about:blank"
    },
    {
        "name": "test-06-transparent-rice",
        "description": "Transparent background with Wayland blur compatibility",
        "css": """
:root, #main-window, #browser, #navigator-toolbox, #nav-bar {
    background-color: rgba(24, 24, 37, 0.75) !important;
}
#TabsToolbar {
    visibility: collapse !important;
}
#urlbar-background {
    background-color: rgba(17, 17, 27, 0.8) !important;
}
""",
        "url": "about:blank"
    }
]

def setup_profile():
    user_js = os.path.join(PROFILE_DIR, "user.js")
    with open(user_js, "w") as f:
        f.write("""
user_pref("toolkit.legacyUserProfileCustomizations.stylesheets", true);
user_pref("browser.tabs.warnOnClose", false);
user_pref("browser.sessionstore.resume_from_crash", false);
user_pref("browser.shell.checkDefaultBrowser", false);
user_pref("datareporting.policy.dataSubmissionEnabled", false);
user_pref("toolkit.telemetry.enabled", false);
user_pref("browser.startup.homepage", "about:blank");
user_pref("browser.startup.page", 0);
user_pref("browser.newtabpage.enabled", false);
""")

def run_test(test):
    print(f"=== Running: {test['name']} ===")
    css_repo_file = os.path.join(USERCHROME_DIR, f"{test['name']}.css")
    with open(css_repo_file, "w") as f:
        f.write(test["css"])

    profile_css = os.path.join(CHROME_DIR, "userChrome.css")
    with open(profile_css, "w") as f:
        f.write(test["css"])

    proc = subprocess.Popen(
        ["firefox", "--profile", PROFILE_DIR, test["url"]],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL
    )
    time.sleep(2.5)

    screenshot_file = os.path.join(SCREENSHOT_DIR, f"{test['name']}.png")
    try:
        out = subprocess.check_output(["hyprctl", "clients", "-j"], timeout=5)
        clients = json.loads(out)
        ff_client = None
        for c in clients:
            if "firefox" in c.get("class", "").lower() or "firefox" in c.get("initialClass", "").lower():
                ff_client = c
                break
        if ff_client:
            x, y = ff_client["at"]
            w, h = ff_client["size"]
            geo = f"{x},{y} {w}x{h}"
            subprocess.run(["grim", "-g", geo, screenshot_file], check=True)
            print(f"Captured: {screenshot_file} ({geo})")
        else:
            print("ERROR: Firefox client not found!")
    except Exception as e:
        print(f"Error capturing: {e}")

    proc.terminate()
    try:
        proc.wait(timeout=4)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait()
    time.sleep(1)

def main():
    setup_profile()
    for test in TEST_CASES:
        run_test(test)
    print("\nAll userChrome tests completed!")

if __name__ == "__main__":
    main()
