// Firefox Neovim Environment: Visual Mode & Text Selection
window.NeovimSelection = {
    isActive: false,

    enter() {
        this.isActive = true;
        NeovimNotify.show("-- VISUAL --", "info", 1500);
    },

    exit() {
        this.isActive = false;
        window.getSelection().removeAllRanges();
    },

    copySelection() {
        const text = window.getSelection().toString();
        if (text) {
            navigator.clipboard.writeText(text);
            NeovimNotify.show(`Copied ${text.length} chars`, "success");
        }
        this.exit();
        NeovimModeManager.setMode("NORMAL");
    }
};
