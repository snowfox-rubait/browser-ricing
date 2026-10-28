#!/usr/bin/env python3
import sys
import json
import struct
import subprocess
import os

def read_message():
    raw_length = sys.stdin.buffer.read(4)
    if len(raw_length) == 0:
        return None
    message_length = struct.unpack('@I', raw_length)[0]
    message = sys.stdin.buffer.read(message_length).decode('utf-8')
    return json.loads(message)

def send_message(message_content):
    encoded_content = json.dumps(message_content).encode('utf-8')
    sys.stdout.buffer.write(struct.pack('@I', len(encoded_content)))
    sys.stdout.buffer.write(encoded_content)
    sys.stdout.buffer.flush()

def handle_command(msg):
    cmd = msg.get("command", "")
    if cmd == "ping":
        return {"status": "pong", "version": "1.0.0"}
    elif cmd == "hyprland_workspaces":
        try:
            out = subprocess.check_output(["hyprctl", "workspaces", "-j"], timeout=3)
            return {"status": "ok", "workspaces": json.loads(out)}
        except Exception as e:
            return {"status": "error", "error": str(e)}
    elif cmd == "hyprctl_dispatch":
        args = msg.get("args", [])
        try:
            out = subprocess.check_output(["hyprctl", "dispatch"] + args, timeout=3)
            return {"status": "ok", "output": out.decode("utf-8")}
        except Exception as e:
            return {"status": "error", "error": str(e)}
    elif cmd == "system_info":
        return {
            "status": "ok",
            "os": os.uname().sysname,
            "release": os.uname().release,
            "desktop": os.environ.get("XDG_CURRENT_DESKTOP", "unknown")
        }
    return {"status": "unknown_command", "command": cmd}

def main():
    while True:
        try:
            msg = read_message()
            if msg is None:
                break
            response = handle_command(msg)
            send_message(response)
        except Exception as e:
            send_message({"status": "exception", "error": str(e)})
            break

if __name__ == "__main__":
    main()
