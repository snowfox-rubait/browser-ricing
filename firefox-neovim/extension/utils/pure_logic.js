(function (root, factory) {
    const pureLogic = factory();

    if (typeof module === "object" && module.exports) {
        module.exports = pureLogic;
    }

    if (root) {
        root.NeovimPureLogic = pureLogic;
    }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    const HINT_CHARS = "asdfghjklqwertyuiopzxcvbnm";

    function generateLabels(count, chars = HINT_CHARS) {
        const labels = [];

        for (let i = 0; i < count; i++) {
            let label = "";
            let num = i;

            do {
                label = chars[num % chars.length] + label;
                num = Math.floor(num / chars.length) - 1;
            } while (num >= 0);

            labels.push(label);
        }

        return labels;
    }

    function fuzzyMatch(text, query) {
        if (!query) return { match: true, score: 0 };

        text = text.toLowerCase();
        query = query.toLowerCase();

        const subIdx = text.indexOf(query);

        if (subIdx !== -1) {
            return { match: true, score: 1000 - subIdx };
        }

        let qIdx = 0;
        let score = 0;

        for (let i = 0; i < text.length && qIdx < query.length; i++) {
            if (text[i] === query[qIdx]) {
                score += (
                    text[i - 1] === " " ||
                    text[i - 1] === "/" ||
                    text[i - 1] === "-"
                ) ? 20 : 5;

                qIdx++;
            }
        }

        return { match: qIdx === query.length, score };
    }

    function filterItems(items, query) {
        if (!query.trim()) return [...items];

        const scored = [];

        for (const item of items) {
            const targetText =
                `${item.title || ""} ${item.url || ""} ` +
                `${item.desc || ""} ${item.name || ""}`;

            const result = fuzzyMatch(targetText, query);

            if (result.match) {
                scored.push({ item, score: result.score });
            }
        }

        scored.sort((a, b) => b.score - a.score);

        return scored.map(entry => entry.item);
    }

    function resolveTrieKey(node, key) {
        const target = node && node[key];

        if (!target) {
            return { type: "invalid", target: null };
        }

        if (target.action) {
            return { type: "action", target };
        }

        if (typeof target === "object") {
            return { type: "namespace", target };
        }

        return { type: "invalid", target: null };
    }

    return {
        generateLabels,
        fuzzyMatch,
        filterItems,
        resolveTrieKey
    };
});
