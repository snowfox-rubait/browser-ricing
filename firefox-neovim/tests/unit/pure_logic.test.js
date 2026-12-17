const test = require("node:test");
const assert = require("node:assert/strict");

const {
    generateLabels,
    fuzzyMatch,
    filterItems,
    resolveTrieKey
} = require("../../extension/utils/pure_logic.js");

test("generateLabels creates unique sequential hint labels", () => {
    const labels = generateLabels(28);

    assert.equal(labels.length, 28);
    assert.deepEqual(labels.slice(0, 3), ["a", "s", "d"]);
    assert.equal(labels[25], "m");
    assert.equal(labels[26], "aa");
    assert.equal(labels[27], "as");
    assert.equal(new Set(labels).size, labels.length);
});

test("generateLabels handles zero labels", () => {
    assert.deepEqual(generateLabels(0), []);
});

test("generateLabels supports custom hint characters", () => {
    assert.deepEqual(generateLabels(4, "ab"), ["a", "b", "aa", "ab"]);
});

test("fuzzyMatch handles empty queries", () => {
    assert.deepEqual(fuzzyMatch("anything", ""), {
        match: true,
        score: 0
    });
});

test("fuzzyMatch supports case-insensitive substring matches", () => {
    assert.equal(fuzzyMatch("GitHub Pull Request", "github").match, true);
});

test("fuzzyMatch supports subsequence matches", () => {
    assert.equal(fuzzyMatch("GitHub Pull Request", "gpr").match, true);
});

test("fuzzyMatch rejects non-matching queries", () => {
    assert.equal(fuzzyMatch("GitHub Pull Request", "xyz").match, false);
});

test("filterItems returns all items for a blank query", () => {
    const items = [{ title: "First" }, { title: "Second" }];

    const result = filterItems(items, "   ");

    assert.deepEqual(result, items);
    assert.notEqual(result, items);
});

test("filterItems searches across item fields", () => {
    const items = [
        { title: "Firefox", url: "https://mozilla.org" },
        { title: "GitHub", url: "https://github.com" },
        { desc: "Mozilla Developer Network" },
        { name: "Browser documentation" }
    ];

    assert.deepEqual(filterItems(items, "github"), [items[1]]);
    assert.deepEqual(filterItems(items, "mdn"), [items[2]]);
    assert.deepEqual(filterItems(items, "documentation"), [items[3]]);
});

test("filterItems sorts matches by score", () => {
    const items = [
        { title: "A GitHub project" },
        { title: "GitHub" }
    ];

    const result = filterItems(items, "github");

    assert.deepEqual(result, [items[1], items[0]]);
});

test("resolveTrieKey identifies action leaves", () => {
    const node = {
        g: { action: "go_to_top" }
    };

    assert.deepEqual(resolveTrieKey(node, "g"), {
        type: "action",
        target: node.g
    });
});

test("resolveTrieKey identifies namespace nodes", () => {
    const node = {
        f: {
            b: { action: "open_bookmarks" }
        }
    };

    assert.deepEqual(resolveTrieKey(node, "f"), {
        type: "namespace",
        target: node.f
    });
});

test("resolveTrieKey handles nested sequences", () => {
    const trie = {
        f: {
            b: { action: "open_bookmarks" }
        }
    };

    const first = resolveTrieKey(trie, "f");
    assert.equal(first.type, "namespace");

    const second = resolveTrieKey(first.target, "b");
    assert.equal(second.type, "action");
    assert.equal(second.target.action, "open_bookmarks");
});

test("resolveTrieKey rejects invalid keys", () => {
    assert.deepEqual(resolveTrieKey({ g: { action: "go" } }, "x"), {
        type: "invalid",
        target: null
    });
});

test("resolveTrieKey handles a null trie node", () => {
    assert.deepEqual(resolveTrieKey(null, "g"), {
        type: "invalid",
        target: null
    });
});
