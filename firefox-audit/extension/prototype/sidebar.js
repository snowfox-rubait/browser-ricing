async function renderBuffers() {
    const tabs = await browser.tabs.query({ currentWindow: true });
    const list = document.getElementById("buffer-list");
    const count = document.getElementById("tab-count");
    count.textContent = `${tabs.length} buffers`;
    list.innerHTML = "";

    tabs.forEach((tab, idx) => {
        const li = document.createElement("li");
        li.className = `buffer-item ${tab.active ? "active" : ""}`;
        li.innerHTML = `
            <span class="buffer-idx">[${idx + 1}]</span>
            <span class="buffer-title" title="${tab.title} (${tab.url})">${tab.title || "New Tab"}</span>
            ${tab.hidden ? '<span class="hidden-badge">HIDDEN</span>' : ''}
            <span class="buffer-close" title="Close buffer">✕</span>
        `;

        li.addEventListener("click", (e) => {
            if (e.target.classList.contains("buffer-close")) {
                browser.tabs.remove(tab.id);
            } else {
                browser.tabs.update(tab.id, { active: true });
            }
        });

        list.appendChild(li);
    });
}

// React to tab lifecycle events in real time
browser.tabs.onCreated.addListener(renderBuffers);
browser.tabs.onRemoved.addListener(renderBuffers);
browser.tabs.onUpdated.addListener(renderBuffers);
browser.tabs.onActivated.addListener(renderBuffers);

document.addEventListener("DOMContentLoaded", renderBuffers);
