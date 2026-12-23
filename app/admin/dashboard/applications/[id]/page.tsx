"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ACTIVE_STATUSES } from "@/lib/validations/application";
import { GENDERS, STATUS_LABELS, TIME_COMMITMENTS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/Button";

type Application = {
  _id: string;
  fullName: string;
  gender?: string;
  email: string;
  phone: string;
  universityId?: string;
  department: string;
  githubUrl?: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  telegramHandle?: string;
  skills?: string[];
  projects?: { githubRepoUrl?: string; deployedUrl?: string }[];
  aboutYourself?: string;
  skillsJourney?: string;
  workedInGroupProjects?: string;
  groupProjectDetails?: string;
  timeCommitment: string;
  status: string;
  statusHistory?: {
    status: string;
    note?: string;
    changedByName?: string;
    createdAt: string;
  }[];
  internalNotes?: string;
  trackingCode?: string;
  createdAt?: string;
};

export default function ApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const [application, setApplication] = useState<Application | null>(null);
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/applications/${params.id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load");
        setApplication(data.application);
        setStatus(data.application.status);
        setNotes(data.application.internalNotes || "");
      })
      .catch((err: Error) => setError(err.message));
  }, [params.id]);

  async function saveStatus() {
    setMessage(null);
    const res = await fetch(`/api/applications/${params.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, internalNotes: notes, statusNote }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Update failed");
      return;
    }
    setApplication(data.application);
    setMessage("Application updated.");
  }

  if (error && !application) {
    return <p className="text-sm text-red-700">{error}</p>;
  }

  if (!application) {
    return <p className="text-sm text-ink/55">Loading applicant profile…</p>;
  }

  const genderLabel =
    GENDERS.find((item) => item.id === application.gender)?.label ||
    application.gender ||
    "—";
  const timeLabel =
    TIME_COMMITMENTS.find((item) => item.id === application.timeCommitment)
      ?.label || application.timeCommitment;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">
          {application.fullName}
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          {application.email} · {application.phone}
        </p>
        {application.createdAt ? (
          <p className="mt-1 text-sm text-ink/50">
            Submitted {formatDateTime(application.createdAt)}
          </p>
        ) : null}
      </div>

      {message ? (
        <p className="border border-emerald/20 bg-emerald/5 px-4 py-3 text-sm text-emerald">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 border border-emerald/10 bg-white p-5 text-sm">
          <Info label="Gender" value={genderLabel} />
          <Info label="University ID" value={application.universityId || "—"} />
          <Info label="Department" value={application.department} />
          <Info
            label="Telegram"
            value={
              application.telegramHandle
                ? `@${application.telegramHandle.replace(/^@/, "")}`
                : "—"
            }
          />
          <Info label="GitHub" value={application.githubUrl || "—"} />
          <Info label="LinkedIn" value={application.linkedinUrl || "—"} />
          <Info label="Portfolio" value={application.portfolioUrl || "—"} />
          <Info
            label="Skills"
            value={(application.skills || []).join(", ") || "—"}
          />
          <Info label="Availability" value={timeLabel} />
          <Info
            label="Group projects"
            value={application.workedInGroupProjects || "—"}
          />
          <Info label="Tracking code" value={application.trackingCode || "—"} />
        </div>

        <div className="space-y-4 border border-emerald/10 bg-white p-5 text-sm">
          <Block title="About yourself" body={application.aboutYourself || "—"} />
          <Block
            title="Skills and journey"
            body={application.skillsJourney || "—"}
          />
          <Block
            title="Group project experience"
            body={application.groupProjectDetails || "—"}
          />
          <div>
            <p className="text-xs uppercase tracking-wide text-ink/45">Projects</p>
            {application.projects?.length ? (
              <ul className="mt-2 space-y-2">
                {application.projects.map((project, index) => (
                  <li key={`${project.githubRepoUrl}-${index}`}>
                    <p className="break-all text-ink">{project.githubRepoUrl}</p>
                    {project.deployedUrl ? (
                      <p className="break-all text-ink/60">{project.deployedUrl}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-ink/80">—</p>
            )}
          </div>
        </div>
      </section>

      <section className="border border-emerald/10 bg-white p-5">
        <h2 className="font-display text-lg font-semibold text-ink">
          First selection status
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr]">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-sm border border-emerald/15 px-3 py-2 text-sm"
          >
            {ACTIVE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s] || s}
              </option>
            ))}
          </select>
          <input
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="Optional status change note"
            className="rounded-sm border border-emerald/15 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Internal notes (not visible to applicants)"
          className="mt-4 w-full rounded-sm border border-emerald/15 px-3 py-2 text-sm"
        />
        <Button type="button" variant="secondary" className="mt-4" onClick={saveStatus}>
          Save status
        </Button>

        {application.statusHistory?.length ? (
          <div className="mt-6 border-t border-emerald/10 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">
              Status history
            </p>
            <ul className="mt-3 space-y-2 text-sm text-ink/70">
              {application.statusHistory.map((entry, index) => (
                <li key={`${entry.status}-${index}`}>
                  <span className="font-medium text-ink">
                    {STATUS_LABELS[entry.status] || entry.status}
                  </span>
                  {" · "}
                  {entry.changedByName || "System"}
                  {" · "}
                  {formatDateTime(entry.createdAt)}
                  {entry.note ? ` — ${entry.note}` : ""}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-ink/45">{label}</p>
      <p className="mt-0.5 break-all text-ink">{value}</p>
    </div>
  );
}

function Block({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-ink/45">{title}</p>
      <p className="mt-1 whitespace-pre-wrap text-ink/80">{body}</p>
    </div>
  );
}
