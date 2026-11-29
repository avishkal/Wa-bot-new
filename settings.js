export default {
    // ===== Bot Info =====
    botName: "Mini Bot",
    owner: ["947XXXXXXXX"],          // ඔයාගේ number එක දාන්න (+ නැතුව)
    prefix: ".",

    // ===== Modes =====
    public: true,
    autoRead: true,
    autoTyping: false,

    // ===== Welcome =====
    welcome: true,
    welcomeMessage: "ආයුබෝවන් @user! 🎉\nGroup එකට සාදරයෙන් පිළිගන්නවා.",

    // ===== Anti Link =====
    antiLink: false,
    antiLinkAction: "delete",        // "delete" හෝ "kick"

    // ===== Auto Reply =====
    autoReply: {
        "hi": "ආයුබෝවන්! 👋",
        "hello": "Hello! How can I help?",
        "bot": "මම online ඉන්නවා ✅",
        "good morning": "සුභ උදෑසනක්! ☀️"
    },

    // ===== Sticker =====
    stickerPack: "Mini Bot Stickers",
    stickerAuthor: "Mini Bot",

    // ===== Limit =====
    limit: {
        enabled: false,
        dailyLimit: 25
    },

    // ===== Movie API (පස්සේ දාන්න) =====
    movieApi: ""
}
