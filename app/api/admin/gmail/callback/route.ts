import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { AuditLog } from "@/models/AuditLog";
import {
  exchangeGmailAuthCode,
  fetchGoogleAccountEmail,
  getSiteUrl,
  saveGmailConnection,
} from "@/lib/gmail";

const STATE_COOKIE = "itqan_gmail_oauth_state";

function redirectToEmails(status: string) {
  const url = new URL("/admin/dashboard/emails", getSiteUrl());
  url.searchParams.set("gmail", status);
  const response = NextResponse.redirect(url);
  response.cookies.set(STATE_COOKIE, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(["super_admin", "admin"]);
    const error = request.nextUrl.searchParams.get("error");
    if (error) {
      return redirectToEmails("denied");
    }

    const code = request.nextUrl.searchParams.get("code") || "";
    const state = request.nextUrl.searchParams.get("state") || "";
    const expected = request.cookies.get(STATE_COOKIE)?.value || "";
    if (!code || !state || !expected || state !== expected) {
      return redirectToEmails("invalid-state");
    }

    const tokens = await exchangeGmailAuthCode(code);
    if (!tokens.refresh_token) {
      return redirectToEmails("missing-refresh-token");
    }

    const email = await fetchGoogleAccountEmail(tokens.access_token as string);
    await saveGmailConnection({
      email,
      refreshToken: tokens.refresh_token,
      scope: tokens.scope,
      connectedBy: session.email,
    });

    await connectToDatabase();
    await AuditLog.create({
      actorId: session.sub,
      actorEmail: session.email,
      action: "gmail.connect",
      entityType: "GmailConnection",
      entityId: "default",
      metadata: { email },
    });

    return redirectToEmails("connected");
  } catch {
    return redirectToEmails("failed");
  }
}
