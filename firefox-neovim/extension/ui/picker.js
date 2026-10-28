// Firefox Neovim Environment: Universal Transient Picker (Snacks / Telescope model)
// Uses Closed Shadow DOM to ensure zero style leakage from or to the host webpage.

window.NeovimPicker = {
    host: null,
    shadow: null,
    isOpen: false,
    items: [],
    filtered: [],
    selectedIndex: 0,
    onSelectCallback: null,

    fuzzyMatch(text, query) {
        if (!query) return { match: true, score: 0 };
        text = text.toLowerCase();
        query = query.toLowerCase();

        // Exact substring match gives highest priority
        const subIdx = text.indexOf(query);
        if (subIdx !== -1) {
            return { match: true, score: 1000 - subIdx };
        }

        // Subsequence match
        let qIdx = 0;
        let score = 0;
        for (let i = 0; i < text.length && qIdx < query.length; i++) {
            if (text[i] === query[qIdx]) {
                score += (text[i - 1] === " " || text[i - 1] === "/" || text[i - 1] === "-") ? 20 : 5;
                qIdx++;
            }
        }
        return { match: qIdx === query.length, score };
    },

    open({ title = "Picker", items = [], placeholder = "Type to filter...", onSelect }) {
        if (this.isOpen) this.close();
        this.isOpen = true;
        this.items = items;
        this.filtered = [...items];
        this.selectedIndex = 0;
        this.onSelectCallback = onSelect;

        const c = NeovimSettings.catppuccin;

        // Create container host
        this.host = document.createElement("div");
        this.host.id = "neovim-picker-host";
        this.host.style.cssText = "all: initial; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: 2147483647; display: flex; justify-content: center; align-items: flex-start; padding-top: 10vh; pointer-events: auto; background: rgba(17, 17, 27, 0.45);";
        this.shadow = this.host.attachShadow({ mode: "closed" });

        // Build HTML & Stylesheet inside Shadow DOM
        this.shadow.innerHTML = `
            <style>
                * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'JetBrains Mono', 'Fira Code', monospace; }
                .picker-box {
                    width: 680px;
                    max-width: 90vw;
                    background-color: ${c.mantle};
                    border: 1px solid ${c.surface1};
                    border-radius: 6px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.85);
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }
                .header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 8px 14px;
                    background-color: ${c.crust};
                    border-bottom: 1px solid ${c.surface0};
                    font-size: 11px;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    color: ${c.subtext0};
                }
                .title-badge {
                    background-color: ${c.surface0};
                    color: ${c.mauve};
                    font-weight: bold;
                    padding: 2px 6px;
                    border-radius: 3px;
                }
                .input-row {
                    display: flex;
                    align-items: center;
                    padding: 10px 14px;
                    background-color: ${c.base};
                    border-bottom: 1px solid ${c.surface0};
                }
                .prompt {
                    color: ${c.mauve};
                    font-weight: bold;
                    margin-right: 10px;
                    font-size: 15px;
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
                .list {
                    max-height: 380px;
                    overflow-y: auto;
                    padding: 4px 0;
                    list-style: none;
                }
                .item {
                    display: flex;
                    align-items: center;
                    padding: 7px 14px;
                    cursor: pointer;
                    font-size: 13px;
                    color: ${c.text};
                    border-left: 3px solid transparent;
                }
                .item.active {
                    background-color: ${c.surface0};
                    border-left-color: ${c.mauve};
                    color: ${c.lavender};
                    font-weight: 600;
                }
                .item-idx {
                    color: ${c.overlay0};
                    font-size: 11px;
                    width: 28px;
                    flex-shrink: 0;
                }
                .item-main {
                    flex: 1;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .item-sub {
                    font-size: 11px;
                    color: ${c.overlay1};
                    margin-left: 12px;
                    max-width: 260px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .badge {
                    font-size: 10px;
                    background: ${c.surface1};
                    color: ${c.peach};
                    padding: 1px 4px;
                    border-radius: 2px;
                    margin-left: 8px;
                }
                .empty {
                    padding: 20px;
                    text-align: center;
                    color: ${c.overlay0};
                    font-size: 13px;
                }
            </style>
            <div class="picker-box">
                <div class="header">
                    <span class="title-badge">${title}</span>
                    <span id="counter">0 items</span>
                </div>
                <div class="input-row">
                    <span class="prompt">></span>
                    <input id="picker-input" type="text" placeholder="${placeholder}" autocomplete="off" spellcheck="false" />
                </div>
                <ul id="picker-list" class="list"></ul>
            </div>
        `;

        document.documentElement.appendChild(this.host);
        const inputEl = this.shadow.getElementById("picker-input");
        inputEl.focus();

        inputEl.addEventListener("input", () => {
            this.filter(inputEl.value);
        });

        this.host.addEventListener("keydown", (e) => {
            this.handleKey(e);
        });

        // Click outside closes picker
        this.host.addEventListener("click", (e) => {
            if (e.target === this.host) {
                this.close();
            }
        });

        this.render();
    },

    filter(query) {
        if (!query.trim()) {
            this.filtered = [...this.items];
        } else {
            const scored = [];
            for (const item of this.items) {
                const targetText = `${item.title || ""} ${item.url || ""} ${item.desc || ""} ${item.name || ""}`;
                const res = this.fuzzyMatch(targetText, query);
                if (res.match) {
                    scored.push({ item, score: res.score });
                }
            }
            scored.sort((a, b) => b.score - a.score);
            this.filtered = scored.map(s => s.item);
        }
        this.selectedIndex = 0;
        this.render();
    },

    render() {
        if (!this.shadow) return;
        const listEl = this.shadow.getElementById("picker-list");
        const counterEl = this.shadow.getElementById("counter");
        counterEl.textContent = `${this.filtered.length} / ${this.items.length}`;

        if (this.filtered.length === 0) {
            listEl.innerHTML = `<li class="empty">No matching items</li>`;
            return;
        }

        listEl.innerHTML = "";
        this.filtered.slice(0, 50).forEach((item, idx) => {
            const li = document.createElement("li");
            li.className = `item ${idx === this.selectedIndex ? "active" : ""}`;
            
            const badge = item.hidden ? `<span class="badge">HIDDEN</span>` : "";
            const sub = item.url || item.desc || "";

            li.innerHTML = `
                <span class="item-idx">${idx + 1}</span>
                <span class="item-main">${item.title || item.name || item.text || "Item"}</span>
                ${badge}
                ${sub ? `<span class="item-sub">${sub}</span>` : ""}
            `;

            li.addEventListener("click", () => {
                this.selectedIndex = idx;
                this.selectCurrent();
            });

            listEl.appendChild(li);
        });

        // Scroll active item into view
        const activeLi = listEl.querySelector(".item.active");
        if (activeLi) activeLi.scrollIntoView({ block: "nearest" });
    },

    handleKey(e) {
        if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            this.close();
            return;
        }

        if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            this.selectCurrent();
            return;
        }

        if (e.key === "ArrowDown" || (e.ctrlKey && (e.key === "j" || e.key === "n"))) {
            e.preventDefault();
            e.stopPropagation();
            if (this.filtered.length > 0) {
                this.selectedIndex = (this.selectedIndex + 1) % Math.min(this.filtered.length, 50);
                this.render();
            }
            return;
        }

        if (e.key === "ArrowUp" || (e.ctrlKey && (e.key === "k" || e.key === "p"))) {
            e.preventDefault();
            e.stopPropagation();
            if (this.filtered.length > 0) {
                this.selectedIndex = (this.selectedIndex - 1 + Math.min(this.filtered.length, 50)) % Math.min(this.filtered.length, 50);
                this.render();
            }
            return;
        }
    },

    selectCurrent() {
        const item = this.filtered[this.selectedIndex];
        const cb = this.onSelectCallback;
        this.close();
        if (item && cb) {
            cb(item);
        }
    },

    close() {
        if (this.host && this.host.parentNode) {
            this.host.parentNode.removeChild(this.host);
        }
        this.host = null;
        this.shadow = null;
        this.isOpen = false;
        this.items = [];
        this.filtered = [];
        // Return focus to page document
        window.focus();
        if (window.NeovimModeManager) {
            window.NeovimModeManager.setMode("NORMAL");
        }
    }
};
