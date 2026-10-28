// Neovim Modal Content Script Prototype

(function () {
    if (window.__neovim_audit_injected) return;
    window.__neovim_audit_injected = true;

    const MODES = {
        NORMAL: "NORMAL",
        INSERT: "INSERT",
        VISUAL: "VISUAL",
        HINT: "HINT",
        COMMAND: "COMMAND"
    };

    let currentMode = MODES.NORMAL;
    let keyBuffer = "";
    let bufferTimer = null;
    let activeHints = [];
    let hintQuery = "";

    // DOM Elements
    let statusline = null;
    let cmdBar = null;
    let cmdInput = null;

    function initUI() {
        if (!document.body) return;

        // Create Statusline
        statusline = document.createElement("div");
        statusline.id = "neovim-statusline";
        updateStatusline();
        document.body.appendChild(statusline);

        // Create Command Bar (initially hidden)
        cmdBar = document.createElement("div");
        cmdBar.id = "neovim-cmdbar-container";
        cmdBar.style.display = "none";
        cmdBar.innerHTML = `
            <span id="neovim-cmdbar-prompt">:</span>
            <input id="neovim-cmdbar-input" type="text" autocomplete="off" spellcheck="false" />
        `;
        document.body.appendChild(cmdBar);
        cmdInput = cmdBar.querySelector("#neovim-cmdbar-input");

        cmdInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                executeCommand(cmdInput.value);
                closeCommandBar();
            } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                closeCommandBar();
            }
        });
    }

    function setMode(newMode) {
        currentMode = newMode;
        updateStatusline();
        if (newMode !== MODES.HINT) {
            clearHints();
        }
    }

    function updateStatusline() {
        if (!statusline) return;
        const badgeClass = `mode-${currentMode.toLowerCase()}`;
        statusline.innerHTML = `
            <span class="mode-badge ${badgeClass}">${currentMode}</span>
            <span>${window.location.hostname || "local"}</span>
            <span style="margin-left: auto; color: #6c7086;">${keyBuffer ? `[${keyBuffer}]` : ""}</span>
        `;
    }

    function isInputElement(el) {
        if (!el) return false;
        const tag = el.tagName ? el.tagName.toLowerCase() : "";
        return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
    }

    function openCommandBar(initialText = "") {
        setMode(MODES.COMMAND);
        cmdBar.style.display = "flex";
        cmdInput.value = initialText;
        cmdInput.focus();
    }

    function closeCommandBar() {
        cmdBar.style.display = "none";
        cmdInput.blur();
        setMode(MODES.NORMAL);
    }

    async function executeCommand(cmdStr) {
        cmdStr = cmdStr.trim();
        if (!cmdStr) return;
        const parts = cmdStr.split(/\s+/);
        const cmd = parts[0];
        const arg = parts.slice(1).join(" ");

        console.log(`[Command] Executing :${cmd}`, arg);

        if (cmd === "q" || cmd === "bd" || cmd === "close") {
            await browser.runtime.sendMessage({ type: "CLOSE_CURRENT_TAB" });
        } else if (cmd === "tabnew" || cmd === "e" || cmd === "open") {
            await browser.runtime.sendMessage({ type: "NEW_TAB", url: arg || "about:blank" });
        } else if (cmd === "b" || cmd === "buffer") {
            const idx = parseInt(arg, 10);
            if (!isNaN(idx)) {
                await browser.runtime.sendMessage({ type: "SWITCH_BUFFER", index: idx });
            }
        } else if (cmd === "hide") {
            const res = await browser.runtime.sendMessage({ type: "TEST_TAB_HIDE" });
            alert(`Tab Hide Test Result: ${JSON.stringify(res)}`);
        } else if (cmd === "ls" || cmd === "buffers") {
            const res = await browser.runtime.sendMessage({ type: "QUERY_BUFFERS" });
            console.log("Active Buffers:", res.tabs);
            alert(`Buffers:\n` + res.tabs.map(t => `[${t.index}] ${t.title} (${t.url})`).join("\n"));
        } else {
            console.warn("Unknown command:", cmd);
        }
    }

    // Link Hint Mode Implementation
    const HINT_CHARS = "asdfghjklqwertyuiopzxcvbnm";

    function generateHintLabels(count) {
        const labels = [];
        for (let i = 0; i < count; i++) {
            let label = "";
            let num = i;
            do {
                label = HINT_CHARS[num % HINT_CHARS.length] + label;
                num = Math.floor(num / HINT_CHARS.length) - 1;
            } while (num >= 0);
            labels.push(label);
        }
        return labels;
    }

    function activateHintMode() {
        setMode(MODES.HINT);
        hintQuery = "";
        clearHints();

        // Query clickable elements
        const elements = Array.from(document.querySelectorAll("a, button, input, select, textarea, [role=button], [tabindex]"));
        const visibleElements = elements.filter(el => {
            const rect = el.getBoundingClientRect();
            return (
                rect.width > 0 &&
                rect.height > 0 &&
                rect.top >= 0 &&
                rect.top <= window.innerHeight &&
                rect.left >= 0 &&
                rect.left <= window.innerWidth &&
                window.getComputedStyle(el).visibility !== "hidden" &&
                window.getComputedStyle(el).display !== "none"
            );
        });

        const labels = generateHintLabels(visibleElements.length);

        visibleElements.forEach((el, idx) => {
            const rect = el.getBoundingClientRect();
            const marker = document.createElement("div");
            marker.className = "neovim-hint-marker";
            marker.textContent = labels[idx];
            marker.style.top = `${rect.top + window.scrollY}px`;
            marker.style.left = `${rect.left + window.scrollX}px`;
            document.body.appendChild(marker);

            activeHints.push({
                label: labels[idx],
                element: el,
                marker: marker
            });
        });
    }

    function handleHintKey(key) {
        hintQuery += key.toLowerCase();
        const matched = activeHints.filter(h => h.label.startsWith(hintQuery));

        if (matched.length === 1 && matched[0].label === hintQuery) {
            // Found exact match! Click element
            const target = matched[0].element;
            clearHints();
            setMode(MODES.NORMAL);
            target.click();
            if (isInputElement(target)) {
                target.focus();
                setMode(MODES.INSERT);
            }
        } else if (matched.length === 0) {
            // No match
            clearHints();
            setMode(MODES.NORMAL);
        }
    }

    function clearHints() {
        activeHints.forEach(h => {
            if (h.marker && h.marker.parentNode) {
                h.marker.parentNode.removeChild(h.marker);
            }
        });
        activeHints = [];
        hintQuery = "";
    }

    // Modal Keyboard Dispatcher (Capture Phase)
    window.addEventListener("keydown", (e) => {
        // Mode: INSERT
        if (currentMode === MODES.INSERT) {
            if (e.key === "Escape" || (e.ctrlKey && e.key === "[")) {
                e.preventDefault();
                e.stopPropagation();
                if (document.activeElement) document.activeElement.blur();
                setMode(MODES.NORMAL);
            }
            return; // Allow native typing in insert mode
        }

        // Mode: HINT
        if (currentMode === MODES.HINT) {
            e.preventDefault();
            e.stopPropagation();
            if (e.key === "Escape") {
                clearHints();
                setMode(MODES.NORMAL);
            } else if (e.key.length === 1) {
                handleHintKey(e.key);
            }
            return;
        }

        // Mode: COMMAND
        if (currentMode === MODES.COMMAND) {
            // Handled by cmdInput listener
            return;
        }

        // Mode: NORMAL
        if (currentMode === MODES.NORMAL) {
            // If user clicked into an input without entering insert mode explicitly
            if (isInputElement(document.activeElement) && e.key !== "Escape") {
                setMode(MODES.INSERT);
                return;
            }

            // Normal mode single-key commands
            if (e.key === "i") {
                e.preventDefault();
                e.stopPropagation();
                setMode(MODES.INSERT);
                return;
            }

            if (e.key === ":") {
                e.preventDefault();
                e.stopPropagation();
                openCommandBar();
                return;
            }

            if (e.key === "f") {
                e.preventDefault();
                e.stopPropagation();
                activateHintMode();
                return;
            }

            if (e.key === "j") {
                e.preventDefault();
                window.scrollBy({ top: 60, behavior: "smooth" });
                return;
            }

            if (e.key === "k") {
                e.preventDefault();
                window.scrollBy({ top: -60, behavior: "smooth" });
                return;
            }

            if (e.key === "d" && !keyBuffer) {
                // Could be half-page or 'dd'
                keyBuffer = "d";
                updateStatusline();
                clearTimeout(bufferTimer);
                bufferTimer = setTimeout(() => {
                    if (keyBuffer === "d") {
                        window.scrollBy({ top: window.innerHeight / 2, behavior: "smooth" });
                        keyBuffer = "";
                        updateStatusline();
                    }
                }, 250);
                return;
            }

            if (e.key === "u") {
                e.preventDefault();
                window.scrollBy({ top: -window.innerHeight / 2, behavior: "smooth" });
                return;
            }

            if (e.key === "G") {
                e.preventDefault();
                window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
                return;
            }

            // Multi-key sequences
            if (keyBuffer === "g") {
                clearTimeout(bufferTimer);
                if (e.key === "g") {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                } else if (e.key === "t") {
                    e.preventDefault();
                    browser.runtime.sendMessage({ type: "NAVIGATE_TAB", direction: "next" });
                } else if (e.key === "T") {
                    e.preventDefault();
                    browser.runtime.sendMessage({ type: "NAVIGATE_TAB", direction: "prev" });
                }
                keyBuffer = "";
                updateStatusline();
                return;
            }

            if (keyBuffer === "d") {
                clearTimeout(bufferTimer);
                if (e.key === "d") {
                    e.preventDefault();
                    browser.runtime.sendMessage({ type: "CLOSE_CURRENT_TAB" });
                }
                keyBuffer = "";
                updateStatusline();
                return;
            }

            if (keyBuffer === "y") {
                clearTimeout(bufferTimer);
                if (e.key === "y") {
                    e.preventDefault();
                    navigator.clipboard.writeText(window.location.href);
                    console.log("Yanked URL to clipboard:", window.location.href);
                }
                keyBuffer = "";
                updateStatusline();
                return;
            }

            if (e.key === "g" || e.key === "y") {
                keyBuffer = e.key;
                updateStatusline();
                clearTimeout(bufferTimer);
                bufferTimer = setTimeout(() => {
                    keyBuffer = "";
                    updateStatusline();
                }, 1000);
            }
        }
    }, true); // true = CAPTURE PHASE!

    // Auto-switch to INSERT mode on input focus
    window.addEventListener("focusin", (e) => {
        if (isInputElement(e.target)) {
            setMode(MODES.INSERT);
        }
    }, true);

    window.addEventListener("focusout", (e) => {
        if (isInputElement(e.target) && currentMode === MODES.INSERT) {
            setMode(MODES.NORMAL);
        }
    }, true);

    // Initialize UI on load
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initUI);
    } else {
        initUI();
    }
})();
