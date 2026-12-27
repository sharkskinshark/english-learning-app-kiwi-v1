// Mails go out from a Gmail account with an app password, so that no domain is needed. Gmail
// takes 500 a day, and an app password ends when the password of that account is changed.
const nodemailer = require('nodemailer');

const isMailReady = () => !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

async function sendMail(to, subject, text) {
  const user = process.env.GMAIL_USER;
  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user, pass: process.env.GMAIL_APP_PASSWORD },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 8000
  });
  await transport.sendMail({ from: { name: 'Kiwi 英文練習', address: user }, to, subject, text });
}

module.exports = {
  isMailReady,
  sendMail
};
