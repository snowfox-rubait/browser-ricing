// Firefox Neovim Environment: Background Tab & Buffer Manager
// Manages tab operations, switching, hiding, duplicating, restoring, and containers.

window.NeovimTabsService = {
    closedTabsStack: [],

    async getBuffers() {
        try {
            const tabs = await browser.tabs.query({ currentWindow: true });
            return tabs.map(t => ({
                id: t.id,
                index: t.index,
                title: t.title || "Blank",
                url: t.url,
                active: t.active,
                hidden: !!t.hidden,
                pinned: !!t.pinned,
                muted: !!(t.mutedInfo && t.mutedInfo.muted)
            }));
        } catch (err) {
            console.error("[TabsService] getBuffers error:", err);
            return [];
        }
    },

    async switchBuffer(identifier) {
        try {
            const tabs = await browser.tabs.query({ currentWindow: true });
            let targetTab = null;

            const num = Number(identifier);
            if (!isNaN(num)) {
                targetTab = tabs.find(t => t.id === num);
                if (!targetTab) {
                    targetTab = tabs.find(t => t.index === num - 1 || t.index === num);
                }
            } else if (typeof identifier === "string") {
                const lower = identifier.toLowerCase();
                targetTab = tabs.find(t => (t.title && t.title.toLowerCase().includes(lower)) ||
                                         (t.url && t.url.toLowerCase().includes(lower)));
            }

            if (targetTab) {
                if (targetTab.hidden && browser.tabs.show) {
                    await browser.tabs.show(targetTab.id);
                }
                await browser.tabs.update(targetTab.id, { active: true });
                return { success: true, tab: targetTab };
            }
            return { success: false, error: `Buffer '${identifier}' not found` };
        } catch (err) {
            console.error("[TabsService] switchBuffer error:", err);
            return { success: false, error: err.message };
        }
    },

    async nextBuffer() {
        try {
            const tabs = await browser.tabs.query({ currentWindow: true });
            if (tabs.length <= 1) return { success: true };
            const currentIdx = tabs.findIndex(t => t.active);
            const nextTab = tabs[(currentIdx + 1) % tabs.length];
            if (nextTab.hidden && browser.tabs.show) {
                await browser.tabs.show(nextTab.id);
            }
            await browser.tabs.update(nextTab.id, { active: true });
            return { success: true };
        } catch (err) {
            console.error("[TabsService] nextBuffer error:", err);
            return { success: false, error: err.message };
        }
    },

    async prevBuffer() {
        try {
            const tabs = await browser.tabs.query({ currentWindow: true });
            if (tabs.length <= 1) return { success: true };
            const currentIdx = tabs.findIndex(t => t.active);
            const prevTab = tabs[(currentIdx - 1 + tabs.length) % tabs.length];
            if (prevTab.hidden && browser.tabs.show) {
                await browser.tabs.show(prevTab.id);
            }
            await browser.tabs.update(prevTab.id, { active: true });
            return { success: true };
        } catch (err) {
            console.error("[TabsService] prevBuffer error:", err);
            return { success: false, error: err.message };
        }
    },

    async closeBuffer(tabId, senderTab) {
        try {
            let targetId = tabId;
            if (!targetId && senderTab && senderTab.id) {
                targetId = senderTab.id;
            }
            if (!targetId) {
                const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
                targetId = activeTab ? activeTab.id : null;
            }
            if (targetId) {
                try {
                    const tabToClose = await browser.tabs.get(targetId);
                    if (tabToClose && tabToClose.url && !tabToClose.url.startsWith("about:")) {
                        this.closedTabsStack.push({ url: tabToClose.url, title: tabToClose.title });
                        if (this.closedTabsStack.length > 50) this.closedTabsStack.shift();
                    }
                } catch (e) {}

                await browser.tabs.remove(targetId);
                return { success: true };
            }
            return { success: false, error: "No target tab to close" };
        } catch (err) {
            console.error("[TabsService] closeBuffer error:", err);
            return { success: false, error: err.message };
        }
    },

    async restoreBuffer() {
        try {
            if (this.closedTabsStack.length > 0) {
                const last = this.closedTabsStack.pop();
                return await this.createBuffer(last.url);
            }
            return { success: false, error: "No recently closed buffers to restore" };
        } catch (err) {
            console.error("[TabsService] restoreBuffer error:", err);
            return { success: false, error: err.message };
        }
    },

    async createBuffer(url = "about:newtab", cookieStoreId) {
        try {
            const newtabUrl = browser.runtime.getURL("newtab.html");
            const targetUrl = (!url || url === "about:blank" || url === "about:newtab") ? newtabUrl : url;
            const props = { url: targetUrl };
            if (cookieStoreId) props.cookieStoreId = cookieStoreId;
            const newTab = await browser.tabs.create(props);
            return { success: true, tab: newTab };
        } catch (err) {
            console.error("[TabsService] createBuffer error:", err);
            return { success: false, error: err.message };
        }
    },

    async duplicateBuffer(tabId, senderTab) {
        try {
            let targetId = tabId || (senderTab ? senderTab.id : null);
            if (!targetId) {
                const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
                targetId = activeTab ? activeTab.id : null;
            }
            if (targetId) {
                const dup = await browser.tabs.duplicate(targetId);
                return { success: true, tab: dup };
            }
            return { success: false, error: "No tab to duplicate" };
        } catch (err) {
            console.error("[TabsService] duplicateBuffer error:", err);
            return { success: false, error: err.message };
        }
    },

    async togglePin(tabId, senderTab) {
        try {
            let targetId = tabId || (senderTab ? senderTab.id : null);
            if (!targetId) {
                const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
                targetId = activeTab ? activeTab.id : null;
            }
            if (targetId) {
                const tab = await browser.tabs.get(targetId);
                const updated = await browser.tabs.update(targetId, { pinned: !tab.pinned });
                return { success: true, pinned: updated.pinned };
            }
            return { success: false, error: "No tab to toggle pin" };
        } catch (err) {
            console.error("[TabsService] togglePin error:", err);
            return { success: false, error: err.message };
        }
    },

    async toggleMute(tabId, senderTab) {
        try {
            let targetId = tabId || (senderTab ? senderTab.id : null);
            if (!targetId) {
                const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
                targetId = activeTab ? activeTab.id : null;
            }
            if (targetId) {
                const tab = await browser.tabs.get(targetId);
                const isMuted = tab.mutedInfo ? tab.mutedInfo.muted : false;
                const updated = await browser.tabs.update(targetId, { muted: !isMuted });
                return { success: true, muted: updated.mutedInfo ? updated.mutedInfo.muted : !isMuted };
            }
            return { success: false, error: "No tab to toggle mute" };
        } catch (err) {
            console.error("[TabsService] toggleMute error:", err);
            return { success: false, error: err.message };
        }
    },

    async hideBuffer(tabId, senderTab) {
        try {
            if (!browser.tabs.hide) {
                return { success: false, error: "Tab hiding not supported by browser permissions" };
            }
            const tabs = await browser.tabs.query({ currentWindow: true });
            let targetTab = null;
            if (tabId) {
                targetTab = tabs.find(t => t.id === tabId);
            } else if (senderTab && senderTab.id) {
                targetTab = tabs.find(t => t.id === senderTab.id);
            } else {
                targetTab = tabs.find(t => t.active);
            }

            if (!targetTab) return { success: false, error: "Tab not found" };

            if (targetTab.active) {
                const otherTab = tabs.find(t => t.id !== targetTab.id && !t.hidden);
                if (!otherTab) {
                    return { success: false, error: "Cannot hide only visible buffer" };
                }
                await browser.tabs.update(otherTab.id, { active: true });
            }

            await browser.tabs.hide(targetTab.id);
            return { success: true };
        } catch (err) {
            console.error("[TabsService] hideBuffer error:", err);
            return { success: false, error: err.message };
        }
    },

    async reloadBuffer(hard = false, senderTab) {
        try {
            let targetId = senderTab ? senderTab.id : null;
            if (!targetId) {
                const [activeTab] = await browser.tabs.query({ active: true, currentWindow: true });
                targetId = activeTab ? activeTab.id : null;
            }
            if (targetId) {
                await browser.tabs.reload(targetId, { bypassCache: !!hard });
                return { success: true };
            }
            return { success: false, error: "No tab to reload" };
        } catch (err) {
            console.error("[TabsService] reloadBuffer error:", err);
            return { success: false, error: err.message };
        }
    },

    async getContainers() {
        try {
            if (browser.contextualIdentities && browser.contextualIdentities.query) {
                return await browser.contextualIdentities.query({});
            }
            return [];
        } catch (err) {
            console.warn("[TabsService] getContainers error:", err);
            return [];
        }
    }
};

