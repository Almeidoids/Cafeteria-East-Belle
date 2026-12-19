const nodemailer = require("nodemailer");

function createEmailTransport() {
    return nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,

        auth: {
            user: "cafeteriaeastbelle@gmail.com",
            pass: process.env.email,
        }
    });
}

module.exports = createEmailTransport;