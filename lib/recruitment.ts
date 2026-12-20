import { RecruitmentSettings } from "@/models/RecruitmentSettings";

const DEFAULT_CLOSE_MESSAGE =
  "Applications are currently closed. Follow ITQAN DEVELOPERS for the next recruitment update.";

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
  const part = () => Math.random().toString(36).slice(2, 8).toUpperCase();
  return `ITQ-${part()}-${part()}`;
}

export function normalizeStatus(status: string): string {
  if (status === "pending") return "submitted";
  if (status === "assessment") return "practical_assessment";
  return status;
}