// Auto-redirect privileged dead zones (about:newtab, about:home, about:blank) to newtab.html
async function checkAndRedirectToNewTab(tabId, url) {
    const target = browser.runtime.getURL("newtab.html");
    if (!url || url === target) return;
    const isInternalNewTab = url === "about:newtab" ||
                            url === "about:home" ||
                            url === "about:blank" ||
                            url === "about:welcome" ||
                            url.includes("blanktab.html");
    if (isInternalNewTab) {
        try {
            await browser.tabs.update(tabId, { url: target, active: true });
        } catch (e) {}
    }
}

// Redirect only once loading completes on an internal URL. onUpdated also
// fires with {status: "loading"} and no changeInfo.url while tab.url is
// still about:blank/about:newtab, so redirecting then hijacks and cancels
// a navigation away from a blank tab. There is deliberately no onCreated
// redirect: tab.url is about:blank even for tabs created with a pending
// URL, so it would hijack those too. New tabs are covered by the
// load-complete redirect below plus the startup scan.
browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status !== "complete") return;
    const currentUrl = changeInfo.url || tab.url;
    checkAndRedirectToNewTab(tabId, currentUrl);
});

// Startup scan: ensure existing dead zones are converted immediately on cold boot
(async () => {
    try {
        const tabs = await browser.tabs.query({});
        for (const t of tabs) {
            checkAndRedirectToNewTab(t.id, t.url);
        }
    } catch (e) {}
})();


