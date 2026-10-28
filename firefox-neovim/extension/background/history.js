// Firefox Neovim Environment: Background History Manager
// Provides fast fuzzy-filterable browsing history items for NeovimPicker.

window.NeovimHistoryService = {
    async search(query = "", limit = 50) {
        try {
            const results = await browser.history.search({
                text: query,
                maxResults: limit,
                startTime: 0
            });
            return results.map(h => ({
                id: h.id,
                title: h.title || h.url,
                url: h.url,
                lastVisitTime: h.lastVisitTime
            }));
        } catch (err) {
            console.error("[HistoryService] search error:", err);
            return [];
        }
    }
};
