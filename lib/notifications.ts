import { Notification } from "@/models/Notification";
import { sendEmail } from "@/lib/email";

type SendNotificationInput = {
  type:
    | "application_received"
    | "status_update"
    | "assessment"
    | "interview"
    | "decision"
    | "announcement";
  recipientEmail: string;
  subject: string;
  body: string;
  applicationId?: string;
};

/**
 * Queues a notification and attempts email delivery when Gmail API, Resend, or SMTP is set.
 * Never includes sensitive evaluation notes or internal admin comments.
 */
export async function queueNotification(input: SendNotificationInput) {
  const doc = await Notification.create({
    type: input.type,
    recipientEmail: input.recipientEmail.toLowerCase(),
    subject: input.subject,
    body: input.body,
    applicationId: input.applicationId || null,
    channel: "email",
    status: "queued",
  });

  const result = await sendEmail({
    to: input.recipientEmail,
    subject: input.subject,
    body: input.body,
  });

  if (result.skipped) {
    doc.status = "skipped";
    doc.error = result.error || "";
    await doc.save();
    return doc;
  }

  if (!result.ok) {
    doc.status = "failed";
    doc.error = result.error || "Email send failed";
    await doc.save();
    return doc;
  }

  doc.status = "sent";
  doc.sentAt = new Date();
  await doc.save();
  return doc;
}
