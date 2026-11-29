import makeWASocket, {
    DisconnectReason,
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    Browsers
} from "@whiskeysockets/baileys"
import { Boom } from "@hapi/boom"
import qrcode from "qrcode-terminal"
import pino from "pino"
import settings from "./settings.js"
import { handleMessage } from "./handler.js"

const logger = pino({ level: "silent" })

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState("session")
    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
        version,
        auth: state,
        logger,
        browser: Browsers.ubuntu("Chrome"),
        syncFullHistory: false,
        markOnlineOnConnect: false
    })

    sock.ev.on("connection.update", (update) => {
        const { connection, lastDisconnect, qr } = update

        if (qr) {
            console.log("\nQR Code:\n")
            qrcode.generate(qr, { small: true })
        }

        if (connection === "close") {
            const shouldReconnect = (lastDisconnect?.error instanceof Boom)
                ? lastDisconnect.error.output.statusCode !== DisconnectReason.loggedOut
                : true
            if (shouldReconnect) start()
        }

        if (connection === "open") {
            console.log(`\n✅ ${settings.botName} is online!`)
            console.log(`Prefix: ${settings.prefix} | Mode: ${settings.public ? "Public" : "Self"}\n`)
        }
    })

    sock.ev.on("creds.update", saveCreds)

    sock.ev.on("messages.upsert", async ({ messages }) => {
        const msg = messages[0]
        if (!msg.message || msg.key.fromMe) return

        try {
            await handleMessage(sock, msg, settings)
        } catch (e) {
            console.error(e)
        }
    })

    // Welcome
    sock.ev.on("group-participants.update", async (update) => {
        if (!settings.welcome || update.action !== "add") return
        try {
            for (const user of update.participants) {
                const text = settings.welcomeMessage.replace("@user", `@${user.split("@")[0]}`)
                await sock.sendMessage(update.id, { text, mentions: [user] })
            }
        } catch {}
    })
}

start()
