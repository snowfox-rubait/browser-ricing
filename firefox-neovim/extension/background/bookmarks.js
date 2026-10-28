// Firefox Neovim Environment: Background Bookmarks Manager
// Provides fast fuzzy-filterable bookmarks for NeovimPicker.

window.NeovimBookmarksService = {
    async search(query = "") {
        try {
            const results = await browser.bookmarks.search(query ? { query } : {});
            return results
                .filter(b => b.url) // Only bookmarks with valid URLs (exclude folders)
                .map(b => ({
                    id: b.id,
                    title: b.title || b.url,
                    url: b.url
                }));
        } catch (err) {
            console.error("[BookmarksService] search error:", err);
            return [];
        }
    }
};
