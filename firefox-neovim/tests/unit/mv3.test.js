const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const extensionDir = path.join(__dirname, "..", "..", "extension");
const manifest = JSON.parse(
    fs.readFileSync(path.join(extensionDir, "manifest.json"), "utf8")
);

test("manifest is MV3 with scripting permission and host permissions split out", () => {
    assert.equal(manifest.manifest_version, 3);
    assert.ok(manifest.permissions.includes("scripting"));
    assert.ok(!manifest.permissions.includes("<all_urls>"));
    assert.deepEqual(manifest.host_permissions, ["<all_urls>"]);
});

function loadDispatcher() {
    const calls = [];
    const history = { backCalls: 0, forwardCalls: 0 };
    const window = {
        history: {
            back() { history.backCalls += 1; },
            forward() { history.forwardCalls += 1; }
        }
    };
    const browser = {
        scripting: {
            async executeScript(details) {
                calls.push(details);
                return [{ result: undefined }];
            }
        },
        tabs: {
            executeScript() {
                throw new Error("tabs.executeScript must not be used in MV3");
            }
        }
    };
    const context = {
        window,
        browser,
        console: { log() {}, error() {} }
    };
    vm.createContext(context);
    const commandsSource = fs.readFileSync(
        path.join(extensionDir, "background", "commands.js"),
        "utf8"
    );
    vm.runInContext(commandsSource, context);
    return { dispatcher: window.NeovimCommandDispatcher, calls, history };
}

test("history back uses scripting.executeScript on the sender tab", async () => {
    const { dispatcher, calls, history } = loadDispatcher();

    const result = await dispatcher.execute("back", { id: 42 });

    assert.equal(result.success, true);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].target.tabId, 42);
    assert.equal(typeof calls[0].func, "function");
    calls[0].func();
    assert.equal(history.backCalls, 1);
});

test("history forward uses scripting.executeScript on the sender tab", async () => {
    const { dispatcher, calls, history } = loadDispatcher();

    const result = await dispatcher.execute("forward", { id: 7 });

    assert.equal(result.success, true);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].target.tabId, 7);
    assert.equal(typeof calls[0].func, "function");
    calls[0].func();
    assert.equal(history.forwardCalls, 1);
});
