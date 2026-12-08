import nodemailer from "nodemailer";

let cachedTransporter = null;

function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      !process.env.SMTP_USER.includes("your-email")
  );
}

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
  return cachedTransporter;
}

export async function sendNotificationEmail({ to, subject, text }) {
  if (!to) {
    return { sent: false, reason: "No email address on student record" };
  }
  if (!isSmtpConfigured()) {
    return { sent: false, reason: "SMTP is not configured on the server" };
  }
  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text
    });
    return { sent: true, reason: "Email sent successfully" };
  } catch (err) {
    return { sent: false, reason: err.message || "Failed to send email" };
  }
}
