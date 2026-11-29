export default {
    name: "ping",
    aliases: ["speed"],
    desc: "Check bot speed",
    async run({ sock, msg, from }) {
        const start = Date.now()
        await sock.sendMessage(from, { text: "Pinging..." }, { quoted: msg })
        await sock.sendMessage(from, {
            text: `🏓 *Pong!*\nLatency: *${Date.now() - start} ms*`
        }, { quoted: msg })
    }
}
