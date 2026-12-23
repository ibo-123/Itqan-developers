import { randomBytes } from "crypto";
import { RecruitmentSettings } from "@/models/RecruitmentSettings";

const DEFAULT_CLOSE_MESSAGE =
  "Applications are currently closed. Follow ITQAN DEVELOPERS for the next recruitment update.";

const TRACKING_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export type RecruitmentGate = {
  allowed: boolean;
  reason?: string;
  settings: {
    title: string;
    description: string;
    isOpen: boolean;
    announcement: string;
    opensAt: Date | null;
    deadline: Date | null;
    closeMessage: string;
    maxSelectedApplicants: number;
    stages: string[];
  };
};

export async function getRecruitmentSettings() {
  const settings =
    (await RecruitmentSettings.findOne({ key: "default" })) ||
    (await RecruitmentSettings.create({ key: "default" }));
  return settings;
}

function toPayload(settings: Awaited<ReturnType<typeof getRecruitmentSettings>>) {
  return {
    title: settings.title,
    description: settings.description,
    isOpen: settings.isOpen,
    announcement: settings.announcement,
    opensAt: settings.opensAt ?? null,
    deadline: settings.deadline ?? null,
    closeMessage: settings.closeMessage || DEFAULT_CLOSE_MESSAGE,
    maxSelectedApplicants: settings.maxSelectedApplicants ?? 7,
    stages: settings.stages || [],
  };
}

export async function assertRecruitmentOpen(): Promise<RecruitmentGate> {
  const settings = await getRecruitmentSettings();
  const now = new Date();
  const closeMessage = settings.closeMessage || DEFAULT_CLOSE_MESSAGE;

  if (settings.deadline && now > settings.deadline) {
    if (settings.isOpen) {
      settings.isOpen = false;
      await settings.save();
    }
    return {
      allowed: false,
      reason: closeMessage,
      settings: { ...toPayload(settings), isOpen: false },
    };
  }

  const payload = toPayload(settings);

  if (!settings.isOpen) {
    return {
      allowed: false,
      reason: closeMessage,
      settings: payload,
    };
  }

  if (settings.opensAt && now < settings.opensAt) {
    return {
      allowed: false,
      reason: "Applications have not opened yet.",
      settings: payload,
    };
  }

  return { allowed: true, settings: payload };
}

export function generateTrackingCode(): string {
  const bytes = randomBytes(12);
  let token = "";
  for (const byte of bytes) {
    token += TRACKING_ALPHABET[byte % TRACKING_ALPHABET.length];
  }
  return `ITQ-${token.slice(0, 6)}-${token.slice(6)}`;
}

export function normalizeStatus(status: string): string {
  if (status === "pending") return "submitted";
  return status;
}

export function isDuplicateKeyError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: number }).code === 11000,
  );
}

export function duplicateKeyFields(error: unknown): string[] {
  if (!isDuplicateKeyError(error) || typeof error !== "object" || !error) {
    return [];
  }
  const keyPattern = (error as { keyPattern?: Record<string, unknown> }).keyPattern;
  return keyPattern ? Object.keys(keyPattern) : [];
}
