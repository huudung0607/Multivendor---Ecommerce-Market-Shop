const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

module.exports.sendMail = async(email, subject, html) => {
  await transporter.sendMail({
    from: `"Sheepop" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: subject,
    html: html,
  });
}
