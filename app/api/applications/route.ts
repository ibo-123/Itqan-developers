import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  applicationSchema,
  normalizeTelegramHandle,
  normalizeUrl,
} from "@/lib/validations/application";
import { sanitizeObject } from "@/lib/sanitize";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleApiError, jsonError, jsonOk } from "@/lib/api";
import { Application } from "@/models/Application";
import { requireSession } from "@/lib/auth";
import {
  assertRecruitmentOpen,
  duplicateKeyFields,
  generateTrackingCode,
  isDuplicateKeyError,
  normalizeStatus,
} from "@/lib/recruitment";

async function createApplication(
  data: ReturnType<typeof applicationSchema.parse>,
) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await Application.create({
        fullName: data.fullName,
        gender: data.gender,
        universityId: data.universityId,
        email: data.email,
        phone: data.phone,
        department: data.department,
        githubUrl: normalizeUrl(data.githubUrl),
        portfolioUrl: data.portfolioUrl ? normalizeUrl(data.portfolioUrl) : "",
        linkedinUrl: normalizeUrl(data.linkedinUrl),
        telegramHandle: normalizeTelegramHandle(data.telegramHandle),
        skills: data.skills,
        timeCommitment: data.timeCommitment,
        projects: data.projects.map((project) => ({
          githubRepoUrl: normalizeUrl(project.githubRepoUrl),
          deployedUrl: project.deployedUrl ? normalizeUrl(project.deployedUrl) : "",
        })),
        aboutYourself: data.aboutYourself,
        skillsJourney: data.skillsJourney,
        workedInGroupProjects: data.workedInGroupProjects,
        groupProjectDetails:
          data.workedInGroupProjects === "yes" ? data.groupProjectDetails || "" : "",
        status: "submitted",
        trackingCode: generateTrackingCode(),
        statusHistory: [
          {
            status: "submitted",
            note: "Application submitted by applicant",
            changedByName: "Applicant",
            createdAt: new Date(),
          },
        ],
      });
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      const fields = duplicateKeyFields(error);
      if (fields.includes("trackingCode") && attempt < 4) {
        continue;
      }
      if (fields.includes("email")) {
        throw Object.assign(new Error("An application with this email already exists."), {
          status: 409,
        });
      }
      if (fields.includes("universityId")) {
        throw Object.assign(
          new Error("An application with this university ID already exists."),
          { status: 409 },
        );
      }
      throw error;
    }
  }

  throw new Error("Unable to allocate a tracking code. Please try again.");
}

export async function POST(request: NextRequest) {
  try {
    const ip = clientIp(request);
    const ipLimit = rateLimit(`apply-ip:${ip}`, 120, 10 * 60_000);
    if (!ipLimit.ok) {
      return jsonError("Too many applications from this network. Please try again later.", 429);
    }

    await connectToDatabase();

    const gate = await assertRecruitmentOpen();
    if (!gate.allowed) {
      return jsonError(gate.reason || "Applications are closed.", 403);
    }

    const body = await request.json();
    const parsed = applicationSchema.parse({
      ...body,
      projects: Array.isArray(body.projects)
        ? body.projects.filter(
            (project: { githubRepoUrl?: string; deployedUrl?: string }) =>
              project?.githubRepoUrl?.trim() || project?.deployedUrl?.trim(),
          )
        : [],
    });
    const data = sanitizeObject(parsed as unknown as Record<string, unknown>) as typeof parsed;

    const emailLimit = rateLimit(`apply-email:${data.email}`, 4, 15 * 60_000);
    if (!emailLimit.ok) {
      return jsonError("Too many attempts for this email. Please try again later.", 429);
    }

    const application = await createApplication(data);

    return jsonOk(
      {
        message: "Application submitted successfully.",
        id: application._id.toString(),
        trackingCode: application.trackingCode,
      },
      201,
    );
  } catch (error) {
    if (
      error instanceof Error &&
      "status" in error &&
      (error as { status?: number }).status === 409
    ) {
      return jsonError(error.message, 409);
    }
    return handleApiError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    await requireSession(["super_admin", "admin", "reviewer"]);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const status = searchParams.get("status") || "";
    const department = searchParams.get("department") || "";
    const gender = searchParams.get("gender") || "";
    const skill = searchParams.get("skill") || "";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit") || 20)),
    );

    const filter: Record<string, unknown> = {};
    if (status) {
      const normalized = normalizeStatus(status);
      if (normalized === "submitted") {
        filter.status = { $in: ["submitted", "pending"] };
      } else {
        filter.status = normalized;
      }
    }
    if (department) filter.department = department;
    if (gender) filter.gender = gender;
    if (skill) filter.skills = { $regex: skill, $options: "i" };
    if (q) {
      filter.$or = [
        { fullName: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { universityId: { $regex: q, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      Application.find(filter)
        .sort({ createdAt: 1, _id: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Application.countDocuments(filter),
    ]);

    return jsonOk({
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
