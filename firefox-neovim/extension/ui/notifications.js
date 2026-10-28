// Firefox Neovim Environment: Transient Notifications (AT-45)
window.NeovimNotify = {
    show(message, type = "info", durationMs = 2200) {
        let container = document.getElementById("neovim-notification-host");
        if (!container) {
            container = document.createElement("div");
            container.id = "neovim-notification-host";
            container.style.cssText = "position: fixed; bottom: 16px; right: 16px; z-index: 2147483647; pointer-events: none; display: flex; flex-direction: column; gap: 8px;";
            document.documentElement.appendChild(container);
        }

        const toast = document.createElement("div");
        const c = NeovimSettings.catppuccin;
        let borderColor = c.blue;
        let title = "INFO";
        if (type === "error") { borderColor = c.red; title = "ERROR"; }
        else if (type === "warn") { borderColor = c.yellow; title = "WARN"; }
        else if (type === "success") { borderColor = c.green; title = "OK"; }

        toast.style.cssText = `
            background-color: ${c.mantle};
            border: 1px solid ${borderColor};
            border-radius: 4px;
            padding: 8px 14px;
            color: ${c.text};
            font-family: 'JetBrains Mono', monospace;
            font-size: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.6);
            opacity: 0.95;
            transition: opacity 0.15s ease;
        `;
        toast.innerHTML = `<span style="color: ${borderColor}; font-weight: bold; margin-right: 8px;">[${title}]</span>${message}`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            setTimeout(() => {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
            }, 150);
        }, durationMs);
    }
};
