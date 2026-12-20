import nodemailer from "nodemailer";
import { isGmailApiConfigured, sendGmailMessage } from "@/lib/gmail";

export type EmailDeliveryResult = {
  ok: boolean;
  skipped?: boolean;
  error?: string;
};

export async function isEmailConfigured(): Promise<boolean> {
  if (await isGmailApiConfigured()) return true;
  return Boolean(
    process.env.RESEND_API_KEY?.trim() ||
      (process.env.SMTP_HOST?.trim() &&
        process.env.SMTP_USER?.trim() &&
        process.env.SMTP_PASS?.trim()),
  );
}

export function getEmailFrom(): string {
  return (
    process.env.EMAIL_FROM?.trim() ||
    process.env.GMAIL_SENDER?.trim() ||
    process.env.SMTP_USER?.trim() ||
    "ITQAN DEVELOPERS <astumsjbootcamp2026@gmail.com>"
  );
}

export async function sendEmail(input: {
  to: string;
  subject: string;
  body: string;
}): Promise<EmailDeliveryResult> {
  if (await isGmailApiConfigured()) {
    return sendGmailMessage(input);
  }

  const from = getEmailFrom();
  const resendKey = process.env.RESEND_API_KEY?.trim();

  if (resendKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [input.to],
          subject: input.subject,
          text: input.body,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        return { ok: false, error: text.slice(0, 500) };
      }
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Email send failed",
      };
    }
  }

  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (host && user && pass) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
      await transporter.sendMail({
        from,
        to: input.to,
        subject: input.subject,
        text: input.body,
      });
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "SMTP send failed",
      };
    }
  }

  return {
    ok: false,
    skipped: true,
    error:
      "Email delivery is not configured. Connect Gmail from Google Cloud Console, or add RESEND_API_KEY / SMTP credentials.",
  };
}
