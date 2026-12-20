import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { handleApiError } from "@/lib/api";
import {
  getGmailAuthUrl,
  getSiteUrl,
  isGoogleOAuthConfigured,
} from "@/lib/gmail";

const STATE_COOKIE = "itqan_gmail_oauth_state";

export async function GET() {
  try {
    await requireSession(["super_admin", "admin"]);
    const emailsUrl = new URL("/admin/dashboard/emails", getSiteUrl());

    if (!isGoogleOAuthConfigured()) {
      emailsUrl.searchParams.set("gmail", "missing-credentials");
      return NextResponse.redirect(emailsUrl);
    }

    const state = randomBytes(24).toString("hex");
    const response = NextResponse.redirect(getGmailAuthUrl(state));
    response.cookies.set(STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 10,
    });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
