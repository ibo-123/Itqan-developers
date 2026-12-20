import { connectToDatabase } from "@/lib/mongodb";
import { decryptSecret, encryptSecret } from "@/lib/secret-box";
import { GmailConnection } from "@/models/GmailConnection";

type EmailDeliveryResult = {
  ok: boolean;
  skipped?: boolean;
  error?: string;
};

const GMAIL_SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/gmail.send",
].join(" ");

type TokenCache = {
  accessToken: string;
  expiresAt: number;
};

let tokenCache: TokenCache | null = null;

export function getSiteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export function getGmailRedirectUri() {
  return `${getSiteUrl()}/api/admin/gmail/callback`;
}

export function getGoogleOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
  return { clientId, clientSecret };
}

export function isGoogleOAuthConfigured() {
  const { clientId, clientSecret } = getGoogleOAuthConfig();
  return Boolean(clientId && clientSecret);
}

export function getGmailAuthUrl(state: string) {
  const { clientId } = getGoogleOAuthConfig();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getGmailRedirectUri(),
    response_type: "code",
    scope: GMAIL_SCOPES,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

async function readStoredConnection() {
  await connectToDatabase();
  return GmailConnection.findOne({ key: "default" });
}

export async function getGmailRefreshToken() {
  const envToken = process.env.GOOGLE_REFRESH_TOKEN?.trim();
  if (envToken) return envToken;

  const connection = await readStoredConnection();
  if (!connection?.refreshTokenEnc) return "";
  try {
    return decryptSecret(connection.refreshTokenEnc);
  } catch {
    return "";
  }
}

export async function getConnectedGmailAddress() {
  const envSender =
    process.env.GMAIL_SENDER?.trim() || process.env.SMTP_USER?.trim() || "";
  const connection = await readStoredConnection();
  return connection?.email || envSender || "";
}

export async function isGmailApiConfigured() {
  if (!isGoogleOAuthConfigured()) return false;
  return Boolean(await getGmailRefreshToken());
}

export async function getGmailStatus() {
  const connection = await readStoredConnection();
  const refreshToken = await getGmailRefreshToken();
  return {
    oauthConfigured: isGoogleOAuthConfigured(),
    connected: Boolean(refreshToken),
    senderEmail: connection?.email || (await getConnectedGmailAddress()) || null,
    redirectUri: getGmailRedirectUri(),
    source: process.env.GOOGLE_REFRESH_TOKEN?.trim()
      ? "env"
      : connection
        ? "database"
        : null,
  };
}

export async function saveGmailConnection(input: {
  email: string;
  refreshToken: string;
  scope?: string;
  connectedBy?: string;
}) {
  await connectToDatabase();
  await GmailConnection.findOneAndUpdate(
    { key: "default" },
    {
      $set: {
        email: input.email.toLowerCase(),
        refreshTokenEnc: encryptSecret(input.refreshToken),
        scope: input.scope || GMAIL_SCOPES,
        connectedBy: input.connectedBy || "",
        connectedAt: new Date(),
      },
    },
    { upsert: true, returnDocument: "after" },
  );
  tokenCache = null;
}

export async function clearGmailConnection() {
  await connectToDatabase();
  await GmailConnection.deleteOne({ key: "default" });
  tokenCache = null;
}

async function exchangeGoogleToken(body: Record<string, string>) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });
  const data = (await response.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
    error?: string;
    error_description?: string;
  };
  if (!response.ok || !data.access_token) {
    throw new Error(
      data.error_description || data.error || "Google token exchange failed",
    );
  }
  return data;
}

export async function exchangeGmailAuthCode(code: string) {
  const { clientId, clientSecret } = getGoogleOAuthConfig();
  return exchangeGoogleToken({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: getGmailRedirectUri(),
    grant_type: "authorization_code",
  });
}

export async function fetchGoogleAccountEmail(accessToken: string) {
  const response = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = (await response.json()) as { email?: string };
  if (!response.ok || !data.email) {
    throw new Error("Unable to read the connected Google account email");
  }
  return data.email.toLowerCase();
}

async function getGmailAccessToken() {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30_000) {
    return tokenCache.accessToken;
  }

  const refreshToken = await getGmailRefreshToken();
  const { clientId, clientSecret } = getGoogleOAuthConfig();
  if (!refreshToken || !clientId || !clientSecret) {
    throw new Error("Gmail API is not connected");
  }

  const data = await exchangeGoogleToken({
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "refresh_token",
  });

  tokenCache = {
    accessToken: data.access_token as string,
    expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
  };

  if (data.refresh_token) {
    const email = (await getConnectedGmailAddress()) || "gmail";
    await saveGmailConnection({
      email,
      refreshToken: data.refresh_token,
      scope: data.scope,
    });
  }

  return tokenCache.accessToken;
}

function encodeSubject(subject: string) {
  return `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;
}

function toBase64Url(value: string) {
  return Buffer.from(value, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function formatFromAddress(senderEmail: string) {
  const configured = process.env.EMAIL_FROM?.trim();
  if (configured && configured.toLowerCase().includes(senderEmail.toLowerCase())) {
    return configured;
  }
  return `ITQAN DEVELOPERS <${senderEmail}>`;
}

function buildRawMessage(input: {
  from: string;
  to: string;
  subject: string;
  body: string;
}) {
  const encodedBody = Buffer.from(input.body, "utf8").toString("base64");
  return [
    `From: ${input.from}`,
    `To: ${input.to}`,
    `Subject: ${encodeSubject(input.subject)}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    encodedBody,
  ].join("\r\n");
}

export async function sendGmailMessage(input: {
  to: string;
  subject: string;
  body: string;
}): Promise<EmailDeliveryResult> {
  try {
    const accessToken = await getGmailAccessToken();
    const senderEmail =
      (await getConnectedGmailAddress()) ||
      process.env.GMAIL_SENDER?.trim() ||
      process.env.SMTP_USER?.trim() ||
      "";
    if (!senderEmail) {
      return { ok: false, error: "Connected Gmail address is missing." };
    }

    const raw = toBase64Url(
      buildRawMessage({
        from: formatFromAddress(senderEmail),
        to: input.to,
        subject: input.subject,
        body: input.body,
      }),
    );

    const response = await fetch(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ raw }),
      },
    );

    if (!response.ok) {
      const text = await response.text();
      return { ok: false, error: text.slice(0, 500) };
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Gmail send failed",
    };
  }
}
