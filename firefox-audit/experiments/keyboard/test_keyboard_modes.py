#!/usr/bin/env python3
import os
import sys
import time
import json
import subprocess
import http.server
import socketserver
import threading

BASE_DIR = "/home/test/Work/firefox-audit"
PROFILE_DIR = os.path.join(BASE_DIR, "test-profile")
EXT_DIR = os.path.join(BASE_DIR, "extension", "prototype")
SCREENSHOT_DIR = os.path.join(BASE_DIR, "screenshots")
PORT = 8888

os.makedirs(SCREENSHOT_DIR, exist_ok=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=os.path.join(BASE_DIR, "experiments", "keyboard"), **kwargs)

def start_server():
    server = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server

def capture_window(name):
    time.sleep(1.0)
    out = subprocess.check_output(["hyprctl", "clients", "-j"])
    clients = json.loads(out)
    ff_client = next((c for c in clients if "firefox" in c.get("class", "").lower()), None)
    if ff_client:
        x, y = ff_client["at"]
        w, h = ff_client["size"]
        geo = f"{x},{y} {w}x{h}"
        dest = os.path.join(SCREENSHOT_DIR, f"{name}.png")
        subprocess.run(["grim", "-g", geo, dest], check=True)
        print(f"Captured: {dest}")
        return True
    print(f"Failed to find Firefox client for {name}")
    return False

def focus_firefox():
    subprocess.run(["hyprctl", "dispatch", "focuswindow", "class:firefox"])
    time.sleep(0.5)

def main():
    server = start_server()
    print(f"HTTP server running on port {PORT}")

    url = f"http://127.0.0.1:{PORT}/test_page.html"
    cmd = [
        "npx", "web-ext", "run",
        "--source-dir", EXT_DIR,
        "--firefox-profile", PROFILE_DIR,
        "--keep-profile-changes",
        "--start-url", url
    ]

    print("Starting web-ext run...")
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)

    # Wait for Firefox to start and load the page
    time.sleep(6)
    focus_firefox()

    # Step 1: Capture baseline with extension loaded (Normal Mode)
    print("Step 1: Normal mode baseline capture")
    capture_window("test-extension-normal-mode")

    # Step 2: Press 'f' for Link Hints
    print("Step 2: Activating Link Hints ('f')")
    focus_firefox()
    subprocess.run(["wtype", "f"])
    time.sleep(1.0)
    capture_window("test-extension-hints-active")

    # Step 3: Clear hints with Escape
    print("Step 3: Escape from Hints")
    focus_firefox()
    subprocess.run(["wtype", "-k", "Escape"])
    time.sleep(0.5)

    # Step 4: Open Command Bar (':')
    print("Step 4: Opening Command Bar (':')")
    focus_firefox()
    subprocess.run(["wtype", ":"])
    time.sleep(1.0)
    capture_window("test-extension-cmdbar-active")

    # Step 5: Clean up
    print("Step 5: Closing")
    focus_firefox()
    subprocess.run(["wtype", "-k", "Escape"])
    time.sleep(0.5)

    proc.terminate()
    try:
        proc.wait(timeout=4)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait()

    server.shutdown()
    print("Test finished successfully!")

if __name__ == "__main__":
    main()
