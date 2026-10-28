/* ==========================================================================
   Firefox Neovim Environment: userChrome.css
   Dynamic Omarchy Themed Browser Chrome (Zero-Chrome LazyVim Aesthetic)
   ========================================================================== */

/* 1. Hide the horizontal tab bar and bookmarks toolbar completely */
#TabsToolbar,
#PersonalToolbar {
    visibility: collapse !important;
}

#titlebar {
    margin-bottom: 0 !important;
}

/* 2. Style Main Window & Background for Hyprland blur/transparency */
:root, #main-window, #browser {
    background-color: {{ background }} !important;
    color: {{ foreground }} !important;
}

/* 3. Completely transparent and flat toolbox header (no borders or accent strips) */
#navigator-toolbox {
    border: none !important;
    background-color: transparent !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
}

/* 4. Auto-hiding Navigation Bar: Clean zero-chrome by default */
#navigator-toolbox:not(:hover) #nav-bar {
    visibility: collapse !important;
    min-height: 0 !important;
    height: 0 !important;
    max-height: 0 !important;
    margin-top: -100px !important;
    overflow: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
}

#navigator-toolbox:hover #nav-bar {
    visibility: visible !important;
    margin-top: 0 !important;
    max-height: 48px !important;
    min-height: 40px !important;
    opacity: 1 !important;
    pointer-events: auto !important;
    background-color: {{ dark_background }} !important;
    border-bottom: 1px solid {{ selection }} !important;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.7) !important;
    transition: opacity 0.15s ease !important;
}

/* 5. Eliminate all ugly browser clutter, robot icon, hazard stripes, warning badges, and buttons */
#urlbar-input-container > *:not(.urlbar-input-box) {
    display: none !important;
    visibility: collapse !important;
}

#remote-control-box,
#remote-control-box *,
#remote-control-icon,
moz-urlbar-slot,
.searchmode-switcher,
#tracking-protection-icon-container,
#tracking-protection-icon-box,
#tracking-protection-icon,
#identity-box,
#identity-permission-box,
#notification-popup-box,
#urlbar-search-button,
.urlbar-search-button,
#page-action-buttons,
#back-button,
#forward-button,
#stop-reload-button,
#reload-button,
#home-button,
#sidebar-button,
#star-button-box,
#fxa-toolbar-menu-button,
#unified-extensions-button,
#PanelUI-menu-button,
.titlebar-spacer,
#alltabs-button,
#tabs-newtab-button {
    display: none !important;
    visibility: collapse !important;
}

/* Eliminate hazard stripes from remotecontrol debugging */
:root[remotecontrol] .urlbar-background,
.urlbar-background,
#urlbar-background,
#urlbar {
    background-image: none !important;
}

/* 6. Center Floating LazyVim-Style Search/URL Bar (matches NewTab page) */
#urlbar-container {
    margin: 0 auto !important;
    padding: 4px 0 !important;
    max-width: 620px !important;
    width: 620px !important;
}

#urlbar {
    top: 4px !important;
    max-width: 620px !important;
    margin: 0 auto !important;
    border: 1px solid {{ selection }} !important;
    border-radius: 8px !important;
    background-color: {{ darker_background }} !important;
    background-image: none !important;
    color: {{ foreground }} !important;
    font-family: 'JetBrains Mono', 'Fira Code', monospace !important;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5) !important;
    min-height: 38px !important;
}

#urlbar:focus-within,
#urlbar[focused="true"] {
    border-color: {{ accent }} !important;
    box-shadow: 0 0 0 1px {{ accent }}, 0 8px 24px rgba(0, 0, 0, 0.6) !important;
}

#urlbar-background {
    background-color: {{ darker_background }} !important;
    background-image: none !important;
    border-radius: 8px !important;
    border: none !important;
}

#urlbar-input-container {
    padding: 0 12px !important;
    height: 38px !important;
    display: flex !important;
    align-items: center !important;
}

#urlbar-input {
    color: {{ green }} !important;
    font-family: 'JetBrains Mono', 'Fira Code', monospace !important;
    font-size: 13px !important;
}

#urlbar-input::placeholder {
    color: {{ muted }} !important;
    font-family: 'JetBrains Mono', 'Fira Code', monospace !important;
}
