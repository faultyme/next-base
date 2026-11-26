import "server-only";
import nodemailer from "nodemailer";

type VerificationEmailType =
  | "sign-in"
  | "email-verification"
  | "forget-password"
  | "change-email";

const subjects: Record<VerificationEmailType, string> = {
  "sign-in": "Your sign-in code",
  "email-verification": "Verify your email address",
  "forget-password": "Your password reset code",
  "change-email": "Confirm your email change",
};

function createSmtpTransport() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD } = process.env;
  const port = Number(process.env.SMTP_PORT ?? "587");
  const secureValue = process.env.SMTP_SECURE;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !process.env.SMTP_FROM) {
    throw new Error(
      "SMTP_HOST, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM must be configured to send email.",
    );
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid port number.");
  }

  if (secureValue && secureValue !== "true" && secureValue !== "false") {
    throw new Error('SMTP_SECURE must be either "true" or "false".');
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: secureValue ? secureValue === "true" : port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
}

export async function sendVerificationEmail({
  email,
  otp,
  type,
}: {
  email: string;
  otp: string;
  type: VerificationEmailType;
}) {
  const transporter = createSmtpTransport();
  const from = process.env.SMTP_FROM;

  if (!from) {
    throw new Error("SMTP_FROM is not configured.");
  }

  await transporter.sendMail({
    from,
    to: email,
    subject: subjects[type],
    text: `Your verification code is ${otp}. It expires in 10 minutes.`,
    html: `<p>Your verification code is:</p><p style="font-size:24px;font-weight:700;letter-spacing:6px">${otp}</p><p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p>`,
  });
}
