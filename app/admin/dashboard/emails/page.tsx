"use client";

import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ACTIVE_STATUSES } from "@/lib/validations/application";
import { STATUS_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

type Applicant = {
  _id: string;
  fullName: string;
  email: string;
  status: string;
};

type HistoryItem = {
  _id: string;
  recipientEmail: string;
  subject: string;
  status: string;
  error?: string;
  createdAt: string;
};

type GmailStatus = {
  oauthConfigured: boolean;
  connected: boolean;
  senderEmail: string | null;
  redirectUri: string;
};

const GMAIL_FLASH: Record<string, string> = {
  connected: "Gmail is connected through Google Cloud Console.",
  "missing-credentials":
    "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET from Google Cloud Console first.",
  denied: "Google authorization was cancelled.",
  "invalid-state": "Google authorization expired. Connect Gmail again.",
  "missing-refresh-token":
    "Google did not return a refresh token. Reconnect and approve access.",
  failed: "Unable to connect Gmail. Check the Cloud Console credentials and redirect URI.",
};

function EmailsWorkspace() {
  const searchParams = useSearchParams();
  const preselected = searchParams.get("ids") || "";
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [selected, setSelected] = useState<string[]>(
    preselected.split(",").filter(Boolean),
  );
  const [mode, setMode] = useState<"selected" | "all" | "status">("selected");
  const [status, setStatus] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState(
    "Dear {{name}},\n\n\n\n— ITQAN DEVELOPERS Recruitment Committee",
  );
  const [configured, setConfigured] = useState(true);
  const [gmail, setGmail] = useState<GmailStatus | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch("/api/applications?limit=100")
      .then((res) => res.json())
      .then((data) => setApplicants(data.items || []))
      .catch(() => setApplicants([]));

    fetch("/api/admin/emails")
      .then((res) => res.json())
      .then((data) => {
        setConfigured(Boolean(data.configured));
        setGmail(data.gmail || null);
        setHistory(data.items || []);
      })
      .catch(() => undefined);
  }, []);

  const gmailFlash = GMAIL_FLASH[searchParams.get("gmail") || ""] || null;

  async function disconnectGmail() {
    const res = await fetch("/api/admin/gmail/disconnect", { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to disconnect Gmail");
      return;
    }
    setGmail(data.gmail || null);
    setConfigured(Boolean(data.gmail?.connected));
    setMessage("Gmail disconnected.");
  }

  const selectedCount = useMemo(() => {
    if (mode === "all") return applicants.length;
    if (mode === "status") {
      return applicants.filter((item) => item.status === status).length;
    }
    return selected.length;
  }, [mode, applicants, selected, status]);

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id],
    );
  }

  async function onSend(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setMessage(null);
    setError(null);

    const payload: Record<string, unknown> = { subject, body };
    if (mode === "all") payload.sendToAll = true;
    else if (mode === "status") {
      if (!status) {
        setSending(false);
        setError("Select a status before sending.");
        return;
      }
      payload.sendToAll = true;
      payload.status = status;
    } else payload.applicationIds = selected;

    const res = await fetch("/api/admin/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSending(false);
    if (!res.ok) {
      setError(data.error || "Unable to send email");
      return;
    }

    setMessage(
      `Processed ${data.total} email(s): ${data.sent} sent, ${data.skipped} skipped, ${data.failed} failed.`,
    );
    const historyRes = await fetch("/api/admin/emails");
    const historyData = await historyRes.json();
    setHistory(historyData.items || []);
    setConfigured(Boolean(historyData.configured));
    setGmail(historyData.gmail || null);
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">
          Email applicants
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          Send a message to one applicant or many. Use {"{{name}}"} and{" "}
          {"{{email}}"} for personalization.
        </p>
      </div>

      <section className="space-y-4 border border-emerald/10 bg-white p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Google Cloud Console
          </h2>
          <p className="mt-1 text-sm text-ink/60">
            Applicant emails are sent with the Gmail API. Create OAuth
            credentials in Google Cloud Console, then connect the ITQAN Gmail
            account here.
          </p>
        </div>
        {gmailFlash ? (
          <p className="border border-emerald/15 bg-soft px-4 py-3 text-sm text-ink">
            {gmailFlash}
          </p>
        ) : null}
        <ol className="list-decimal space-y-2 pl-5 text-sm text-ink/70">
          <li>
            Open{" "}
            <a
              className="text-emerald hover:underline"
              href="https://console.cloud.google.com/apis/library/gmail.googleapis.com"
              target="_blank"
              rel="noreferrer"
            >
              Google Cloud Console
            </a>{" "}
            and enable the Gmail API.
          </li>
          <li>
            Configure the OAuth consent screen, then create a Web application
            OAuth client.
          </li>
          <li>
            Add this authorized redirect URI:{" "}
            <code className="break-all text-ink">
              {gmail?.redirectUri ||
                "http://localhost:3000/api/admin/gmail/callback"}
            </code>
          </li>
          <li>
            Put the client ID and secret in{" "}
            <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code>,
            then restart the server.
          </li>
        </ol>
        <p className="text-sm text-ink/70">
          Status:{" "}
          {gmail?.connected
            ? `Connected as ${gmail.senderEmail || "Gmail"}`
            : gmail?.oauthConfigured
              ? "Cloud credentials found. Connect the Gmail account to start sending."
              : "Waiting for Google Cloud Console client ID and secret."}
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/gmail/connect"
            className="inline-flex items-center justify-center rounded-sm bg-emerald px-4 py-2 text-sm font-medium text-white"
          >
            Connect Gmail
          </a>
          {gmail?.connected ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void disconnectGmail()}
            >
              Disconnect Gmail
            </Button>
          ) : null}
        </div>
      </section>

      {!configured ? (
        <p className="border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-ink">
          Email delivery is not fully configured yet. Messages will be logged,
          but they will not leave the server until Gmail is connected through
          Google Cloud Console.
        </p>
      ) : null}

      <form
        onSubmit={onSend}
        className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]"
      >
        <div className="space-y-4 border border-emerald/10 bg-white p-5">
          <fieldset className="space-y-2 text-sm">
            <legend className="mb-2 font-medium text-ink">Recipients</legend>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={mode === "selected"}
                onChange={() => setMode("selected")}
              />
              Selected applicants
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={mode === "all"}
                onChange={() => setMode("all")}
              />
              All applicants
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={mode === "status"}
                onChange={() => setMode("status")}
              />
              Applicants by status
            </label>
          </fieldset>

          {mode === "status" ? (
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-sm border border-emerald/15 px-3 py-2 text-sm"
            >
              <option value="">Select status</option>
              {ACTIVE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {STATUS_LABELS[item] || item}
                </option>
              ))}
            </select>
          ) : null}

          {mode === "selected" ? (
            <div className="max-h-72 overflow-y-auto border border-emerald/10">
              {applicants.map((applicant, index) => (
                <label
                  key={applicant._id}
                  className="flex items-center gap-3 border-b border-emerald/5 px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(applicant._id)}
                    onChange={() => toggle(applicant._id)}
                  />
                  <span className="w-8 text-ink/40">{index + 1}.</span>
                  <span>
                    <span className="block font-medium text-ink">
                      {applicant.fullName}
                    </span>
                    <span className="text-xs text-ink/50">{applicant.email}</span>
                  </span>
                </label>
              ))}
              {applicants.length === 0 ? (
                <p className="px-3 py-6 text-sm text-ink/50">
                  No applicants yet.
                </p>
              ) : null}
            </div>
          ) : null}

          <p className="text-sm text-ink/60">{selectedCount} recipient(s)</p>
        </div>

        <div className="space-y-4 border border-emerald/10 bg-white p-5">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-ink">Subject</span>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-sm border border-emerald/15 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-ink">Message</span>
            <textarea
              required
              rows={12}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-sm border border-emerald/15 px-3 py-2"
            />
          </label>
          <Button type="submit" variant="secondary" disabled={sending}>
            {sending ? "Sending…" : "Send email"}
          </Button>
          {message ? <p className="text-sm text-emerald">{message}</p> : null}
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
        </div>
      </form>

      <section className="border border-emerald/10 bg-white p-5">
        <h2 className="font-display text-lg font-semibold text-ink">
          Recent emails
        </h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-ink/55">No emails sent yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-emerald/10">
            {history.map((item) => (
              <li key={item._id} className="py-3 text-sm">
                <p className="font-medium text-ink">{item.subject}</p>
                <p className="text-ink/55">
                  {item.recipientEmail} · {item.status} ·{" "}
                  {new Date(item.createdAt).toLocaleString()}
                </p>
                {item.error ? (
                  <p className="mt-1 text-xs text-red-700">{item.error}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function EmailsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink/55">Loading email tools…</p>}>
      <EmailsWorkspace />
    </Suspense>
  );
}
