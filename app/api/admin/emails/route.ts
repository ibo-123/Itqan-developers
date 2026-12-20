import { NextRequest } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireSession } from "@/lib/auth";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { Application } from "@/models/Application";
import { Notification } from "@/models/Notification";
import { AuditLog } from "@/models/AuditLog";
import { sanitizeString } from "@/lib/sanitize";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { getGmailStatus } from "@/lib/gmail";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const sendSchema = z.object({
  applicationIds: z.array(z.string()).max(100).optional(),
  recipientEmails: z.array(z.string().email()).max(100).optional(),
  sendToAll: z.boolean().optional(),
  status: z.string().optional(),
  subject: z.string().trim().min(2).max(200),
  body: z.string().trim().min(2).max(8000),
});

function personalize(template: string, name: string, email: string) {
  return template.replaceAll("{{name}}", name).replaceAll("{{email}}", email);
}

export async function GET() {
  try {
    await requireSession(["super_admin", "admin", "reviewer"]);
    await connectToDatabase();
    const items = await Notification.find({ type: "announcement" })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return jsonOk({
      configured: await isEmailConfigured(),
      gmail: await getGmailStatus(),
      items,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(["super_admin", "admin"]);
    const ip = clientIp(request);
    const limited = rateLimit(`admin-email:${ip}`, 10, 60_000);
    if (!limited.ok) {
      return jsonError("Too many email requests. Please try again later.", 429);
    }

    await connectToDatabase();
    const data = sendSchema.parse(await request.json());
    const subject = sanitizeString(data.subject);
    const body = sanitizeString(data.body);

    const filter: Record<string, unknown> = {};
    if (data.sendToAll) {
      if (data.status) filter.status = data.status;
    } else if (data.applicationIds?.length) {
      filter._id = { $in: data.applicationIds };
    } else if (data.recipientEmails?.length) {
      filter.email = {
        $in: data.recipientEmails.map((email) => email.toLowerCase()),
      };
    } else {
      return jsonError("Select at least one applicant to email.", 400);
    }

    const applicants = await Application.find(filter)
      .select("fullName email")
      .lean();

    if (!applicants.length) {
      return jsonError("No matching applicants found.", 404);
    }

    const results = [];
    for (const applicant of applicants) {
      const personalizedSubject = personalize(
        subject,
        applicant.fullName,
        applicant.email,
      );
      const personalizedBody = personalize(
        body,
        applicant.fullName,
        applicant.email,
      );
      const delivery = await sendEmail({
        to: applicant.email,
        subject: personalizedSubject,
        body: personalizedBody,
      });

      const notification = await Notification.create({
        type: "announcement",
        recipientEmail: applicant.email,
        subject: personalizedSubject,
        body: personalizedBody,
        applicationId: applicant._id,
        channel: "email",
        status: delivery.ok ? "sent" : delivery.skipped ? "skipped" : "failed",
        error: delivery.error || "",
        sentAt: delivery.ok ? new Date() : null,
      });

      results.push({
        email: applicant.email,
        name: applicant.fullName,
        status: notification.status,
        error: notification.error,
      });
    }

    await AuditLog.create({
      actorId: session.sub,
      actorEmail: session.email,
      action: applicants.length > 1 ? "email.bulk_send" : "email.send",
      entityType: "Notification",
      entityId: "",
      metadata: {
        count: applicants.length,
        subject,
        sent: results.filter((item) => item.status === "sent").length,
        failed: results.filter((item) => item.status !== "sent").length,
      },
    });

    return jsonOk({
      configured: await isEmailConfigured(),
      total: results.length,
      sent: results.filter((item) => item.status === "sent").length,
      skipped: results.filter((item) => item.status === "skipped").length,
      failed: results.filter((item) => item.status === "failed").length,
      results,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
