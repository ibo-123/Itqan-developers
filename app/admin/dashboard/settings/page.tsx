"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/format";

function toLocalInput(value?: string | Date | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function SettingsPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isOpen, setIsOpen] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const [closeMessage, setCloseMessage] = useState("");
  const [deadline, setDeadline] = useState("");
  const [opensAt, setOpensAt] = useState("");
  const [stages, setStages] = useState("");
  const [liveOpen, setLiveOpen] = useState<boolean | null>(null);
  const [liveReason, setLiveReason] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/recruitment");
    const data = await res.json();
    if (!data.settings) return;
    setLoaded(true);
    setTitle(data.settings.title || "");
    setDescription(data.settings.description || "");
    setIsOpen(Boolean(data.settings.isOpen));
    setAnnouncement(data.settings.announcement || "");
    setCloseMessage(data.settings.closeMessage || "");
    setStages((data.settings.stages || []).join("\n"));
    setDeadline(toLocalInput(data.settings.deadline));
    setOpensAt(toLocalInput(data.settings.opensAt));
    setLiveOpen(Boolean(data.acceptance?.allowed));
    setLiveReason(data.acceptance?.reason || null);
  }

  useEffect(() => {
    fetch("/api/admin/recruitment")
      .then(async (res) => {
        const data = await res.json();
        if (!data.settings) return;
        setLoaded(true);
        setTitle(data.settings.title || "");
        setDescription(data.settings.description || "");
        setIsOpen(Boolean(data.settings.isOpen));
        setAnnouncement(data.settings.announcement || "");
        setCloseMessage(data.settings.closeMessage || "");
        setStages((data.settings.stages || []).join("\n"));
        setDeadline(toLocalInput(data.settings.deadline));
        setOpensAt(toLocalInput(data.settings.opensAt));
        setLiveOpen(Boolean(data.acceptance?.allowed));
        setLiveReason(data.acceptance?.reason || null);
      })
      .catch(() => setError("Unable to load recruitment settings"));
  }, []);

  async function save(payload: Record<string, unknown>) {
    setSaving(true);
    setMessage(null);
    setError(null);
    const res = await fetch("/api/admin/recruitment", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Save failed");
      return false;
    }
    setMessage("Recruitment settings updated.");
    await load();
    return true;
  }

  async function onSave(event: FormEvent) {
    event.preventDefault();
    await save({
      title,
      description,
      isOpen,
      announcement,
      closeMessage,
      stages: stages
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      opensAt: opensAt ? new Date(opensAt).toISOString() : null,
      deadline: deadline ? new Date(deadline).toISOString() : null,
    });
  }

  async function openRegistration() {
    await save({
      isOpen: true,
      opensAt: opensAt ? new Date(opensAt).toISOString() : null,
      deadline: deadline ? new Date(deadline).toISOString() : null,
      closeMessage,
    });
  }

  async function closeRegistration() {
    await save({
      isOpen: false,
      closeMessage,
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">
          Registration settings
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          Open first-selection registration, set an automatic close time, or
          close it with a custom message.
        </p>
      </div>

      <section className="max-w-2xl border border-emerald/10 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep">
              Live status
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">
              {liveOpen === null
                ? "Loading registration status…"
                : liveOpen
                  ? "Registration is open"
                  : "Registration is closed"}
            </p>
            {liveReason ? (
              <p className="mt-2 text-sm text-ink/60">{liveReason}</p>
            ) : null}
            {deadline ? (
              <p className="mt-2 text-sm text-ink/55">
                Auto-close: {formatDateTime(deadline)}
              </p>
            ) : (
              <p className="mt-2 text-sm text-ink/55">
                No automatic close time is set.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={saving || !loaded}
              onClick={() => void openRegistration()}
            >
              Open registration
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving || !loaded}
              onClick={() => void closeRegistration()}
            >
              Close registration
            </Button>
          </div>
        </div>
      </section>

      <form
        onSubmit={onSave}
        className="max-w-2xl space-y-4 border border-emerald/10 bg-white p-5"
      >
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-ink">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-sm border border-emerald/15 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-ink">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-sm border border-emerald/15 px-3 py-2"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-ink">
              Opens at (optional)
            </span>
            <input
              type="datetime-local"
              value={opensAt}
              onChange={(e) => setOpensAt(e.target.value)}
              className="w-full rounded-sm border border-emerald/15 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-ink">
              Auto-close at
            </span>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-sm border border-emerald/15 px-3 py-2"
            />
          </label>
        </div>
        <p className="text-xs text-ink/50">
          When the auto-close time is reached, new applications are blocked on
          the server even if the form is still visible.
        </p>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-ink">
            Custom close message
          </span>
          <textarea
            value={closeMessage}
            onChange={(e) => setCloseMessage(e.target.value)}
            rows={3}
            className="w-full rounded-sm border border-emerald/15 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-ink">
            Open announcement
          </span>
          <textarea
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            rows={3}
            className="w-full rounded-sm border border-emerald/15 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-ink">
            Stages (one per line)
          </span>
          <textarea
            value={stages}
            onChange={(e) => setStages(e.target.value)}
            rows={6}
            className="w-full rounded-sm border border-emerald/15 px-3 py-2"
          />
        </label>
        <Button type="submit" variant="secondary" disabled={saving || !loaded}>
          Save settings
        </Button>
      </form>

      {message ? <p className="text-sm text-emerald">{message}</p> : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
