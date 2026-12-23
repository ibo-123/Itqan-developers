import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireSession } from "@/lib/auth";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { APPLICATION_STATUSES } from "@/lib/validations/application";
import { Application } from "@/models/Application";
import { AuditLog } from "@/models/AuditLog";
import { sanitizeString } from "@/lib/sanitize";
import { normalizeStatus } from "@/lib/recruitment";

const updateSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  internalNotes: z.string().max(5000).optional(),
  statusNote: z.string().max(1000).optional(),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    await requireSession(["super_admin", "admin", "reviewer"]);
    await connectToDatabase();
    const { id } = await params;

    const application = await Application.findById(id).lean();
    if (!application) return jsonError("Application not found", 404);

    return jsonOk({ application });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await requireSession(["super_admin", "admin", "reviewer"]);
    await connectToDatabase();
    const { id } = await params;

    const body = updateSchema.parse(await request.json());
    const application = await Application.findById(id);
    if (!application) return jsonError("Application not found", 404);

    const previousStatus = application.status;

    if (body.status) {
      const nextStatus = normalizeStatus(body.status);
      application.status = nextStatus as typeof application.status;
      application.reviewedBy = new mongoose.Types.ObjectId(
        session.sub,
      ) as typeof application.reviewedBy;
      application.statusHistory = [
        ...(application.statusHistory || []),
        {
          status: nextStatus,
          note: sanitizeString(body.statusNote || ""),
          changedBy: new mongoose.Types.ObjectId(session.sub),
          changedByName: session.name || session.email,
          createdAt: new Date(),
        },
      ] as typeof application.statusHistory;
    }

    if (typeof body.internalNotes === "string") {
      application.internalNotes = sanitizeString(body.internalNotes);
    }

    await application.save();

    await AuditLog.create({
      actorId: session.sub,
      actorEmail: session.email,
      action: body.status ? "application.status_update" : "application.notes_update",
      entityType: "Application",
      entityId: application._id.toString(),
      metadata: {
        previousStatus,
        nextStatus: application.status,
      },
    });

    return jsonOk({ application });
  } catch (error) {
    return handleApiError(error);
  }
}
