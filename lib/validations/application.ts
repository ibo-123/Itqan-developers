import { z } from "zod";
import { GENDERS, TIME_COMMITMENTS } from "@/lib/constants";

const timeIds = TIME_COMMITMENTS.map((item) => item.id) as [
  (typeof TIME_COMMITMENTS)[number]["id"],
  ...(typeof TIME_COMMITMENTS)[number]["id"][],
];

const genderIds = GENDERS.map((item) => item.id) as [
  (typeof GENDERS)[number]["id"],
  ...(typeof GENDERS)[number]["id"][],
];

export function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function normalizeTelegramHandle(value: string): string {
  return value.trim().replace(/^@/, "");
}

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(normalizeUrl(value));
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function hostMatches(value: string, hostPattern: RegExp): boolean {
  try {
    const url = new URL(normalizeUrl(value));
    return hostPattern.test(url.hostname.replace(/^www\./, ""));
  } catch {
    return false;
  }
}

function pathParts(value: string): string[] {
  try {
    return new URL(normalizeUrl(value)).pathname.split("/").filter(Boolean);
  } catch {
    return [];
  }
}

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine((value) => !value || isValidHttpUrl(value), "Enter a valid URL");

export const projectEntrySchema = z.object({
  githubRepoUrl: z
    .string()
    .trim()
    .min(1, "Enter a valid GitHub repository link")
    .refine(
      (value) => hostMatches(value, /(^|\.)github\.com$/i) && pathParts(value).length >= 2,
      "GitHub repository link should include owner and repository",
    ),
  deployedUrl: optionalUrl,
});

export const applicationSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(100),
    gender: z.enum(genderIds, {
      message: "Select your gender",
    }),
    email: z.string().trim().email("Enter a valid email address").toLowerCase(),
    phone: z.string().trim().min(9, "Enter a valid phone number").max(20),
    department: z.string().trim().min(2, "Department is required").max(100),
    universityId: z
      .string()
      .trim()
      .min(3, "University ID is required")
      .max(50),
    githubUrl: z
      .string()
      .trim()
      .min(1, "Enter a valid GitHub profile link")
      .refine(
        (value) =>
          hostMatches(value, /(^|\.)github\.com$/i) && pathParts(value).length >= 1,
        "Enter a valid GitHub profile link",
      ),
    portfolioUrl: optionalUrl,
    linkedinUrl: z
      .string()
      .trim()
      .min(1, "Enter a valid LinkedIn profile link")
      .refine(
        (value) => hostMatches(value, /(^|\.)linkedin\.com$/i),
        "Enter a valid LinkedIn profile link",
      ),
    telegramHandle: z
      .string()
      .trim()
      .min(1, "Telegram handle is required")
      .refine(
        (value) => /^[A-Za-z0-9_]{5,32}$/.test(normalizeTelegramHandle(value)),
        "Enter a valid Telegram username",
      ),
    skills: z
      .array(z.string().trim().min(1).max(40))
      .min(1, "Add at least one skill")
      .max(20, "You can add up to 20 skills"),
    timeCommitment: z.enum(timeIds, {
      message: "Select how many hours you can spend",
    }),
    projects: z.array(projectEntrySchema).max(10, "You can add up to 10 projects"),
    aboutYourself: z
      .string()
      .trim()
      .min(20, "Tell us about yourself in at least 20 characters")
      .max(2000),
    skillsJourney: z
      .string()
      .trim()
      .min(20, "Describe your skills or journey in at least 20 characters")
      .max(2000),
    workedInGroupProjects: z.enum(["yes", "no"], {
      message: "Select whether you have worked in group projects",
    }),
    groupProjectDetails: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (
      data.workedInGroupProjects === "yes" &&
      (!data.groupProjectDetails || data.groupProjectDetails.length < 10)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["groupProjectDetails"],
        message: "Describe your group project experience",
      });
    }
  });

export type ApplicationInput = z.infer<typeof applicationSchema>;

export const APPLICATION_STATUSES = [
  "submitted",
  "pending",
  "under_review",
  "accepted",
  "rejected",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const ACTIVE_STATUSES = [
  "submitted",
  "under_review",
  "accepted",
  "rejected",
] as const;

export const TRACK_APPLICATION_SCHEMA = z.object({
  email: z.string().trim().email().toLowerCase(),
  trackingCode: z.string().trim().min(8).max(64),
});
