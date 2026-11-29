import { Sticker, StickerTypes } from "wa-sticker-formatter"
import { downloadMediaMessage } from "@whiskeysockets/baileys"

export default {
    name: "sticker",
    aliases: ["s", "stiker"],
    desc: "Convert image/video to sticker",
    async run({ sock, msg, from, settings }) {
        const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage
        const hasMedia = msg.message?.imageMessage || msg.message?.videoMessage ||
                         quoted?.imageMessage || quoted?.videoMessage

        if (!hasMedia) {
            return sock.sendMessage(from, {
                text: `Image/Video එකකට reply කරලා *${settings.prefix}sticker* කියන්න`
            }, { quoted: msg })
        }

        try {
            const media = quoted ? { message: quoted } : msg
            const buffer = await downloadMediaMessage(media, "buffer", {})
            const sticker = new Sticker(buffer, {
                pack: settings.stickerPack,
                author: settings.stickerAuthor,
                type: StickerTypes.FULL,
                quality: 60
            })
            await sock.sendMessage(from, await sticker.toMessage(), { quoted: msg })
        } catch {
            await sock.sendMessage(from, { text: "❌ Sticker හදන්න බැරි වුණා" }, { quoted: msg })
        }
    }
}
