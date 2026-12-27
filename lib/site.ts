const DEFAULT_TELEGRAM_URL = "https://t.me/itqan_dvelopers_bot";

function normalizeTelegramUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(t\.me|telegram\.me)\//i.test(trimmed)) return `https://${trimmed}`;
  if (/^@[A-Za-z0-9_]{5,32}$/.test(trimmed)) {
    return `https://t.me/${trimmed.slice(1)}`;
  }
  return null;
}

/** Public runtime site configuration. */
export function getTelegramUrl(): string {
  return (
    normalizeTelegramUrl(process.env.NEXT_PUBLIC_TELEGRAM_URL || "") ||
    DEFAULT_TELEGRAM_URL
  );
}

export function getContactEmail(): string {
  return (
    process.env.CONTACT_EMAIL?.trim() ||
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ||
    "astumsjbootcamp2026@gmail.com"
  );
}
