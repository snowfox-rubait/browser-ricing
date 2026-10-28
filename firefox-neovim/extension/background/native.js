// Firefox Neovim Environment: Background Native Host Communicator
// Interfaces with the python bridge daemon via WebExtension nativeMessaging API.

window.NeovimNativeService = {
    async send(command, params = {}) {
        try {
            console.log(`[NativeService] Sending '${command}' to neovim_bridge`, params);
            const response = await browser.runtime.sendNativeMessage("neovim_bridge", {
                command,
                ...params
            });
            return response;
        } catch (err) {
            console.warn(`[NativeService] Error sending to neovim_bridge:`, err);
            return { status: "error", error: err.message };
        }
    }
};
