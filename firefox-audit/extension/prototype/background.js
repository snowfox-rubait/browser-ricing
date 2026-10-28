// Background Service / Controller for Neovim Firefox Audit

console.log("[Background] Neovim Extension Audit Initialized");

// Store audit results for verification
const auditMetrics = {
    tabsQueried: 0,
    tabsCreated: 0,
    tabsClosed: 0,
    tabsHidden: 0,
    commandsExecuted: [],
    errors: []
};

// Handle messages from content scripts
browser.runtime.onMessage.addListener(async (message, sender) => {
    console.log("[Background] Received message:", message);
    try {
        switch (message.type) {
            case "CLOSE_CURRENT_TAB": {
                if (sender.tab && sender.tab.id) {
                    await browser.tabs.remove(sender.tab.id);
                    auditMetrics.tabsClosed++;
                    return { success: true };
                }
                return { success: false, error: "No sender tab" };
            }

            case "NEW_TAB": {
                const newTab = await browser.tabs.create({ url: message.url || "about:blank" });
                auditMetrics.tabsCreated++;
                return { success: true, tabId: newTab.id };
            }

            case "NAVIGATE_TAB": {
                const tabs = await browser.tabs.query({ currentWindow: true });
                if (message.direction === "next") {
                    const currentIdx = tabs.findIndex(t => t.id === sender.tab.id);
                    const nextTab = tabs[(currentIdx + 1) % tabs.length];
                    await browser.tabs.update(nextTab.id, { active: true });
                } else if (message.direction === "prev") {
                    const currentIdx = tabs.findIndex(t => t.id === sender.tab.id);
                    const prevTab = tabs[(currentIdx - 1 + tabs.length) % tabs.length];
                    await browser.tabs.update(prevTab.id, { active: true });
                }
                return { success: true };
            }

            case "SWITCH_BUFFER": {
                const tabs = await browser.tabs.query({ currentWindow: true });
                const targetTab = tabs[message.index];
                if (targetTab) {
                    await browser.tabs.update(targetTab.id, { active: true });
                    return { success: true, tab: targetTab };
                }
                return { success: false, error: "Buffer index out of bounds" };
            }

            case "TEST_TAB_HIDE": {
                // Test tabHide API capability
                try {
                    const tabs = await browser.tabs.query({ currentWindow: true });
                    if (tabs.length > 1) {
                        const tabToHide = tabs.find(t => !t.active);
                        if (tabToHide) {
                            await browser.tabs.hide(tabToHide.id);
                            auditMetrics.tabsHidden++;
                            return { success: true, hiddenTabId: tabToHide.id };
                        }
                    }
                    return { success: false, reason: "Need at least 2 tabs to test tabHide" };
                } catch (e) {
                    return { success: false, error: e.message };
                }
            }

            case "QUERY_BUFFERS": {
                const tabs = await browser.tabs.query({ currentWindow: true });
                return {
                    success: true,
                    tabs: tabs.map((t, idx) => ({
                        index: idx,
                        id: t.id,
                        title: t.title,
                        url: t.url,
                        active: t.active,
                        hidden: t.hidden
                    }))
                };
            }

            case "QUERY_HISTORY": {
                const results = await browser.history.search({
                    text: message.query || "",
                    maxResults: 20
                });
                return { success: true, results };
            }

            case "GET_AUDIT_METRICS": {
                return { success: true, metrics: auditMetrics };
            }

            default:
                return { success: false, error: "Unknown command type" };
        }
    } catch (err) {
        console.error("[Background] Error executing message:", err);
        auditMetrics.errors.push(err.message);
        return { success: false, error: err.message };
    }
});

// Extension Commands API handler
browser.commands.onCommand.addListener(async (command) => {
    console.log("[Background] Hotkey Command Triggered:", command);
    auditMetrics.commandsExecuted.push(command);
    if (command === "open-command-palette") {
        const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
        if (activeTab && activeTab.id) {
            browser.tabs.sendMessage(activeTab.id, { action: "TOGGLE_COMMAND_BAR" });
        }
    }
});
