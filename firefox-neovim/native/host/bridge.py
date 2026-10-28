#!/usr/bin/env python3
"""
Firefox Neovim Environment: Native Linux & Hyprland Bridge Daemon
Provides secure, allowlisted host integration for Hyprland IPC, system notifications,
and external editor integration.
"""
import sys
import json
import struct
import subprocess
import os
import tempfile
try:
    import tomllib
except ImportError:
    try:
        import tomli as tomllib
    except ImportError:
        tomllib = None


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

ALLOWED_DISPATCHES = {
    "workspace", "movetoworkspace", "focuswindow", "togglefloating",
    "fullscreen", "togglespecialworkspace", "movetoworkspacesilent"
}

def get_omarchy_theme():
    home = os.path.expanduser("~")
    name_file = os.path.join(home, ".local/state/omarchy/current/theme.name")
    colors_file = os.path.join(home, ".local/state/omarchy/current/theme/colors.toml")

    theme_name = "default"
    if os.path.exists(name_file):
        try:
            with open(name_file, "r", encoding="utf-8") as f:
                theme_name = f.read().strip()
        except Exception:
            pass

    colors = {}
    mtime = 0
    if os.path.exists(colors_file):
        try:
            mtime = os.path.getmtime(colors_file)
            if tomllib:
                with open(colors_file, "rb") as f:
                    colors = tomllib.load(f)
        except Exception:
            pass

    bg = colors.get("background", "#1e1e2e")
    dark_bg = colors.get("dark_background", colors.get("background", "#181825"))
    darker_bg = colors.get("darker_background", colors.get("background", "#11111b"))
    lighter_bg = colors.get("lighter_background", "#3c3836")
    fg = colors.get("foreground", "#cdd6f4")
    dark_fg = colors.get("dark_foreground", "#7c6f64")
    light_fg = colors.get("light_foreground", "#bdae93")
    bright_fg = colors.get("bright_foreground", fg)
    accent = colors.get("accent", "#cba6f7")
    selection = colors.get("selection", "#45475a")
    muted = colors.get("muted", "#665c54")

    red = colors.get("red", "#ea6962")
    yellow = colors.get("yellow", "#d8a657")
    orange = colors.get("orange", "#e1875c")
    green = colors.get("green", "#a9b665")
    cyan = colors.get("cyan", "#89b482")
    blue = colors.get("blue", "#7daea3")
    magenta = colors.get("magenta", "#d3869b")

    palette = {
        "rosewater": colors.get("rosewater", light_fg),
        "flamingo": colors.get("flamingo", orange),
        "pink": colors.get("pink", magenta),
        "mauve": colors.get("mauve", magenta if magenta else accent),
        "red": red,
        "maroon": colors.get("maroon", red),
        "peach": orange,
        "yellow": yellow,
        "green": green,
        "teal": cyan,
        "sky": cyan,
        "sapphire": blue,
        "blue": blue,
        "lavender": accent,
        "text": fg,
        "subtext1": bright_fg,
        "subtext0": light_fg,
        "overlay2": muted,
        "overlay1": dark_fg,
        "overlay0": dark_fg,
        "surface2": muted,
        "surface1": selection,
        "surface0": lighter_bg,
        "base": bg,
        "mantle": dark_bg,
        "crust": darker_bg,
        "accent": accent
    }

    return {
        "status": "ok",
        "theme": {
            "name": theme_name,
            "mode": colors.get("mode", "dark"),
            "mtime": mtime,
            "palette": palette,
            "raw": colors
        }
    }

def list_omarchy_themes():
    try:
        out = subprocess.check_output(["omarchy", "theme", "list"], timeout=5).decode("utf-8")
        themes = [t.strip() for t in out.splitlines() if t.strip()]
        return {"status": "ok", "themes": themes}
    except Exception as e:
        return {"status": "error", "error": str(e)}

def set_omarchy_theme(theme_name):
    try:
        theme_name = (theme_name or "").strip()
        if not theme_name or any(c in theme_name for c in ";|&$`\"'\n\r"):
            return {"status": "error", "error": "Invalid theme name"}
        out = subprocess.check_output(["omarchy", "theme", "set", theme_name], timeout=15).decode("utf-8")
        return {"status": "ok", "output": out.strip(), "theme": theme_name}
    except Exception as e:
        return {"status": "error", "error": str(e)}


def handle_command(msg):
    cmd = msg.get("command", "")
    
    if cmd == "ping":
        return {"status": "ok", "version": "1.0.0", "service": "firefox-neovim-bridge"}
    
    elif cmd == "hyprland_workspaces":
        try:
            out = subprocess.check_output(["hyprctl", "workspaces", "-j"], timeout=3)
            return {"status": "ok", "data": json.loads(out)}
        except Exception as e:
            return {"status": "error", "error": str(e)}

    elif cmd == "hyprland_activewindow":
        try:
            out = subprocess.check_output(["hyprctl", "activewindow", "-j"], timeout=3)
            return {"status": "ok", "data": json.loads(out)}
        except Exception as e:
            return {"status": "error", "error": str(e)}

    elif cmd == "hyprctl_dispatch":
        dispatcher = msg.get("dispatcher", "")
        args = msg.get("args", "")
        if dispatcher not in ALLOWED_DISPATCHES:
            return {"status": "error", "error": f"Dispatcher '{dispatcher}' not in security allowlist"}
        try:
            cmd_line = ["hyprctl", "dispatch", dispatcher]
            if args:
                cmd_line.append(args)
            out = subprocess.check_output(cmd_line, timeout=3)
            return {"status": "ok", "output": out.decode("utf-8").strip()}
        except Exception as e:
            return {"status": "error", "error": str(e)}

    elif cmd == "system_info":
        try:
            uname = os.uname()
            desktop = os.environ.get("XDG_CURRENT_DESKTOP", "unknown")
            wayland = os.environ.get("WAYLAND_DISPLAY", "none")
            return {
                "status": "ok",
                "os": uname.sysname,
                "kernel": uname.release,
                "machine": uname.machine,
                "desktop": desktop,
                "wayland": wayland
            }
        except Exception as e:
            return {"status": "error", "error": str(e)}

    elif cmd == "notify":
        title = msg.get("title", "Firefox Neovim")
        body = msg.get("body", "")
        try:
            subprocess.run(["notify-send", "-a", "Firefox Neovim", title, body], check=True)
            return {"status": "ok"}
        except Exception as e:
            return {"status": "error", "error": str(e)}

    elif cmd == "get_theme":
        return get_omarchy_theme()

    elif cmd == "list_themes":
        return list_omarchy_themes()

    elif cmd == "set_theme":
        theme_name = msg.get("theme", "")
        return set_omarchy_theme(theme_name)

    return {"status": "error", "error": f"Unknown or disallowed command: {cmd}"}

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
