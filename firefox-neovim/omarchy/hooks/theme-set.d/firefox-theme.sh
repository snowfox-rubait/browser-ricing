#!/bin/bash
# Omarchy Hook: theme-set
# Syncs current desktop theme into Firefox Neovim profile

THEME_NAME="$1"
PROFILE_DIR="$HOME/.mozilla/firefox/neovim-profile"
COMPILED_CHROME="$HOME/.local/state/omarchy/current/theme/firefox-userChrome.css"

if [[ -f "$COMPILED_CHROME" && -d "$PROFILE_DIR/chrome" ]]; then
    cp "$COMPILED_CHROME" "$PROFILE_DIR/chrome/userChrome.css"
fi
