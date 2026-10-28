// Firefox Neovim Environment: Command Metadata Definitions
window.NeovimCommands = [
    { name: "tabnew", aliases: ["tnew", "e", "open"], desc: "Create a new buffer/tab", action: "CREATE_BUFFER" },
    { name: "tabclose", aliases: ["bd", "bdelete", "q"], desc: "Close current buffer", action: "CLOSE_BUFFER" },
    { name: "tabnext", aliases: ["bn", "bnext"], desc: "Switch to next buffer", action: "NEXT_BUFFER" },
    { name: "tabprevious", aliases: ["bp", "bprev"], desc: "Switch to previous buffer", action: "PREV_BUFFER" },
    { name: "tabduplicate", aliases: ["dup"], desc: "Duplicate current buffer", action: "DUPLICATE_BUFFER" },
    { name: "tabrestore", aliases: ["restore", "undo", "u"], desc: "Reopen last closed buffer", action: "RESTORE_BUFFER" },
    { name: "tabhide", aliases: ["hide"], desc: "Hide background buffer from view", action: "HIDE_BUFFER" },
    { name: "back", aliases: ["ba"], desc: "Navigate back in history", action: "NAVIGATE_BACK" },
    { name: "forward", aliases: ["fo", "fwd"], desc: "Navigate forward in history", action: "NAVIGATE_FORWARD" },
    { name: "pin", aliases: ["togglepin"], desc: "Toggle pin state of current buffer", action: "TOGGLE_PIN_BUFFER" },
    { name: "mute", aliases: ["togglemute"], desc: "Toggle audio mute of current buffer", action: "TOGGLE_MUTE_BUFFER" },
    { name: "download", aliases: ["dlurl"], desc: "Download target URL or file", action: "DOWNLOAD_URL" },
    { name: "containers", aliases: ["context"], desc: "Container tabs picker", action: "PICKER_CONTAINERS" },
    { name: "reload", aliases: ["r"], desc: "Reload buffer", action: "RELOAD_BUFFER" },
    { name: "buffers", aliases: ["ls", "b"], desc: "Open buffer picker", action: "PICKER_BUFFERS" },
    { name: "history", aliases: ["hist"], desc: "Open history picker", action: "PICKER_HISTORY" },
    { name: "bookmarks", aliases: ["bm"], desc: "Open bookmarks picker", action: "PICKER_BOOKMARKS" },
    { name: "downloads", aliases: ["dl"], desc: "Open downloads picker", action: "PICKER_DOWNLOADS" },
    { name: "sysinfo", aliases: ["info"], desc: "Display Linux host system metadata", action: "SYSINFO" },
    { name: "colorscheme", aliases: ["theme", "colors"], desc: "Select or switch Omarchy desktop theme", action: "PICKER_THEMES" },
    { name: "help", aliases: ["h"], desc: "Open which-key help guide", action: "WHICH_KEY" }
];
