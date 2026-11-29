export default {
    name: "menu",
    aliases: ["help", "මෙනු"],
    desc: "Show bot menu",
    async run({ sock, msg, from, settings, plugins }) {
        let text = `*${settings.botName} Menu*\n\n`

        for (const plugin of plugins) {
            text += `• ${settings.prefix}${plugin.name}`
            if (plugin.desc) text += ` - ${plugin.desc}`
            text += `\n`
        }

        text += `\nMode: ${settings.public ? "Public" : "Self"}`
        text += `\nPrefix: ${settings.prefix}`

        await sock.sendMessage(from, { text: text.trim() }, { quoted: msg })
    }
}
