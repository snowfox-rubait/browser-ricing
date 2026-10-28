#!/usr/bin/env bash
# ==============================================================================
# Firefox Neovim Environment: Automated Installer
# Installs Native Messaging Host, userChrome.css, user.js, launcher, and profile.
# ==============================================================================

set -e

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
INSTALL_DIR="$HOME/.local/share/firefox-neovim"
MOZILLA_DIR="$HOME/.mozilla"
NATIVE_HOSTS_DIR="$MOZILLA_DIR/native-messaging-hosts"
FIREFOX_DIR="$MOZILLA_DIR/firefox"
TARGET_PROFILE="$FIREFOX_DIR/neovim-profile"

echo "=== Installing Firefox Neovim Environment on Omarchy ==="

# 1. Sync Application to ~/.local/share/firefox-neovim
echo "[1/7] Deploying core files to $INSTALL_DIR..."
mkdir -p "$INSTALL_DIR"
cp -r "$REPO_DIR/extension" "$INSTALL_DIR/"
cp -r "$REPO_DIR/native" "$INSTALL_DIR/"
cp -r "$REPO_DIR/firefox" "$INSTALL_DIR/"
cp -r "$REPO_DIR/omarchy" "$INSTALL_DIR/"
cp -r "$REPO_DIR/bin" "$INSTALL_DIR/"
chmod +x "$INSTALL_DIR/native/host/bridge.py" "$INSTALL_DIR/bin/firefox-neovim"
echo "  -> Deployed portable runtime to $INSTALL_DIR"

# 2. Install Native Messaging Host
echo "[2/7] Installing Native Messaging Host..."
mkdir -p "$NATIVE_HOSTS_DIR"

cat << JSON > "$NATIVE_HOSTS_DIR/neovim_bridge.json"
{
  "name": "neovim_bridge",
  "description": "Native Messaging Host for Firefox Neovim Environment",
  "path": "$INSTALL_DIR/native/host/bridge.py",
  "type": "stdio",
  "allowed_extensions": ["firefox-neovim@local"]
}
JSON
echo "  -> Installed manifest to $NATIVE_HOSTS_DIR/neovim_bridge.json"

# 3. Configure Dedicated Profile (Does not affect standard Firefox profile)
echo "[3/7] Initializing Dedicated Profile at $TARGET_PROFILE..."
mkdir -p "$TARGET_PROFILE/chrome"

# Register neovim-profile in profiles.ini without modifying the default profile
if [ -f "$FIREFOX_DIR/profiles.ini" ] && ! grep -q "neovim-profile" "$FIREFOX_DIR/profiles.ini"; then
    echo "" >> "$FIREFOX_DIR/profiles.ini"
    echo "[Profile99]" >> "$FIREFOX_DIR/profiles.ini"
    echo "Name=neovim-profile" >> "$FIREFOX_DIR/profiles.ini"
    echo "IsRelative=1" >> "$FIREFOX_DIR/profiles.ini"
    echo "Path=neovim-profile" >> "$FIREFOX_DIR/profiles.ini"
    echo "  -> Registered neovim-profile in profiles.ini (isolated from default Firefox)"
fi

cp "$INSTALL_DIR/firefox/userChrome.css" "$TARGET_PROFILE/chrome/userChrome.css"
cp "$INSTALL_DIR/firefox/userContent.css" "$TARGET_PROFILE/chrome/userContent.css"
cp "$INSTALL_DIR/firefox/user.js" "$TARGET_PROFILE/user.js"
echo "  -> Deployed chrome styling and engine preferences"

# 4. Integrate Omarchy Dynamic Theming
echo "[4/7] Integrating Omarchy Dynamic Theming..."
mkdir -p "$HOME/.config/omarchy/themed" "$HOME/.config/omarchy/hooks/theme-set.d"
cp "$INSTALL_DIR/omarchy/themed/firefox-userChrome.css.tpl" "$HOME/.config/omarchy/themed/firefox-userChrome.css.tpl"
cp "$INSTALL_DIR/omarchy/hooks/theme-set.d/firefox-theme.sh" "$HOME/.config/omarchy/hooks/theme-set.d/firefox-theme.sh"
chmod +x "$HOME/.config/omarchy/hooks/theme-set.d/firefox-theme.sh"

