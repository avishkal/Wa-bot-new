import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const plugins = []

// Load all plugins
const pluginFiles = fs.readdirSync(path.join(__dirname, "plugins")).filter(f => f.endsWith(".js"))
for (const file of pluginFiles) {
    const plugin = (await import(`./plugins/${file}`)).default
    plugins.push(plugin)
}

export { plugins }

export async function handleMessage(sock, msg, settings) {
    const from = msg.key.remoteJid
    const isGroup = from.endsWith("@g.us")
    const sender = isGroup ? (msg.key.participant || msg.participant) : from
    const senderNum = sender.split("@")[0]

    const body = msg.message?.conversation
        || msg.message?.extendedTextMessage?.text
        || msg.message?.imageMessage?.caption
        || msg.message?.videoMessage?.caption
        || ""

    const text = body.trim()
    const prefix = settings.prefix
    const isCmd = text.startsWith(prefix)
    const command = isCmd ? text.slice(prefix.length).split(/\s+/)[0].toLowerCase() : ""
    const args = text.slice(prefix.length + command.length).trim()

    const isOwner = settings.owner.some(n => senderNum.includes(n))

    // Public / Self
    if (!settings.public && !isOwner) return

    // Auto Read
    if (settings.autoRead) await sock.readMessages([msg.key])

    // Auto Reply
    if (!isCmd && settings.autoReply[text.toLowerCase()]) {
        return sock.sendMessage(from, {
            text: settings.autoReply[text.toLowerCase()]
        }, { quoted: msg })
    }

    // Anti Link
    if (isGroup && settings.antiLink && !isOwner) {
        const linkRegex = /https?:\/\/|www\.|chat\.whatsapp\.com|wa\.me/i
        if (linkRegex.test(text)) {
            try {
                await sock.sendMessage(from, { delete: msg.key })
                await sock.sendMessage(from, {
                    text: `🚫 @${senderNum} Links not allowed!`,
                    mentions: [sender]
                })
                if (settings.antiLinkAction === "kick") {
                    await sock.groupParticipantsUpdate(from, [sender], "remove")
                }
            } catch {}
            return
        }
    }

    if (!isCmd) return

    // Find plugin
    const plugin = plugins.find(p =>
        p.name === command || (p.aliases && p.aliases.includes(command))
    )

    if (!plugin) return

    // Typing
    if (settings.autoTyping) {
        await sock.sendPresenceUpdate("composing", from)
    }

    try {
        await plugin.run({
            sock,
            msg,
            from,
            sender,
            senderNum,
            isOwner,
            isGroup,
            args,
            command,
            settings,
            plugins
        })
    } catch (e) {
        console.error(`Plugin Error [${plugin.name}]:`, e)
        await sock.sendMessage(from, { text: "❌ Error occurred" }, { quoted: msg })
    }
}
