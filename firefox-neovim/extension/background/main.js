// Firefox Neovim Environment: Background Service Core
// Main message hub connecting content scripts, native messaging host, and browser APIs.

console.log("[Neovim Background] Core service loaded");

browser.runtime.onMessage.addListener(async (message, sender) => {
    console.log("[Neovim Background] onMessage received:", message.type, message);
    try {
        switch (message.type) {
            case "GET_BUFFERS":
                return await NeovimTabsService.getBuffers();

            case "SWITCH_BUFFER":
                return await NeovimTabsService.switchBuffer(message.identifier);

            case "NEXT_BUFFER":
                return await NeovimTabsService.nextBuffer();

            case "PREV_BUFFER":
                return await NeovimTabsService.prevBuffer();

            case "CLOSE_BUFFER":
                return await NeovimTabsService.closeBuffer(message.tabId, sender.tab);

            case "RESTORE_BUFFER":
                return await NeovimTabsService.restoreBuffer();

            case "CREATE_BUFFER":
                return await NeovimTabsService.createBuffer(message.url, message.cookieStoreId);

            case "DUPLICATE_BUFFER":
                return await NeovimTabsService.duplicateBuffer(message.tabId, sender.tab);

            case "TOGGLE_PIN_BUFFER":
                return await NeovimTabsService.togglePin(message.tabId, sender.tab);

            case "TOGGLE_MUTE_BUFFER":
                return await NeovimTabsService.toggleMute(message.tabId, sender.tab);

            case "HIDE_BUFFER":
                return await NeovimTabsService.hideBuffer(message.tabId, sender.tab);

            case "RELOAD_BUFFER":
                return await NeovimTabsService.reloadBuffer(message.hard, sender.tab);

            case "GET_CONTAINERS":
                return await NeovimTabsService.getContainers();

            case "DOWNLOAD_URL":
                return await NeovimDownloadsService.download(message.url);

            case "SEARCH_HISTORY":
                return await NeovimHistoryService.search(message.query, message.limit);

            case "SEARCH_BOOKMARKS":
                return await NeovimBookmarksService.search(message.query);

            case "SEARCH_DOWNLOADS":
                return await NeovimDownloadsService.search(message.query);

            case "OPEN_DOWNLOAD":
                return await NeovimDownloadsService.open(message.id);

            case "EXECUTE_COMMAND":
                return await NeovimCommandDispatcher.execute(message.cmd, sender.tab);

            case "NATIVE_COMMAND":
                return await NeovimNativeService.send(message.command, message.params || {});

            case "GET_THEME":
                return currentTheme || await syncTheme(true);

            case "LIST_THEMES":
                return await NeovimNativeService.send("list_themes");

            case "SET_THEME": {
                const res = await NeovimNativeService.send("set_theme", { theme: message.theme });
                await syncTheme(true);
                return res;
            }

            default:
                console.warn("[Neovim Background] Unknown message type:", message.type);
                return { success: false, error: `Unknown message type: ${message.type}` };
        }
    } catch (err) {
        console.error("[Neovim Background] Uncaught error handling message:", err);
        return { success: false, error: err.message };
    }
});

// Extension keyboard shortcut commands (manifest "commands")
browser.commands.onCommand.addListener(async (command) => {
    console.log("[Neovim Background] onCommand triggered:", command);
    try {
        const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (!activeTab || !activeTab.id) return;

        if (command === "toggle-which-key") {
            await browser.tabs.sendMessage(activeTab.id, { action: "TRIGGER_WHICH_KEY" });
        } else if (command === "toggle-command-palette") {
            await browser.tabs.sendMessage(activeTab.id, { action: "TRIGGER_COMMAND_PALETTE" });
        }
    } catch (err) {
        console.warn("[Neovim Background] Failed to dispatch hotkey to tab:", err);
    }
});

// Omarchy Theme Live Synchronization Engine
let currentTheme = null;

async function syncTheme(force = false) {
    try {
        const res = await NeovimNativeService.send("get_theme");
        if (res && res.status === "ok" && res.theme) {
            const theme = res.theme;
            const hasChanged = force ||
                !currentTheme ||
                currentTheme.name !== theme.name ||
                currentTheme.mtime !== theme.mtime ||
                JSON.stringify(currentTheme.palette) !== JSON.stringify(theme.palette);

            if (hasChanged) {
                console.log("[Neovim Background] Omarchy theme updated live:", theme.name);
                currentTheme = theme;
                await browser.storage.local.set({ omarchyTheme: theme });

                // Broadcast to all active and background tabs
                const tabs = await browser.tabs.query({});
                for (const tab of tabs) {
                    if (tab.id) {
                        browser.tabs.sendMessage(tab.id, {
                            action: "THEME_CHANGED",
                            theme: theme
                        }).catch(() => {});
                    }
                }
            }
            return theme;
        }
    } catch (e) {
        console.warn("[Neovim Background] Theme sync error:", e);
    }
    return currentTheme;
}

// Initial sync on startup
syncTheme(true);

// Sync on window focus change
if (browser.windows && browser.windows.onFocusChanged) {
    browser.windows.onFocusChanged.addListener(() => {
        syncTheme();
    });
}

// Periodic polling every 1.5 seconds for instant detection of CLI omarchy theme changes
setInterval(() => {
    syncTheme();
}, 1500);