# If omarchy is present, compile current active theme immediately
if command -v omarchy >/dev/null 2>&1; then
    CURRENT_THEME="$(omarchy theme current 2>/dev/null || echo "")"
    if [ -n "$CURRENT_THEME" ]; then
        echo "  -> Syncing with active Omarchy theme: $CURRENT_THEME..."
        omarchy theme set "$CURRENT_THEME" >/dev/null 2>&1 || true
    fi
fi
echo "  -> Installed Omarchy template and theme-set hook"

# 5. Install Launcher & Desktop Entry
echo "[5/7] Installing launcher and desktop entry..."
mkdir -p "$HOME/.local/bin" "$HOME/.local/share/applications"
cp "$INSTALL_DIR/bin/firefox-neovim" "$HOME/.local/bin/firefox-neovim"
chmod +x "$HOME/.local/bin/firefox-neovim"

cat << DESKTOP > "$HOME/.local/share/applications/firefox-neovim.desktop"
[Desktop Entry]
Version=1.0
Name=Firefox Neovim
GenericName=Web Browser
Comment=Keyboard-first, zero-chrome Firefox operating environment modeled after LazyVim
Exec=$HOME/.local/bin/firefox-neovim %U
Icon=$INSTALL_DIR/extension/icon-48.png
Terminal=false
Type=Application
Categories=Network;WebBrowser;
MimeType=text/html;text/xml;application/xhtml+xml;x-scheme-handler/http;x-scheme-handler/https;
StartupNotify=true
StartupWMClass=firefox
DESKTOP

update-desktop-database "$HOME/.local/share/applications" 2>/dev/null || true
echo "  -> Installed ~/.local/bin/firefox-neovim and desktop entry"

# 6. Configure Hyprland Keybinding (SUPER + N)
echo "[6/7] Checking Hyprland keybindings..."
BINDINGS_LUA="$HOME/.config/hypr/bindings.lua"
if [ -f "$BINDINGS_LUA" ]; then
    if ! grep -q "Firefox Neovim" "$BINDINGS_LUA" && ! grep -q "SUPER + N" "$BINDINGS_LUA"; then
        echo "" >> "$BINDINGS_LUA"
        echo "-- Firefox Neovim Browser:" >> "$BINDINGS_LUA"
        echo 'o.bind("SUPER + N", "Firefox Neovim", { launch = "firefox-neovim" })' >> "$BINDINGS_LUA"
        echo "  -> Added SUPER + N binding to ~/.config/hypr/bindings.lua"
        if command -v hyprctl >/dev/null 2>&1; then
            hyprctl reload >/dev/null 2>&1 || true
        fi
    else
        echo "  -> SUPER + N binding already present in ~/.config/hypr/bindings.lua"
    fi
fi

# 7. Package Extension & Deploy XPI
echo "[7/7] Packaging extension archive..."
mkdir -p "$INSTALL_DIR/extension/dist" "$REPO_DIR/extension/dist" "$TARGET_PROFILE/extensions"
(cd "$INSTALL_DIR/extension" && zip -q -r "$INSTALL_DIR/extension/dist/firefox_neovim_environment-1.0.1.zip" . -x "dist/*")
cp "$INSTALL_DIR/extension/dist/firefox_neovim_environment-1.0.1.zip" "$REPO_DIR/extension/dist/" 2>/dev/null || true
cp "$INSTALL_DIR/extension/dist/firefox_neovim_environment-1.0.1.zip" "$TARGET_PROFILE/extensions/firefox-neovim@local.xpi"
echo "  -> Packaged extension ready: $INSTALL_DIR/extension/dist/firefox_neovim_environment-1.0.1.zip"
echo "  -> Installed extension to profile: $TARGET_PROFILE/extensions/firefox-neovim@local.xpi"


echo ""
echo "=== Installation Complete! ==="
echo "You can now launch Firefox Neovim in multiple ways:"
echo "  1. Hotkey: Press SUPER + N"
echo "  2. Terminal: Type 'firefox-neovim'"
echo "  3. Application Menu: Launch 'Firefox Neovim'"
echo ""
echo "Note: Standard Firefox is untouched and continues using your default profile."
