// Firefox Neovim Environment: NewTab Controller
(function() {
    function updateThemeUI(theme) {
        if (!theme) return;
        const badge = document.getElementById("theme-badge");
        if (badge) {
            badge.textContent = `${theme.name} (${theme.mode || "dark"})`;
        }
    }

    function initTheme() {
        if (typeof browser === "undefined") return;

        if (browser.runtime && browser.runtime.sendMessage) {
            browser.runtime.sendMessage({ type: "GET_THEME" }).then(res => {
                const theme = (res && res.theme) ? res.theme : res;
                if (theme && theme.palette) {
                    if (window.NeovimSettings && NeovimSettings.applyTheme) {
                        NeovimSettings.applyTheme(theme);
                    }
                    updateThemeUI(theme);
                }
            }).catch(() => {});
        }

        if (browser.storage && browser.storage.local) {
            browser.storage.local.get("omarchyTheme").then(res => {
                if (res && res.omarchyTheme) {
                    if (window.NeovimSettings && NeovimSettings.applyTheme) {
                        NeovimSettings.applyTheme(res.omarchyTheme);
                    }
                    updateThemeUI(res.omarchyTheme);
                }
            }).catch(() => {});
        }

        if (browser.runtime && browser.runtime.onMessage) {
            browser.runtime.onMessage.addListener((msg) => {
                if (msg.action === "THEME_CHANGED" && msg.theme) {
                    if (window.NeovimSettings && NeovimSettings.applyTheme) {
                        NeovimSettings.applyTheme(msg.theme);
                    }
                    updateThemeUI(msg.theme);
                }
            });
        }
    }

    function ensurePageFocus() {
        if (document.body) {
            document.body.tabIndex = 0;
            document.body.focus();
        }
        window.focus();
        window.scrollTo(0, 0);
    }



    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            initTheme();
            setupInput();
            ensurePageFocus();
        });
    } else {
        initTheme();
        setupInput();
        ensurePageFocus();
    }
    window.addEventListener("load", ensurePageFocus);


    function setupInput() {
        const quickInput = document.getElementById("quick-input");
        if (!quickInput) return;
        quickInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                const val = quickInput.value.trim();
                if (!val) return;
                if (/^[a-zA-Z]+:\/\//.test(val) || val.includes(".com") || val.includes(".org") || val.includes(".io") || val.includes(".net")) {
                    window.location.href = /^[a-zA-Z]+:\/\//.test(val) ? val : "https://" + val;
                } else {
                    window.location.href = (window.NeovimSettings ? NeovimSettings.defaultSearchEngine : "https://duckduckgo.com/?q=") + encodeURIComponent(val);
                }
            }
        });
    }
})();
