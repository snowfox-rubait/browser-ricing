// Firefox Neovim Environment: High-Performance Link Hint Engine (AT-04, AT-05, AT-06)
window.NeovimHints = {
    HINT_CHARS: "asdfghjklqwertyuiopzxcvbnm",
    activeHints: [],
    currentQuery: "",
    host: null,

    generateLabels(count) {
        const labels = [];
        const chars = this.HINT_CHARS;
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
    },

    activate() {
        this.clear();
        this.currentQuery = "";

        const c = NeovimSettings.catppuccin;

        // Container overlay
        this.host = document.createElement("div");
        this.host.id = "neovim-hints-overlay";
        this.host.style.cssText = "all: initial; position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 2147483647; pointer-events: none;";
        document.documentElement.appendChild(this.host);

        // Find interactive elements
        const elements = Array.from(document.querySelectorAll("a, button, input, select, textarea, [role=button], [role=link], [tabindex], [onclick], [contenteditable='true']"));
        const vW = window.innerWidth;
        const vH = window.innerHeight;

        const visibleTargets = [];
        for (let i = 0; i < elements.length; i++) {
            const el = elements[i];
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0 && rect.top >= -10 && rect.top <= vH && rect.left >= -10 && rect.left <= vW) {
                const style = window.getComputedStyle(el);
                if (style.visibility !== "hidden" && style.display !== "none" && style.opacity !== "0") {
                    visibleTargets.push({ el, rect });
                }
            }
        }

        const labels = this.generateLabels(visibleTargets.length);

        for (let i = 0; i < visibleTargets.length; i++) {
            const { el, rect } = visibleTargets[i];
            const label = labels[i];

            const marker = document.createElement("div");
            marker.style.cssText = `
                position: absolute;
                top: ${rect.top + window.scrollY}px;
                left: ${rect.left + window.scrollX}px;
                background-color: ${c.yellow};
                color: ${c.crust};
                border: 1px solid ${c.peach};
                border-radius: 2px;
                padding: 1px 3px;
                font-family: 'JetBrains Mono', monospace;
                font-size: 11px;
                font-weight: 800;
                line-height: 11px;
                text-transform: uppercase;
                box-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
                pointer-events: none;
                z-index: 2147483647;
            `;
            marker.textContent = label;
            this.host.appendChild(marker);

            this.activeHints.push({
                label,
                element: el,
                marker
            });
        }
    },

    handleKey(char) {
        this.currentQuery += char.toLowerCase();
        const matches = this.activeHints.filter(h => h.label.startsWith(this.currentQuery));

        if (matches.length === 1 && matches[0].label === this.currentQuery) {
            // Found exact unique match!
            const target = matches[0].element;
            this.clear();
            NeovimModeManager.setMode("NORMAL");
            target.click();

            // If target is text field, switch to INSERT
            const tag = target.tagName ? target.tagName.toLowerCase() : "";
            if (tag === "input" || tag === "textarea" || target.isContentEditable) {
                target.focus();
                NeovimModeManager.setMode("INSERT");
            }
            return true;
        } else if (matches.length === 0) {
            // No matches, exit
            this.clear();
            NeovimModeManager.setMode("NORMAL");
            return false;
        }

        // Highlight matching subset
        for (const h of this.activeHints) {
            if (h.label.startsWith(this.currentQuery)) {
                h.marker.style.backgroundColor = NeovimSettings.catppuccin.green;
            } else {
                h.marker.style.opacity = "0.2";
            }
        }
        return true;
    },

    clear() {
        if (this.host && this.host.parentNode) {
            this.host.parentNode.removeChild(this.host);
        }
        this.host = null;
        this.activeHints = [];
        this.currentQuery = "";
    }
};
