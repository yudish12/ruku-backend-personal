import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

import handlebars from "handlebars"
import nodemailer from "nodemailer"

// ES module equivalent of __dirname
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const templateCache = {}

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
})

function renderTemplate(name, data) {
    if (! templateCache[name]) {
        const file = fs.readFileSync(path.join(__dirname, "template", `${name}.hbs`), "utf8")
        templateCache[name] = handlebars.compile(file)
    }
    return templateCache[name](data)
}

export const sendOTPEmail = async (to, otp) => {
    const html = renderTemplate("otp", {
        otp,
        expiry: 5,
    })

    return transporter.sendMail({
        to,
        from: process.env.MAIL_USER,
        subject: "Your OTP Code",
        html,
    })
}
