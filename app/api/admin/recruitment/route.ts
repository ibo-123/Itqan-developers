import { NextRequest } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireSession } from "@/lib/auth";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { RecruitmentSettings } from "@/models/RecruitmentSettings";
import { sanitizeObject } from "@/lib/sanitize";
import { assertRecruitmentOpen } from "@/lib/recruitment";
import { AuditLog } from "@/models/AuditLog";

const updateSchema = z.object({
  title: z.string().trim().max(200).optional(),
  description: z.string().trim().max(2000).optional(),
  isOpen: z.boolean().optional(),
  announcement: z.string().trim().max(1000).optional(),
  closeMessage: z.string().trim().max(1000).optional(),
  opensAt: z.string().datetime().nullable().optional(),
  deadline: z.string().datetime().nullable().optional(),
  maxSelectedApplicants: z.number().int().min(1).max(50).optional(),
  stages: z.array(z.string().trim().min(1)).optional(),
  statuses: z.array(z.string().trim().min(1)).optional(),
});

export async function GET() {
  try {
    await requireSession(["super_admin", "admin", "reviewer"]);
    await connectToDatabase();
    const gate = await assertRecruitmentOpen();
    return jsonOk({
      settings: gate.settings,
      acceptance: {
        allowed: gate.allowed,
        reason: gate.reason || null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession(["super_admin", "admin"]);
    await connectToDatabase();
    const raw = updateSchema.parse(await request.json());
    const { opensAt, deadline, ...rest } = raw;
    const data: Record<string, unknown> = sanitizeObject(rest);
    if (opensAt !== undefined) data.opensAt = opensAt ? new Date(opensAt) : null;
    if (deadline !== undefined) {
      data.deadline = deadline ? new Date(deadline) : null;
    }

    if (raw.isOpen === true) {
      const deadline =
        raw.deadline === undefined
          ? (await RecruitmentSettings.findOne({ key: "default" }))?.deadline
          : raw.deadline
            ? new Date(raw.deadline)
            : null;
      if (deadline && deadline.getTime() <= Date.now()) {
        return jsonError(
          "Set a future auto-close time before opening registration.",
          400,
        );
      }
    }

    const settings = await RecruitmentSettings.findOneAndUpdate(
      { key: "default" },
      { $set: data },
      { upsert: true, returnDocument: "after" },
    );

    await AuditLog.create({
      actorId: session.sub,
      actorEmail: session.email,
      action: raw.isOpen === true
        ? "recruitment.open"
        : raw.isOpen === false
          ? "recruitment.close"
          : "recruitment.update",
      entityType: "RecruitmentSettings",
      entityId: settings?._id?.toString() || "default",
      metadata: {
        isOpen: settings?.isOpen,
        deadline: settings?.deadline,
      },
    });

    const gate = await assertRecruitmentOpen();
    return jsonOk({ settings: gate.settings, acceptance: gate });
  } catch (error) {
    return handleApiError(error);
  }
}
