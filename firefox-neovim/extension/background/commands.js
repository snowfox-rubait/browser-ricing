// Firefox Neovim Environment: Background Ex-Command Dispatcher
// Interprets and executes Vim-style :commands.

window.NeovimCommandDispatcher = {
    async execute(cmdStr, senderTab) {
        if (!cmdStr || typeof cmdStr !== "string") {
            return { success: false, error: "Empty command" };
        }

        const trimmed = cmdStr.trim().replace(/^:/, "");
        const parts = trimmed.split(/\s+/);
        const name = parts[0].toLowerCase();
        const arg = parts.slice(1).join(" ");

        console.log(`[CommandDispatcher] Executing command '${name}' with arg '${arg}'`);

        try {
            switch (name) {
                // New Buffer / Edit URL
                case "e":
                case "open":
                case "tabnew":
                case "tnew": {
                    let url = arg || "about:newtab";
                    if (url && !url.includes("://") && !url.startsWith("about:")) {
                        if (url.includes(".") && !url.includes(" ")) {
                            url = "https://" + url;
                        } else {
                            url = "https://duckduckgo.com/?q=" + encodeURIComponent(url);
                        }
                    }
                    return await NeovimTabsService.createBuffer(url);
                }

                // Close Buffer / Quit
                case "q":
                case "q!":
                case "bd":
                case "bdelete":
                case "tabclose":
                    return await NeovimTabsService.closeBuffer(null, senderTab);

                // Reopen closed buffer
                case "u":
                case "undo":
                case "restore":
                case "tabrestore":
                    return await NeovimTabsService.restoreBuffer();

                // Buffer Navigation
                case "tabnext":
                case "bn":
                case "bnext":
                    return await NeovimTabsService.nextBuffer();

                case "tabprevious":
                case "bp":
                case "bprev":
                    return await NeovimTabsService.prevBuffer();

                // History Navigation
                case "ba":
                case "back":
                    if (senderTab && senderTab.id) {
                        await browser.scripting.executeScript({
                            target: { tabId: senderTab.id },
                            func: function () { window.history.back(); }
                        });
                    }
                    return { success: true };

                case "fo":
                case "fwd":
                case "forward":
                    if (senderTab && senderTab.id) {
                        await browser.scripting.executeScript({
                            target: { tabId: senderTab.id },
                            func: function () { window.history.forward(); }
                        });
                    }
                    return { success: true };

                // Pin / Mute Buffer
                case "pin":
                case "togglepin":
                    return await NeovimTabsService.togglePin(null, senderTab);

                case "mute":
                case "togglemute":
                    return await NeovimTabsService.toggleMute(null, senderTab);

                // Buffer Direct Switch or Picker
                case "b":
                    if (arg) {
                        return await NeovimTabsService.switchBuffer(arg);
                    }
                    return { success: true, triggerPicker: "PICKER_BUFFERS" };

                case "buffers":
                case "ls":
                    return { success: true, triggerPicker: "PICKER_BUFFERS" };

                // Duplicate Buffer
                case "tabduplicate":
                case "dup":
                    return await NeovimTabsService.duplicateBuffer(null, senderTab);

                // Hide Buffer
                case "tabhide":
                case "hide":
                    return await NeovimTabsService.hideBuffer(null, senderTab);

                // Reload
                case "r":
                case "r!":
                case "reload":
                case "reload!": {
                    const hard = name.endsWith("!");
                    return await NeovimTabsService.reloadBuffer(hard, senderTab);
                }

                // Download URL
                case "dl":
                case "dlurl":
                case "download": {
                    if (arg) {
                        return await NeovimDownloadsService.download(arg);
                    }
                    return { success: true, triggerPicker: "PICKER_DOWNLOADS" };
                }

                // Pickers
                case "hist":
                case "history":
                    return { success: true, triggerPicker: "PICKER_HISTORY" };

                case "bm":
                case "bookmarks":
                    return { success: true, triggerPicker: "PICKER_BOOKMARKS" };

                case "downloads":
                    return { success: true, triggerPicker: "PICKER_DOWNLOADS" };

                case "containers":
                case "context":
                    return { success: true, triggerPicker: "PICKER_CONTAINERS" };

                case "sysinfo":
                case "info":
                    return { success: true, triggerPicker: "SHOW_SYSTEM_INFO" };

                case "h":
                case "help":
                    return { success: true, triggerPicker: "WHICH_KEY" };

                case "colorscheme":
                case "theme":
                case "colors": {
                    if (arg) {
                        const res = await NeovimNativeService.send("set_theme", { theme: arg });
                        if (res && res.status === "ok") {
                            return { success: true, message: `Theme set to ${arg}` };
                        } else {
                            return { success: false, error: res.error || "Failed to set theme" };
                        }
                    }
                    return { success: true, triggerPicker: "PICKER_THEMES" };
                }

                default:
                    return { success: false, error: `Unknown command: :${name}` };
            }
        } catch (err) {
            console.error(`[CommandDispatcher] Error executing command '${cmdStr}':`, err);
            return { success: false, error: err.message };
        }
    }
};
