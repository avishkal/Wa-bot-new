import os from "os"

export default {
    name: "system",
    aliases: ["sys", "info"],
    desc: "System information",
    async run({ sock, msg, from, settings }) {
        const totalMem = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2)
        const freeMem = (os.freemem() / 1024 / 1024 / 1024).toFixed(2)
        const usedMem = (totalMem - freeMem).toFixed(2)

        const text = `
*System Info* 🖥️

• Platform: ${os.platform()}
• Arch: ${os.arch()}
• CPU: ${os.cpus()[0].model}
• Cores: ${os.cpus().length}
• RAM: ${usedMem} GB / ${totalMem} GB
• Free: ${freeMem} GB
• Node: ${process.version}
• Bot: ${settings.botName}
        `.trim()

        await sock.sendMessage(from, { text }, { quoted: msg })
    }
}
