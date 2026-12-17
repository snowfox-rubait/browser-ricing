// Firefox Neovim Environment: Master Capture-Phase Input Dispatcher & Context Engine
// Implements AT-02, AT-03, AT-07, AT-27, AT-28, AT-29, AT-30, AT-31.

(function () {
    if (window.__firefox_neovim_input_initialized) return;
    window.__firefox_neovim_input_initialized = true;

    let pendingCount = "";
    let pendingTrieNode = null;
    let sequenceTimer = null;

    function isInputContext(el) {
        if (!el) el = document.activeElement;
        if (!el) return false;
        const tag = el.tagName ? el.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select") return true;
        if (el.isContentEditable) return true;
        if (typeof el.closest === "function") {
            const editorEl = el.closest(
                '[contenteditable="true"], .monaco-editor, .monaco-mouse-cursor-text, .CodeMirror, .cm-editor, .cm-content, .ace_editor, [role="textbox"], [role="combobox"], [role="searchbox"], .ProseMirror, .ql-editor, .notion-page-content'
            );
            if (editorEl) return true;
        }
        if (document.designMode && document.designMode.toLowerCase() === "on") return true;
        return false;
    }

    function resetSequence() {
        pendingTrieNode = null;
        pendingCount = "";
        clearTimeout(sequenceTimer);
    }

    window.addEventListener("keydown", (e) => {
        // 1. Universal Escape Handling (AT-27)
        if (e.key === "Escape" || (e.ctrlKey && e.key === "[")) {
            e.preventDefault();
            e.stopPropagation();
            resetSequence();
            NeovimModeManager.resetToNormal();
            return;
        }

        // 2. Transients First: Universal Picker Open? Let Picker handle all input!
        if (window.NeovimPicker && NeovimPicker.isOpen) {
            return;
        }

        // 3. Command Prompt Open? Let Command Prompt handle all input!
        if (window.NeovimCommandPrompt && NeovimCommandPrompt.isOpen) {
            return;
        }

        // 4. Which-Key Open? Route key to Which-Key!
        if (window.NeovimWhichKey && NeovimWhichKey.isOpen) {
            e.preventDefault();
            e.stopPropagation();
            NeovimWhichKey.handleKey(e.key);
            return;
        }

        // 5. PASSTHROUGH / IGNORE Mode (Pass all keys directly to website, e.g. YouTube, Figma)
        if (NeovimModeManager.getMode() === "PASSTHROUGH") {
            return; // Allow website native keys directly
        }

        // 6. Active Text Input Context / INSERT Mode (AT-03 & AT-31)
        if (isInputContext(e.target) || NeovimModeManager.getMode() === "INSERT") {
            if (NeovimModeManager.getMode() !== "INSERT") {
                NeovimModeManager.setMode("INSERT");
            }
            return; // Allow native typing completely
        }


        // 6. HINT Mode (AT-04 & AT-05)
        if (NeovimModeManager.getMode() === "HINT") {
            e.preventDefault();
            e.stopPropagation();
            if (e.key.length === 1) {
                NeovimHints.handleKey(e.key);
            }
            return;
        }

        // 7. NORMAL Mode
        const mode = NeovimModeManager.getMode();
        if (mode === "NORMAL") {
            // Check for Leader key trigger (Space bar)
            if (e.key === NeovimSettings.leaderKey && !pendingTrieNode && !pendingCount) {
                e.preventDefault();
                e.stopPropagation();
                NeovimModeManager.setMode("LEADER");
                NeovimWhichKey.open();
                return;
            }

            // Count parsing: digits 0-9 (AT-29)
            if (!pendingTrieNode && /^[0-9]$/.test(e.key)) {
                if (e.key === "0" && !pendingCount) {
                    return;
                }
                e.preventDefault();
                e.stopPropagation();
                pendingCount += e.key;
                clearTimeout(sequenceTimer);
                sequenceTimer = setTimeout(resetSequence, NeovimSettings.keyTimeoutMs);
                return;
            }

            // Key sequence resolution
            const activeNode = pendingTrieNode || NeovimKeymaps.NORMAL;
            const resolution = NeovimPureLogic.resolveTrieKey(activeNode, e.key);
            const target = resolution.target;

            if (resolution.type !== "invalid") {
                e.preventDefault();
                e.stopPropagation();
                clearTimeout(sequenceTimer);

                if (resolution.type === "action") {
                    // Leaf action reached!
                    const countVal = pendingCount ? parseInt(pendingCount, 10) : 1;
                    resetSequence();
                    NeovimModeManager.dispatchAction(target.action, countVal);
                } else if (resolution.type === "namespace") {
                    // Intermediate multi-key node (e.g. 'g' in 'gg', 'y' in 'yy')
                    pendingTrieNode = target;
                    sequenceTimer = setTimeout(resetSequence, NeovimSettings.keyTimeoutMs);
                }
            } else {
                // Unrecognized key in sequence: reset cleanly (AT-28)
                if (pendingTrieNode || pendingCount) {
                    resetSequence();
                }
            }
        }
    }, true); // CAPTURE PHASE!

    // Auto-detect focus on text fields and switch to INSERT
    window.addEventListener("focusin", (e) => {
        if (isInputContext(e.target)) {
            NeovimModeManager.setMode("INSERT");
        }
    }, true);

    window.addEventListener("focusout", (e) => {
        if (isInputContext(e.target) && NeovimModeManager.getMode() === "INSERT") {
            NeovimModeManager.setMode("NORMAL");
        }
    }, true);

    // External message listener (e.g. from background browser.commands)
    browser.runtime.onMessage.addListener((msg) => {
        if (msg.action === "TRIGGER_WHICH_KEY") {
            NeovimModeManager.dispatchAction("WHICH_KEY");
        } else if (msg.action === "TRIGGER_COMMAND_PALETTE") {
            NeovimModeManager.dispatchAction("PICKER_COMMANDS");
        } else if (msg.action === "THEME_CHANGED") {
            if (window.NeovimSettings && NeovimSettings.applyTheme) {
                NeovimSettings.applyTheme(msg.theme);
            }
            if (window.NeovimModeManager) {
                NeovimModeManager.updateStatusBadge();
            }
            if (window.NeovimNotify) {
                NeovimNotify.show(`Omarchy theme: ${msg.theme.name}`, "info", 2000);
            }
        }
    });

    console.log("[Firefox Neovim] Capture-phase input engine loaded");
})();
