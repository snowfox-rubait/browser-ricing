// Firefox Neovim Environment: User & System Settings
window.NeovimSettings = {
    leaderKey: " ", // Space bar as LazyVim leader
    scrollStep: 70, // Pixels per j/k step
    smoothScroll: false, // Neovim-style instant scrolling (AT-26)
    keyTimeoutMs: 1000, // Timeout for pending multi-key sequences
    whichKeyDelayMs: 400, // Delay before which-key popup appears on pause
    defaultSearchEngine: "https://duckduckgo.com/?q=",
    catppuccin: {
        rosewater: "#f5e0dc",
        flamingo:  "#f2cdcd",
        pink:      "#f5c2e7",
        mauve:     "#cba6f7",
        red:       "#f38ba8",
        maroon:    "#eba0ac",
        peach:     "#fab387",
        yellow:    "#f9e2af",
        green:     "#a6e3a1",
        teal:      "#94e2d5",
        sky:       "#89dceb",
        sapphire:  "#74c7ec",
        blue:      "#89b4fa",
        lavender:  "#b4befe",
        text:      "#cdd6f4",
        subtext1:  "#bac2de",
        subtext0:  "#a6adc8",
        overlay2:  "#9399b2",
        overlay1:  "#7f849c",
        overlay0:  "#6c7086",
        surface2:  "#585b70",
        surface1:  "#45475a",
        surface0:  "#313244",
        base:      "#1e1e2e",
        mantle:    "#181825",
        crust:     "#11111b"
    },
    currentThemeName: "catppuccin",
    themeMode: "dark",

    applyTheme(theme) {
        if (!theme || !theme.palette) return;
        Object.assign(this.catppuccin, theme.palette);
        this.currentThemeName = theme.name || "custom";
        this.themeMode = theme.mode || "dark";

        const root = document.documentElement;
        if (root && root.style) {
            root.style.setProperty("--omarchy-bg", theme.palette.base);
            root.style.setProperty("--omarchy-fg", theme.palette.text);
            root.style.setProperty("--omarchy-accent", theme.palette.accent);
            root.style.setProperty("--omarchy-mantle", theme.palette.mantle);
            root.style.setProperty("--omarchy-crust", theme.palette.crust);
            root.style.setProperty("--omarchy-surface0", theme.palette.surface0);
            root.style.setProperty("--omarchy-surface1", theme.palette.surface1);
            root.style.setProperty("--omarchy-surface2", theme.palette.surface2);
            root.style.setProperty("--omarchy-subtext", theme.palette.subtext0);
            root.style.setProperty("--omarchy-peach", theme.palette.peach);
            root.style.setProperty("--omarchy-mauve", theme.palette.mauve);
            root.style.setProperty("--omarchy-blue", theme.palette.blue);
            root.style.setProperty("--omarchy-green", theme.palette.green);
            root.style.setProperty("--omarchy-red", theme.palette.red);
            root.style.setProperty("--omarchy-yellow", theme.palette.yellow);

            // Shorthands
            root.style.setProperty("--bg", theme.palette.base);
            root.style.setProperty("--fg", theme.palette.text);
            root.style.setProperty("--accent", theme.palette.accent);
            root.style.setProperty("--mantle", theme.palette.mantle);
            root.style.setProperty("--crust", theme.palette.crust);
            root.style.setProperty("--surface0", theme.palette.surface0);
            root.style.setProperty("--surface1", theme.palette.surface1);
            root.style.setProperty("--subtext", theme.palette.subtext0);
            root.style.setProperty("--peach", theme.palette.peach);
            root.style.setProperty("--green", theme.palette.green);
            root.style.setProperty("--blue", theme.palette.blue);
            root.style.setProperty("--red", theme.palette.red);
        }
    }
};

// Initial theme load from extension storage or background
if (typeof browser !== "undefined") {
    if (browser.storage && browser.storage.local) {
        browser.storage.local.get("omarchyTheme").then(res => {
            if (res && res.omarchyTheme) {
                window.NeovimSettings.applyTheme(res.omarchyTheme);
                if (window.NeovimModeManager) {
                    NeovimModeManager.updateStatusBadge();
                }
            }
        }).catch(() => {});
    }
    if (browser.runtime && browser.runtime.sendMessage) {
        browser.runtime.sendMessage({ type: "GET_THEME" }).then(res => {
            const theme = (res && res.theme) ? res.theme : res;
            if (theme && theme.palette) {
                window.NeovimSettings.applyTheme(theme);
                if (window.NeovimModeManager) {
                    NeovimModeManager.updateStatusBadge();
                }
            }
        }).catch(() => {});
    }
}
