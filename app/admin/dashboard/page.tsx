"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/StatCard";
import { GENDERS } from "@/lib/constants";

type Stats = {
  totalApplications: number;
  submitted: number;
  underReview: number;
  accepted: number;
  rejected: number;
  byDepartment: { department: string; count: number }[];
  byGender: { gender: string; count: number }[];
};

export default function DashboardOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load stats");
        setStats(data);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">
          First selection overview
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          Review submitted applications and update first-selection status.
        </p>
      </div>

      {error ? (
        <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      {!stats && !error ? (
        <p className="text-sm text-ink/55">Loading dashboard data…</p>
      ) : null}

      {stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total applications" value={stats.totalApplications} />
            <StatCard label="Submitted / new" value={stats.submitted} />
            <StatCard label="Under review" value={stats.underReview} />
            <StatCard label="Passed first selection" value={stats.accepted} />
            <StatCard label="Not selected" value={stats.rejected} />
          </div>

          <section className="border border-emerald/10 bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-ink">
                Applications by department
              </h2>
              <div className="flex flex-wrap gap-3 text-sm">
                <Link
                  href="/admin/dashboard/settings"
                  className="text-emerald hover:underline"
                >
                  Open or close registration
                </Link>
                <Link
                  href="/admin/dashboard/applications"
                  className="text-emerald hover:underline"
                >
                  Review applications
                </Link>
              </div>
            </div>
            {stats.byDepartment?.length === 0 ? (
              <p className="text-sm text-ink/55">No applications yet.</p>
            ) : (
              <ul className="divide-y divide-emerald/10">
                {(stats.byDepartment || []).map((row) => (
                  <li
                    key={row.department}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <span className="text-ink">{row.department}</span>
                    <span className="font-medium text-emerald">{row.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="border border-emerald/10 bg-white p-5">
            <h2 className="font-display text-lg font-semibold text-ink">
              Applications by gender
            </h2>
            {stats.byGender?.length === 0 ? (
              <p className="mt-3 text-sm text-ink/55">No applications yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-emerald/10">
                {(stats.byGender || []).map((row) => (
                  <li
                    key={row.gender}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <span className="text-ink">
                      {GENDERS.find((item) => item.id === row.gender)?.label ||
                        row.gender}
                    </span>
                    <span className="font-medium text-emerald">{row.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
