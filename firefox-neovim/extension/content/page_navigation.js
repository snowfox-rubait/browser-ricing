// Firefox Neovim Environment: Page Navigation & Motions
window.NeovimPageNav = {
    scrollDown(count = 1) {
        const step = NeovimSettings.scrollStep * count;
        window.scrollBy({ top: step, behavior: NeovimSettings.smoothScroll ? "smooth" : "auto" });
    },

    scrollUp(count = 1) {
        const step = NeovimSettings.scrollStep * count;
        window.scrollBy({ top: -step, behavior: NeovimSettings.smoothScroll ? "smooth" : "auto" });
    },

    scrollHalfPageDown(count = 1) {
        const step = (window.innerHeight / 2) * count;
        window.scrollBy({ top: step, behavior: NeovimSettings.smoothScroll ? "smooth" : "auto" });
    },

    scrollHalfPageUp(count = 1) {
        const step = (window.innerHeight / 2) * count;
        window.scrollBy({ top: -step, behavior: NeovimSettings.smoothScroll ? "smooth" : "auto" });
    },

    scrollTop() {
        window.scrollTo({ top: 0, behavior: "auto" });
    },

    scrollBottom() {
        window.scrollTo({ top: document.body.scrollHeight, behavior: "auto" });
    },

    async yankUrl() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            NeovimNotify.show(`Yanked: ${window.location.href}`, "success");
        } catch (e) {
            NeovimNotify.show("Failed to write to clipboard", "error");
        }
    },

    async reload(hard = false) {
        await browser.runtime.sendMessage({ type: "RELOAD_BUFFER", hard });
    },

    back() {
        window.history.back();
    },

    forward() {
        window.history.forward();
    }
};
