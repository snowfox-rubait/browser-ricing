// Firefox Neovim Environment: Keymap Hierarchy & Leader Trie
window.NeovimKeymaps = {
    // Normal mode single keys and direct sequences
    NORMAL: {
        "j": { action: "SCROLL_DOWN", desc: "Scroll down" },
        "k": { action: "SCROLL_UP", desc: "Scroll up" },
        "d": { action: "SCROLL_HALF_PAGE_DOWN", desc: "Half-page down" },
        "u": { action: "SCROLL_HALF_PAGE_UP", desc: "Half-page up" },
        "g": {
            "g": { action: "SCROLL_TOP", desc: "Jump to page top" },
            "t": { action: "NEXT_BUFFER", desc: "Next buffer" },
            "T": { action: "PREV_BUFFER", desc: "Previous buffer" }
        },
        "G": { action: "SCROLL_BOTTOM", desc: "Jump to page bottom" },
        "f": { action: "ENTER_HINT_MODE", desc: "Link hints" },
        "H": { action: "NAVIGATE_BACK", desc: "Back in history" },
        "L": { action: "NAVIGATE_FORWARD", desc: "Forward in history" },
        ":": { action: "ENTER_COMMAND_MODE", desc: "Command prompt" },
        "/": { action: "ENTER_PAGE_SEARCH", desc: "Search page" },
        "i": { action: "ENTER_PASSTHROUGH_MODE", desc: "Passthrough / Website keys" },
        "I": { action: "ENTER_PASSTHROUGH_MODE", desc: "Passthrough / Website keys" },
        "v": { action: "ENTER_VISUAL_MODE", desc: "Visual mode" },

        "r": { action: "RELOAD_BUFFER", desc: "Reload buffer" },
        "R": { action: "RELOAD_HARD", desc: "Hard reload (bypass cache)" },
        "y": {
            "y": { action: "YANK_URL", desc: "Yank URL to clipboard" }
        }
    },

    // LazyVim-compatible Leader Key Trie (<Space> namespace)
    LEADER: {
        "f": {
            name: "+Find",
            "b": { action: "PICKER_BUFFERS", desc: "Find Buffer / Tab" },
            "h": { action: "PICKER_HISTORY", desc: "Find History" },
            "m": { action: "PICKER_BOOKMARKS", desc: "Find Bookmark" },
            "d": { action: "PICKER_DOWNLOADS", desc: "Find Download" },
            "c": { action: "PICKER_COMMANDS", desc: "Find Command" },
            "f": { action: "PICKER_WEB_SEARCH", desc: "Find Web / Open URL" },
            "t": { action: "PICKER_THEMES", desc: "Find / Switch Theme" }
        },
        "b": {
            name: "+Buffer",
            "b": { action: "PICKER_BUFFERS", desc: "Buffer picker" },
            "d": { action: "CLOSE_BUFFER", desc: "Delete current buffer" },
            "u": { action: "RESTORE_BUFFER", desc: "Reopen closed buffer" },
            "n": { action: "NEXT_BUFFER", desc: "Next buffer" },
            "p": { action: "PREV_BUFFER", desc: "Previous buffer" },
            "P": { action: "TOGGLE_PIN_BUFFER", desc: "Toggle pin buffer" },
            "m": { action: "TOGGLE_MUTE_BUFFER", desc: "Toggle mute buffer" },
            "y": { action: "DUPLICATE_BUFFER", desc: "Duplicate current buffer" },
            "h": { action: "HIDE_BUFFER", desc: "Hide background buffer" },
            "c": { action: "CREATE_BUFFER", desc: "New empty buffer" }
        },
        "t": {
            name: "+Theme",
            "s": { action: "PICKER_THEMES", desc: "Select Omarchy Theme" },
            "c": { action: "SHOW_CURRENT_THEME", desc: "Show Current Theme" }
        },
        "s": {
            name: "+Search",
            "p": { action: "ENTER_PAGE_SEARCH", desc: "Search page" },
            "g": { action: "PICKER_WEB_SEARCH", desc: "Search web" },
            "i": { action: "SHOW_SYSTEM_INFO", desc: "System info" }
        },
        "w": {
            name: "+Window",
            "c": { action: "CLOSE_WINDOW", desc: "Close window" },
            "n": { action: "NEW_WINDOW", desc: "New window" }
        },
        "q": {
            name: "+Quit",
            "q": { action: "CLOSE_BUFFER", desc: "Close buffer" }
        }
    }
};
