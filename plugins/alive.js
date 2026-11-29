export default {
    name: "alive",
    aliases: ["bot"],
    desc: "Check if bot is alive",
    async run({ sock, msg, from, settings }) {
        const uptime = process.uptime()
        const hours = Math.floor(uptime / 3600)
        const minutes = Math.floor((uptime % 3600) / 60)
        const seconds = Math.floor(uptime % 60)

        const text = `
*${settings.botName} is Alive* ✅

⏱ Uptime: ${hours}h ${minutes}m ${seconds}s
📅 ${new Date().toLocaleString("en-US", { timeZone: "Asia/Colombo" })}
        `.trim()

        await sock.sendMessage(from, { text }, { quoted: msg })
    }
}
