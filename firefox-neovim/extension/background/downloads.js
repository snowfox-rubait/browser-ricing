// Firefox Neovim Environment: Background Downloads Manager
// Provides download querying, file opening, and triggering downloads.

window.NeovimDownloadsService = {
    async search(query = "") {
        try {
            const queryObj = {
                orderBy: ["-startTime"],
                limit: 50
            };
            if (query) {
                queryObj.query = [query];
            }
            const items = await browser.downloads.search(queryObj);
            return items.map(d => ({
                id: d.id,
                filename: d.filename ? d.filename.split("/").pop() : "Unknown Download",
                fullPath: d.filename || "",
                state: d.state,
                url: d.url
            }));
        } catch (err) {
            console.error("[DownloadsService] search error:", err);
            return [];
        }
    },

    async open(id) {
        try {
            await browser.downloads.open(id);
            return { success: true };
        } catch (err) {
            console.error("[DownloadsService] open error:", err);
            return { success: false, error: err.message };
        }
    },

    async download(url) {
        try {
            if (!url) return { success: false, error: "No download URL provided" };
            const id = await browser.downloads.download({ url });
            return { success: true, id };
        } catch (err) {
            console.error("[DownloadsService] download error:", err);
            return { success: false, error: err.message };
        }
    }
};
