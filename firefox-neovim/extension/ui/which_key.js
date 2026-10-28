// Firefox Neovim Environment: Which-Key Discovery Overlay (AT-07 & AT-08)
// Displays available leader namespaces & commands in a transient Catppuccin modal.

window.NeovimWhichKey = {
    host: null,
    shadow: null,
    isOpen: false,
    currentTrieNode: null,
    breadcrumb: ["<leader>"],

    open(trieNode, title = "<leader>") {
        if (this.isOpen) this.close();
        this.isOpen = true;
        this.currentTrieNode = trieNode || NeovimKeymaps.LEADER;
        this.breadcrumb = [title];

        const c = NeovimSettings.catppuccin;

        this.host = document.createElement("div");
        this.host.id = "neovim-whichkey-host";
        this.host.style.cssText = "all: initial; position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 2147483647; pointer-events: auto;";
        this.shadow = this.host.attachShadow({ mode: "closed" });

        this.shadow.innerHTML = `
            <style>
                * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'JetBrains Mono', 'Fira Code', monospace; }
                .panel {
                    min-width: 520px;
                    max-width: 85vw;
                    background-color: ${c.mantle};
                    border: 1px solid ${c.surface1};
                    border-radius: 6px;
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.8);
                    padding: 10px 16px;
                }
                .header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 8px;
                    border-bottom: 1px solid ${c.surface0};
                    padding-bottom: 6px;
                    font-size: 11px;
                    text-transform: uppercase;
                    color: ${c.subtext0};
                }
                .breadcrumb {
                    font-weight: bold;
                    color: ${c.mauve};
                }
                .grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                    gap: 6px 16px;
                }
                .key-row {
                    display: flex;
                    align-items: center;
                    font-size: 12px;
                }
                .key {
                    background-color: ${c.surface0};
                    color: ${c.peach};
                    font-weight: bold;
                    padding: 2px 6px;
                    border-radius: 3px;
                    margin-right: 8px;
                    min-width: 22px;
                    text-align: center;
                }
                .desc {
                    color: ${c.text};
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .namespace {
                    color: ${c.blue};
                    font-weight: 600;
                }
            </style>
            <div class="panel">
                <div class="header">
                    <span class="breadcrumb" id="wk-breadcrumb">Which-Key</span>
                    <span style="color: ${c.overlay0};">Press key or [Esc]</span>
                </div>
                <div class="grid" id="wk-grid"></div>
            </div>
        `;

        document.documentElement.appendChild(this.host);
        this.render();
    },

    render() {
        if (!this.shadow) return;
        const gridEl = this.shadow.getElementById("wk-grid");
        const bcEl = this.shadow.getElementById("wk-breadcrumb");
        bcEl.textContent = this.breadcrumb.join(" ");

        gridEl.innerHTML = "";
        for (const [key, val] of Object.entries(this.currentTrieNode)) {
            if (key === "name") continue;
            const div = document.createElement("div");
            div.className = "key-row";
            
            const isSub = !val.action && typeof val === "object";
            const descText = isSub ? (val.name || key) : (val.desc || val.action);
            const descClass = isSub ? "desc namespace" : "desc";

            div.innerHTML = `
                <span class="key">${key}</span>
                <span class="${descClass}">${descText}</span>
            `;
            gridEl.appendChild(div);
        }
    },

    handleKey(key) {
        if (key === "Escape") {
            this.close();
            return true;
        }

        if (this.currentTrieNode && this.currentTrieNode[key]) {
            const target = this.currentTrieNode[key];
            if (target.action) {
                // Leaf command found! Execute action and ensure mode returns to NORMAL
                const actionToRun = target.action;
                this.close();
                NeovimModeManager.setMode("NORMAL");
                NeovimModeManager.dispatchAction(actionToRun);
                return true;
            } else if (typeof target === "object") {
                // Descend into sub-namespace
                this.currentTrieNode = target;
                this.breadcrumb.push(key);
                this.render();
                return true;
            }
        }

        // Invalid key in which-key resets cleanly (AT-28)
        this.close();
        return false;
    },

    close() {
        if (this.host && this.host.parentNode) {
            this.host.parentNode.removeChild(this.host);
        }
        this.host = null;
        this.shadow = null;
        this.isOpen = false;
        this.currentTrieNode = null;
        if (window.NeovimModeManager && NeovimModeManager.getMode() === "LEADER") {
            NeovimModeManager.setMode("NORMAL");
        }
    }
};
