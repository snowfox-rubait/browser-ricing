// Firefox Neovim Environment: Command Mode Prompt (':')
// Handles command line input, fuzzy completion, and command history (AT-16, AT-17, AT-18).

window.NeovimCommandPrompt = {
    host: null,
    shadow: null,
    isOpen: false,
    history: [],
    historyIndex: -1,
    currentInputVal: "",

    open(initialText = "") {
        if (this.isOpen) this.close();
        this.isOpen = true;
        this.historyIndex = -1;

        const c = NeovimSettings.catppuccin;

        this.host = document.createElement("div");
        this.host.id = "neovim-cmdprompt-host";
        this.host.style.cssText = "all: initial; position: fixed; bottom: 0; left: 0; right: 0; z-index: 2147483647; pointer-events: auto;";
        this.shadow = this.host.attachShadow({ mode: "closed" });

        this.shadow.innerHTML = `
            <style>
                * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'JetBrains Mono', 'Fira Code', monospace; }
                .container {
                    background-color: ${c.crust};
                    border-top: 2px solid ${c.mauve};
                    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.75);
                    display: flex;
                    flex-direction: column;
                }
                .completion-box {
                    max-height: 180px;
                    overflow-y: auto;
                    background-color: ${c.mantle};
                    border-bottom: 1px solid ${c.surface0};
                    list-style: none;
                    display: none;
                }
                .completion-item {
                    padding: 6px 14px;
                    display: flex;
                    align-items: center;
                    font-size: 12px;
                    color: ${c.text};
                    cursor: pointer;
                }
                .completion-item.active {
                    background-color: ${c.surface0};
                    color: ${c.mauve};
                    font-weight: bold;
                }
                .comp-name { width: 120px; font-weight: bold; color: ${c.blue}; }
                .comp-desc { color: ${c.overlay1}; font-size: 11px; }
                .input-row {
                    display: flex;
                    align-items: center;
                    padding: 8px 14px;
                }
                .prompt {
                    color: ${c.mauve};
                    font-size: 15px;
                    font-weight: bold;
                    margin-right: 10px;
                }
                input {
                    flex: 1;
                    background: transparent;
                    border: none;
                    outline: none;
                    color: ${c.text};
                    font-size: 14px;
                    font-family: inherit;
                }
            </style>
            <div class="container">
                <ul id="cmd-completions" class="completion-box"></ul>
                <div class="input-row">
                    <span class="prompt">:</span>
                    <input id="cmd-input" type="text" autocomplete="off" spellcheck="false" />
                </div>
            </div>
        `;

        document.documentElement.appendChild(this.host);
        const inputEl = this.shadow.getElementById("cmd-input");
        inputEl.value = initialText;
        inputEl.focus();

        inputEl.addEventListener("input", () => {
            this.updateCompletions(inputEl.value);
        });

        inputEl.addEventListener("keydown", (e) => {
            this.handleKey(e, inputEl);
        });
    },

    updateCompletions(text) {
        const compBox = this.shadow.getElementById("cmd-completions");
        text = text.trim();
        if (!text || text.includes(" ")) {
            compBox.style.display = "none";
            return;
        }

        const matches = NeovimCommands.filter(c => 
            c.name.startsWith(text.toLowerCase()) || c.aliases.some(a => a.startsWith(text.toLowerCase()))
        );

        if (matches.length === 0) {
            compBox.style.display = "none";
            return;
        }

        compBox.innerHTML = "";
        compBox.style.display = "block";
        matches.slice(0, 6).forEach((cmd, idx) => {
            const li = document.createElement("li");
            li.className = `completion-item ${idx === 0 ? "active" : ""}`;
            li.innerHTML = `
                <span class="comp-name">${cmd.name}</span>
                <span class="comp-desc">${cmd.desc}</span>
            `;
            li.addEventListener("click", () => {
                const inputEl = this.shadow.getElementById("cmd-input");
                inputEl.value = cmd.name + " ";
                inputEl.focus();
                compBox.style.display = "none";
            });
            compBox.appendChild(li);
        });
    },

    handleKey(e, inputEl) {
        if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            this.close();
            return;
        }

        if (e.key === "Tab") {
            e.preventDefault();
            e.stopPropagation();
            const compBox = this.shadow.getElementById("cmd-completions");
            const active = compBox.querySelector(".completion-item.active");
            if (active) {
                const name = active.querySelector(".comp-name").textContent;
                inputEl.value = name + " ";
                compBox.style.display = "none";
            }
            return;
        }

        if (e.key === "ArrowUp") {
            e.preventDefault();
            if (this.history.length > 0) {
                if (this.historyIndex === -1) {
                    this.currentInputVal = inputEl.value;
                    this.historyIndex = this.history.length - 1;
                } else if (this.historyIndex > 0) {
                    this.historyIndex--;
                }
                inputEl.value = this.history[this.historyIndex];
            }
            return;
        }

        if (e.key === "ArrowDown") {
            e.preventDefault();
            if (this.historyIndex !== -1) {
                if (this.historyIndex < this.history.length - 1) {
                    this.historyIndex++;
                    inputEl.value = this.history[this.historyIndex];
                } else {
                    this.historyIndex = -1;
                    inputEl.value = this.currentInputVal;
                }
            }
            return;
        }

        if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            const val = inputEl.value.trim();
            this.close();
            if (val) {
                this.history.push(val);
                this.execute(val);
            }
        }
    },

    async execute(cmdStr) {
        console.log("[CommandPrompt] Executing :", cmdStr);
        const res = await browser.runtime.sendMessage({
            type: "EXECUTE_COMMAND",
            cmd: cmdStr
        });

        if (!res.success) {
            NeovimNotify.show(res.error || "Command execution failed", "error");
        } else {
            if (res.triggerPicker) {
                NeovimModeManager.dispatchAction(res.triggerPicker);
            } else if (res.message) {
                NeovimNotify.show(res.message, "info");
            } else if (cmdStr.startsWith("b ") || cmdStr === "ls" || cmdStr === "buffers") {
                NeovimModeManager.dispatchAction("PICKER_BUFFERS");
            } else if (cmdStr === "hist" || cmdStr === "history") {
                NeovimModeManager.dispatchAction("PICKER_HISTORY");
            } else if (cmdStr === "bm" || cmdStr === "bookmarks") {
                NeovimModeManager.dispatchAction("PICKER_BOOKMARKS");
            } else if (cmdStr === "dl" || cmdStr === "downloads") {
                NeovimModeManager.dispatchAction("PICKER_DOWNLOADS");
            } else if (cmdStr === "sysinfo" || cmdStr === "info") {
                NeovimModeManager.dispatchAction("SHOW_SYSTEM_INFO");
            } else if (cmdStr === "theme" || cmdStr === "colorscheme" || cmdStr === "colors") {
                NeovimModeManager.dispatchAction("PICKER_THEMES");
            }
        }
    },

    close() {
        if (this.host && this.host.parentNode) {
            this.host.parentNode.removeChild(this.host);
        }
        this.host = null;
        this.shadow = null;
        this.isOpen = false;
        window.focus();
        if (window.NeovimModeManager) {
            window.NeovimModeManager.setMode("NORMAL");
        }
    }
};
