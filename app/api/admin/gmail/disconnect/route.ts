import { requireSession } from "@/lib/auth";
import { handleApiError, jsonOk } from "@/lib/api";
import { connectToDatabase } from "@/lib/mongodb";
import { clearGmailConnection, getGmailStatus } from "@/lib/gmail";
import { AuditLog } from "@/models/AuditLog";

export async function POST() {
  try {
    const session = await requireSession(["super_admin", "admin"]);
    await clearGmailConnection();
    await connectToDatabase();
    await AuditLog.create({
      actorId: session.sub,
      actorEmail: session.email,
      action: "gmail.disconnect",
      entityType: "GmailConnection",
      entityId: "default",
    });
    return jsonOk({ gmail: await getGmailStatus() });
  } catch (error) {
    return handleApiError(error);
  }
}
