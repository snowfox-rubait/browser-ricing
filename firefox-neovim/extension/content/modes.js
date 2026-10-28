// Firefox Neovim Environment: Central Mode Manager & Action Dispatcher
window.NeovimModeManager = {
    MODES: {
        NORMAL: "NORMAL",
        INSERT: "INSERT",
        PASSTHROUGH: "PASSTHROUGH",
        VISUAL: "VISUAL",
        HINT: "HINT",
        COMMAND: "COMMAND",
        LEADER: "LEADER"
    },

    currentMode: "NORMAL",

    setMode(mode) {
        if (!this.MODES[mode]) return;
        this.currentMode = mode;
        if (mode === "NORMAL") {
            this.cleanupOverlays();
        }
        this.updateStatusBadge();
    },

    getMode() {
        return this.currentMode;
    },

    updateStatusBadge() {
        let badge = document.getElementById("neovim-mode-badge");
        if (!badge) {
            if (!document.body && !document.documentElement) return;
            badge = document.createElement("div");
            badge.id = "neovim-mode-badge";
            badge.style.cssText = "position: fixed; bottom: 8px; left: 12px; z-index: 2147483645; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: bold; padding: 2px 8px; border-radius: 4px; pointer-events: none; opacity: 0.9; text-transform: uppercase; box-shadow: 0 2px 8px rgba(0,0,0,0.6);";
            (document.body || document.documentElement).appendChild(badge);
        }

        const mode = this.currentMode;
        const c = NeovimSettings.catppuccin;
        if (mode === "NORMAL") {
            badge.style.backgroundColor = c.mantle;
            badge.style.color = c.blue;
            badge.style.border = `1px solid ${c.surface1}`;
            badge.textContent = "NORMAL";
        } else if (mode === "INSERT") {
            badge.style.backgroundColor = c.mantle;
            badge.style.color = c.green;
            badge.style.border = `1px solid ${c.green}`;
            badge.textContent = "-- INSERT --";
        } else if (mode === "PASSTHROUGH") {
            badge.style.backgroundColor = c.mantle;
            badge.style.color = c.peach;
            badge.style.border = `1px solid ${c.peach}`;
            badge.textContent = "-- PASSTHROUGH (Esc to exit) --";
        } else if (mode === "HINT") {
            badge.style.backgroundColor = c.mantle;
            badge.style.color = c.peach;
            badge.style.border = `1px solid ${c.peach}`;
            badge.textContent = "-- HINT --";
        } else {
            badge.style.backgroundColor = c.mantle;
            badge.style.color = c.mauve;
            badge.style.border = `1px solid ${c.mauve}`;
            badge.textContent = `-- ${mode} --`;
        }
    },

    cleanupOverlays() {
        if (window.NeovimHints) NeovimHints.clear();
        if (window.NeovimPicker && NeovimPicker.isOpen) NeovimPicker.close();
        if (window.NeovimCommandPrompt && NeovimCommandPrompt.isOpen) NeovimCommandPrompt.close();
        if (window.NeovimWhichKey && NeovimWhichKey.isOpen) NeovimWhichKey.close();
        if (window.NeovimSelection && NeovimSelection.isActive) NeovimSelection.exit();
    },

    resetToNormal() {
        this.cleanupOverlays();
        if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
        }
        this.setMode("NORMAL");
    },

    async dispatchAction(action, count = 1) {
        console.log(`[Neovim Action] Dispatching: ${action} (count=${count})`);

        switch (action) {
            case "SCROLL_DOWN":
                NeovimPageNav.scrollDown(count);
                break;

            case "SCROLL_UP":
                NeovimPageNav.scrollUp(count);
                break;

            case "SCROLL_HALF_PAGE_DOWN":
                NeovimPageNav.scrollHalfPageDown(count);
                break;

            case "SCROLL_HALF_PAGE_UP":
                NeovimPageNav.scrollHalfPageUp(count);
                break;

            case "SCROLL_TOP":
                NeovimPageNav.scrollTop();
                break;

            case "SCROLL_BOTTOM":
                NeovimPageNav.scrollBottom();
                break;

            case "ENTER_HINT_MODE":
                this.setMode("HINT");
                NeovimHints.activate();
                break;

            case "ENTER_COMMAND_MODE":
                this.setMode("COMMAND");
                NeovimCommandPrompt.open();
                break;

            case "ENTER_INSERT_MODE":
                this.setMode("INSERT");
                break;

            case "ENTER_PASSTHROUGH_MODE":
                this.setMode("PASSTHROUGH");
                break;


            case "ENTER_VISUAL_MODE":
                this.setMode("VISUAL");
                NeovimSelection.enter();
                break;

            case "YANK_URL":
                await NeovimPageNav.yankUrl();
                break;

            case "RELOAD_BUFFER":
                await NeovimPageNav.reload(false);
                break;

            case "RELOAD_HARD":
                await NeovimPageNav.reload(true);
                break;

            case "NAVIGATE_BACK":
                NeovimPageNav.back();
                break;

            case "NAVIGATE_FORWARD":
                NeovimPageNav.forward();
                break;

            case "RESTORE_BUFFER":
                await browser.runtime.sendMessage({ type: "RESTORE_BUFFER" });
                break;

            case "TOGGLE_PIN_BUFFER": {
                const res = await browser.runtime.sendMessage({ type: "TOGGLE_PIN_BUFFER" });
                if (res && res.success) NeovimNotify.show(res.pinned ? "Buffer pinned" : "Buffer unpinned", "info");
                break;
            }

            case "TOGGLE_MUTE_BUFFER": {
                const res = await browser.runtime.sendMessage({ type: "TOGGLE_MUTE_BUFFER" });
                if (res && res.success) NeovimNotify.show(res.muted ? "Buffer muted" : "Buffer unmuted", "info");
                break;
            }

            case "DUPLICATE_BUFFER":
                await browser.runtime.sendMessage({ type: "DUPLICATE_BUFFER" });
                break;

            case "DOWNLOAD_URL":
                await browser.runtime.sendMessage({ type: "DOWNLOAD_URL", url: window.location.href });
                NeovimNotify.show("Download initiated", "info");
                break;

            case "PICKER_CONTAINERS": {
                const containers = await browser.runtime.sendMessage({ type: "GET_CONTAINERS" });
                if (!containers || containers.length === 0) {
                    NeovimNotify.show("No container identities found", "warn");
                    break;
                }
                NeovimPicker.open({
                    title: "Containers",
                    items: containers.map(c => ({ id: c.cookieStoreId, title: c.name, desc: c.color })),
                    placeholder: "Select container for new buffer...",
                    onSelect: (item) => browser.runtime.sendMessage({ type: "CREATE_BUFFER", url: "about:newtab", cookieStoreId: item.id })
                });
                break;
            }

            case "NEXT_BUFFER":
                await browser.runtime.sendMessage({ type: "NEXT_BUFFER" });
                break;

            case "PREV_BUFFER":
                await browser.runtime.sendMessage({ type: "PREV_BUFFER" });
                break;

            case "CLOSE_BUFFER":
                await browser.runtime.sendMessage({ type: "CLOSE_BUFFER" });
                break;

            case "CREATE_BUFFER":
                await browser.runtime.sendMessage({ type: "CREATE_BUFFER", url: "about:newtab" });
                break;

            case "HIDE_BUFFER": {
                const res = await browser.runtime.sendMessage({ type: "HIDE_BUFFER" });
                if (res.success) NeovimNotify.show("Buffer hidden", "info");
                else NeovimNotify.show(`Failed to hide: ${res.error}`, "warn");
                break;
            }

            case "PICKER_BUFFERS": {
                const buffers = await browser.runtime.sendMessage({ type: "GET_BUFFERS" });
                NeovimPicker.open({
                    title: "Buffers",
                    items: buffers.map(b => ({ id: b.id, title: b.title, url: b.url, hidden: b.hidden })),
                    placeholder: "Filter buffers...",
                    onSelect: (item) => browser.runtime.sendMessage({ type: "SWITCH_BUFFER", identifier: item.id })
                });
                break;
            }

            case "PICKER_HISTORY": {
                const hist = await browser.runtime.sendMessage({ type: "SEARCH_HISTORY", query: "", limit: 60 });
                NeovimPicker.open({
                    title: "History",
                    items: hist.map(h => ({ id: h.id, title: h.title, url: h.url })),
                    placeholder: "Filter browsing history...",
                    onSelect: (item) => browser.runtime.sendMessage({ type: "CREATE_BUFFER", url: item.url })
                });
                break;
            }

            case "PICKER_BOOKMARKS": {
                const bms = await browser.runtime.sendMessage({ type: "SEARCH_BOOKMARKS", query: "" });
                NeovimPicker.open({
                    title: "Bookmarks",
                    items: bms.map(b => ({ id: b.id, title: b.title, url: b.url })),
                    placeholder: "Filter bookmarks...",
                    onSelect: (item) => browser.runtime.sendMessage({ type: "CREATE_BUFFER", url: item.url })
                });
                break;
            }

            case "PICKER_DOWNLOADS": {
                const dls = await browser.runtime.sendMessage({ type: "SEARCH_DOWNLOADS", query: "" });
                NeovimPicker.open({
                    title: "Downloads",
                    items: dls.map(d => ({ id: d.id, title: d.filename, url: d.fullPath, desc: d.state })),
                    placeholder: "Filter downloads...",
                    onSelect: (item) => browser.runtime.sendMessage({ type: "OPEN_DOWNLOAD", id: item.id })
                });
                break;
            }

            case "PICKER_COMMANDS": {
                NeovimPicker.open({
                    title: "Commands",
                    items: NeovimCommands.map(c => ({ title: `:${c.name}`, desc: c.desc, name: c.name, action: c.action })),
                    placeholder: "Find command...",
                    onSelect: (item) => this.dispatchAction(item.action)
                });
                break;
            }

            case "PICKER_WEB_SEARCH": {
                NeovimPicker.open({
                    title: "Web Search / Open URL",
                    items: [
                        { title: "DuckDuckGo Search", desc: "Type query and hit enter" },
                        { title: "GitHub", url: "https://github.com" },
                        { title: "Arch Wiki", url: "https://wiki.archlinux.org" },
                        { title: "Hacker News", url: "https://news.ycombinator.com" }
                    ],
                    placeholder: "Enter URL or search query...",
                    onSelect: (item) => {
                        let query = item.url || item.title;
                        const inputVal = NeovimPicker.shadow ? NeovimPicker.shadow.getElementById("picker-input").value.trim() : "";
                        if (inputVal && !item.url) {
                            query = inputVal;
                        }
                        if (/^[a-zA-Z]+:\/\//.test(query) || query.includes(".com") || query.includes(".org") || query.includes(".io")) {
                            browser.runtime.sendMessage({ type: "CREATE_BUFFER", url: query });
                        } else {
                            browser.runtime.sendMessage({ type: "CREATE_BUFFER", url: NeovimSettings.defaultSearchEngine + encodeURIComponent(query) });
                        }
                    }
                });
                break;
            }

            case "SHOW_SYSTEM_INFO": {
                const res = await browser.runtime.sendMessage({ type: "NATIVE_COMMAND", command: "system_info" });
                if (res && res.status === "ok") {
                    NeovimNotify.show(`Host: ${res.os} ${res.kernel} | Session: ${res.desktop} (${res.wayland})`, "info", 4000);
                } else {
                    NeovimNotify.show(res.error || "Native host unavailable", "warn");
                }
                break;
            }

            case "SHOW_CURRENT_THEME": {
                const name = NeovimSettings.currentThemeName || "custom";
                const mode = NeovimSettings.themeMode || "dark";
                NeovimNotify.show(`Omarchy Theme: ${name} (${mode})`, "info", 3000);
                break;
            }

            case "PICKER_THEMES": {
                const res = await browser.runtime.sendMessage({ type: "LIST_THEMES" });
                const themes = (res && res.themes) ? res.themes : [];
                const currentName = (NeovimSettings.currentThemeName || "").toLowerCase();
                NeovimPicker.open({
                    title: "Omarchy Themes",
                    items: themes.map(t => ({
                        title: t,
                        desc: t.toLowerCase() === currentName ? "Active Theme" : "Omarchy Theme"
                    })),
                    placeholder: "Select Omarchy theme to apply...",
                    onSelect: async (item) => {
                        NeovimNotify.show(`Applying theme: ${item.title}...`, "info", 2000);
                        const setRes = await browser.runtime.sendMessage({ type: "SET_THEME", theme: item.title });
                        if (setRes && setRes.status === "ok") {
                            NeovimNotify.show(`Theme changed to ${item.title}`, "info", 3000);
                        } else {
                            NeovimNotify.show(setRes.error || "Failed to set theme", "warn");
                        }
                    }
                });
                break;
            }

            case "WHICH_KEY":
                this.setMode("LEADER");
                NeovimWhichKey.open();
                break;

            default:
                console.warn("Unhandled action:", action);
        }
    }
};

// Initialize mode badge on DOM load
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => NeovimModeManager.updateStatusBadge());
} else {
    NeovimModeManager.updateStatusBadge();
}
