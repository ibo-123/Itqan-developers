"use client";

import { useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  applicationSchema,
  type ApplicationInput,
} from "@/lib/validations/application";
import { GENDERS, TIME_COMMITMENTS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: "personal",
    title: "Your details",
    fields: ["fullName", "gender", "email", "phone", "department", "universityId"],
  },
  {
    id: "profiles",
    title: "Profiles",
    fields: ["githubUrl", "portfolioUrl", "linkedinUrl", "telegramHandle"],
  },
  {
    id: "skills",
    title: "Skills & time",
    fields: ["skills", "timeCommitment"],
  },
  {
    id: "projects",
    title: "Projects",
    fields: ["projects"],
  },
  {
    id: "about",
    title: "About you",
    fields: [
      "aboutYourself",
      "skillsJourney",
      "workedInGroupProjects",
      "groupProjectDetails",
    ],
  },
  { id: "review", title: "Review", fields: [] },
] as const;

type Gate = {
  allowed: boolean;
  reason?: string | null;
  settings?: { announcement?: string };
};

function filledProjects(projects: ApplicationInput["projects"] | undefined) {
  return (projects || []).filter(
    (project) => project.githubRepoUrl.trim() || project.deployedUrl?.trim(),
  );
}

export function ApplicationWizard({
  contactEmail,
  telegramUrl,
}: {
  contactEmail: string;
  telegramUrl?: string | null;
}) {
  const [step, setStep] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ trackingCode: string } | null>(null);
  const [gate, setGate] = useState<Gate | null>(null);
  const [skillDraft, setSkillDraft] = useState("");

  const form = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      fullName: "",
      gender: "" as ApplicationInput["gender"],
      email: "",
      phone: "",
      department: "",
      universityId: "",
      githubUrl: "",
      portfolioUrl: "",
      linkedinUrl: "",
      telegramHandle: "",
      skills: [],
      timeCommitment: "" as ApplicationInput["timeCommitment"],
      projects: [{ githubRepoUrl: "", deployedUrl: "" }],
      aboutYourself: "",
      skillsJourney: "",
      workedInGroupProjects: "" as ApplicationInput["workedInGroupProjects"],
      groupProjectDetails: "",
    },
    mode: "onTouched",
  });

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    getValues,
    control,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "projects",
  });

  const values = watch();
  const skills = values.skills || [];

  useEffect(() => {
    fetch("/api/recruitment")
      .then((res) => res.json())
      .then((data) =>
        setGate({
          allowed: Boolean(data.acceptance?.allowed),
          reason: data.acceptance?.reason,
          settings: data.settings,
        }),
      )
      .catch(() => setGate({ allowed: true }));
  }, []);

  const progress = useMemo(
    () => Math.round(((step + 1) / STEPS.length) * 100),
    [step],
  );

  function addSkill() {
    const next = skillDraft.trim();
    if (!next) return;
    if (skills.some((skill) => skill.toLowerCase() === next.toLowerCase())) {
      setSkillDraft("");
      return;
    }
    setValue("skills", [...skills, next], { shouldValidate: true });
    setSkillDraft("");
  }

  function removeSkill(skill: string) {
    setValue(
      "skills",
      skills.filter((item) => item !== skill),
      { shouldValidate: true },
    );
  }

  async function nextStep() {
    if (STEPS[step].id === "projects") {
      const cleaned = filledProjects(getValues("projects")).map((project) => ({
        githubRepoUrl: project.githubRepoUrl || "",
        deployedUrl: project.deployedUrl || "",
      }));
      setValue("projects", cleaned.length ? cleaned : [], {
        shouldValidate: false,
      });
      if (cleaned.length) {
        const ok = await trigger("projects");
        if (!ok) return;
      } else {
        clearErrors("projects");
      }
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
      return;
    }

    const fieldsToCheck = [...STEPS[step].fields] as (keyof ApplicationInput)[];
    if (fieldsToCheck.length) {
      const ok = await trigger(fieldsToCheck);
      if (!ok) return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function onSubmit(data: ApplicationInput) {
    setSubmitError(null);
    const payload = {
      ...data,
      projects: filledProjects(data.projects),
    };
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) {
        setSubmitError(body.error || "Submission failed. Please try again.");
        return;
      }
      setSuccess({ trackingCode: body.trackingCode });
    } catch {
      setSubmitError("Network error. Please check your connection.");
    }
  }

  if (gate && !gate.allowed) {
    return (
      <div className="border border-emerald/15 bg-white px-6 py-10 text-center">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Applications closed
        </h2>
        <p className="mx-auto mt-3 max-w-md text-ink/70">
          {gate.reason || "Recruitment is currently closed."}
        </p>
        <ContactNote contactEmail={contactEmail} telegramUrl={telegramUrl} />
      </div>
    );
  }

  if (success) {
    return (
      <div className="border border-emerald/15 bg-white px-6 py-12 text-center sm:px-10">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald" />
        <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
          Application submitted
        </h2>
        <p className="mx-auto mt-3 max-w-md text-ink/70">
          This is the first selection. Save your tracking code to check the
          review result later.
        </p>
        <p className="mt-6 inline-block border border-gold/40 bg-soft px-4 py-3 font-mono text-lg tracking-wider text-emerald">
          {success.trackingCode}
        </p>
        <div className="mt-8">
          <Button href="/status" variant="secondary">
            Track application status
          </Button>
        </div>
        <ContactNote contactEmail={contactEmail} telegramUrl={telegramUrl} />
      </div>
    );
  }

  const timeLabel =
    TIME_COMMITMENTS.find((item) => item.id === values.timeCommitment)?.label ||
    values.timeCommitment;

  return (
    <div className="border border-emerald/15 bg-white">
      <div className="border-b border-emerald/10 px-5 py-5 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Step {step + 1} of {STEPS.length}
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-ink">
              {STEPS[step].title}
            </h2>
          </div>
          <p className="text-sm text-ink/50">{progress}%</p>
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-soft">
          <div
            className="h-full rounded-full bg-emerald transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <ol className="mt-4 hidden gap-2 sm:flex">
          {STEPS.map((item, index) => (
            <li
              key={item.id}
              className={cn(
                "flex-1 border-b-2 pb-2 text-[11px] uppercase tracking-[0.12em]",
                index === step
                  ? "border-emerald text-emerald"
                  : index < step
                    ? "border-gold/60 text-ink/55"
                    : "border-emerald/10 text-ink/35",
              )}
            >
              {item.title}
            </li>
          ))}
        </ol>
        {gate?.settings?.announcement ? (
          <p className="mt-4 text-sm text-ink/60">{gate.settings.announcement}</p>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit(onSubmit, () => {
          setError("root", { message: "Please review the highlighted fields." });
        })}
        className="space-y-6 px-5 py-6 sm:px-8"
        noValidate
      >
        {step === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name *" error={errors.fullName?.message}>
              <input className={inputClass} autoComplete="name" {...register("fullName")} />
            </Field>
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium text-ink">Gender *</legend>
              <div className="grid grid-cols-2 gap-2">
                {GENDERS.map((option) => {
                  const active = values.gender === option.id;
                  return (
                    <label
                      key={option.id}
                      className={cn(
                        "cursor-pointer border px-3 py-2.5 text-center text-sm transition",
                        active
                          ? "border-emerald bg-emerald/10 text-emerald"
                          : "border-emerald/15 text-ink/70 hover:border-emerald/40",
                      )}
                    >
                      <input
                        type="radio"
                        value={option.id}
                        className="sr-only"
                        {...register("gender")}
                      />
                      {option.label}
                    </label>
                  );
                })}
              </div>
              {errors.gender ? (
                <p className="mt-1 text-xs text-red-700">{errors.gender.message}</p>
              ) : null}
            </fieldset>
            <Field label="Email *" error={errors.email?.message}>
              <input type="email" className={inputClass} autoComplete="email" {...register("email")} />
            </Field>
            <Field label="Phone number *" error={errors.phone?.message}>
              <input className={inputClass} autoComplete="tel" {...register("phone")} />
            </Field>
            <Field label="Department *" error={errors.department?.message}>
              <input className={inputClass} {...register("department")} />
            </Field>
            <Field
              label="University ID *"
              error={errors.universityId?.message}
              className="sm:col-span-2"
            >
              <input className={inputClass} {...register("universityId")} />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-4">
            <Field label="GitHub profile link *" error={errors.githubUrl?.message}>
              <input
                className={inputClass}
                placeholder="https://github.com/username"
                {...register("githubUrl")}
              />
            </Field>
            <Field
              label="Portfolio link (optional)"
              error={errors.portfolioUrl?.message}
            >
              <input
                className={inputClass}
                placeholder="https://"
                {...register("portfolioUrl")}
              />
            </Field>
            <Field label="LinkedIn profile *" error={errors.linkedinUrl?.message}>
              <input
                className={inputClass}
                placeholder="https://linkedin.com/in/username"
                {...register("linkedinUrl")}
              />
            </Field>
            <Field label="Telegram handle *" error={errors.telegramHandle?.message}>
              <input
                className={inputClass}
                placeholder="@username"
                {...register("telegramHandle")}
              />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">Skills *</p>
              <p className="mb-3 text-sm text-ink/55">
                Add the skills you currently have. Press Enter or Add after each one.
              </p>
              <div className="flex gap-2">
                <input
                  className={inputClass}
                  value={skillDraft}
                  placeholder="e.g. JavaScript, UI design, Python"
                  onChange={(event) => setSkillDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addSkill();
                    }
                  }}
                />
                <Button type="button" variant="secondary" onClick={addSkill}>
                  Add
                </Button>
              </div>
              {skills.length ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <li
                      key={skill}
                      className="inline-flex items-center gap-2 border border-emerald/15 bg-soft px-3 py-1.5 text-sm text-ink"
                    >
                      {skill}
                      <button
                        type="button"
                        className="text-ink/45 hover:text-red-700"
                        aria-label={`Remove ${skill}`}
                        onClick={() => removeSkill(skill)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              {errors.skills ? (
                <p className="mt-2 text-xs text-red-700">{errors.skills.message}</p>
              ) : null}
            </div>

            <fieldset>
              <legend className="mb-3 text-sm font-medium text-ink">
                Time you can spend *
              </legend>
              <div className="grid gap-2 sm:grid-cols-5">
                {TIME_COMMITMENTS.map((option) => {
                  const active = values.timeCommitment === option.id;
                  return (
                    <label
                      key={option.id}
                      className={cn(
                        "cursor-pointer border px-3 py-3 text-center text-sm transition",
                        active
                          ? "border-emerald bg-emerald/10 text-emerald"
                          : "border-emerald/15 text-ink/70 hover:border-emerald/40",
                      )}
                    >
                      <input
                        type="radio"
                        value={option.id}
                        className="sr-only"
                        {...register("timeCommitment")}
                      />
                      {option.label}
                    </label>
                  );
                })}
              </div>
              {errors.timeCommitment ? (
                <p className="mt-2 text-xs text-red-700">
                  {errors.timeCommitment.message}
                </p>
              ) : null}
            </fieldset>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-ink/65">
              Add projects you have worked on. For each project, include the GitHub
              repository link and an optional deployed link.
            </p>
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="border border-emerald/10 bg-soft/40 px-4 py-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-medium text-ink">
                    Project {index + 1}
                  </p>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-sm text-red-700 hover:underline"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
                <div className="grid gap-3">
                  <Field
                    label="GitHub repository link *"
                    error={errors.projects?.[index]?.githubRepoUrl?.message}
                  >
                    <input
                      className={inputClass}
                      placeholder="https://github.com/username/project"
                      {...register(`projects.${index}.githubRepoUrl`)}
                    />
                  </Field>
                  <Field
                    label="Deployed link (optional)"
                    error={errors.projects?.[index]?.deployedUrl?.message}
                  >
                    <input
                      className={inputClass}
                      placeholder="https://"
                      {...register(`projects.${index}.deployedUrl`)}
                    />
                  </Field>
                </div>
              </div>
            ))}
            {errors.projects && !Array.isArray(errors.projects) ? (
              <p className="text-xs text-red-700">{errors.projects.message}</p>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => append({ githubRepoUrl: "", deployedUrl: "" })}
            >
              <Plus className="h-4 w-4" />
              Add another project
            </Button>
          </div>
        )}

        {step === 4 && (
          <div className="grid gap-4">
            <Field
              label="Tell us about yourself *"
              error={errors.aboutYourself?.message}
            >
              <textarea
                rows={4}
                className={inputClass}
                {...register("aboutYourself")}
              />
            </Field>
            <Field
              label="Your skills and learning journey *"
              error={errors.skillsJourney?.message}
            >
              <textarea
                rows={4}
                className={inputClass}
                {...register("skillsJourney")}
              />
            </Field>
            <fieldset>
              <legend className="mb-3 text-sm font-medium text-ink">
                Have you worked in group projects? *
              </legend>
              <div className="flex gap-3">
                {(["yes", "no"] as const).map((option) => (
                  <label
                    key={option}
                    className={cn(
                      "cursor-pointer border px-4 py-2 text-sm capitalize",
                      values.workedInGroupProjects === option
                        ? "border-emerald bg-emerald/10 text-emerald"
                        : "border-emerald/15 text-ink/70",
                    )}
                  >
                    <input
                      type="radio"
                      value={option}
                      className="sr-only"
                      {...register("workedInGroupProjects")}
                    />
                    {option}
                  </label>
                ))}
              </div>
              {errors.workedInGroupProjects ? (
                <p className="mt-2 text-xs text-red-700">
                  {errors.workedInGroupProjects.message}
                </p>
              ) : null}
            </fieldset>
            {values.workedInGroupProjects === "yes" ? (
              <Field
                label="Describe your group project experience *"
                error={errors.groupProjectDetails?.message}
              >
                <textarea
                  rows={4}
                  className={inputClass}
                  {...register("groupProjectDetails")}
                />
              </Field>
            ) : null}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3 text-sm text-ink/80">
            <ReviewRow label="Full name" value={values.fullName} />
            <ReviewRow
              label="Gender"
              value={GENDERS.find((item) => item.id === values.gender)?.label}
            />
            <ReviewRow label="Email" value={values.email} />
            <ReviewRow label="Phone" value={values.phone} />
            <ReviewRow label="Department" value={values.department} />
            <ReviewRow label="University ID" value={values.universityId} />
            <ReviewRow label="GitHub" value={values.githubUrl} />
            <ReviewRow label="Portfolio" value={values.portfolioUrl || "—"} />
            <ReviewRow label="LinkedIn" value={values.linkedinUrl} />
            <ReviewRow
              label="Telegram"
              value={values.telegramHandle ? `@${values.telegramHandle.replace(/^@/, "")}` : "—"}
            />
            <ReviewRow label="Skills" value={skills.join(", ") || "—"} />
            <ReviewRow label="Time" value={timeLabel} />
            <ReviewRow
              label="Projects"
              value={
                filledProjects(values.projects)
                  .map((project) => project.githubRepoUrl)
                  .join(" · ") || "None listed"
              }
            />
            <ReviewRow label="About yourself" value={values.aboutYourself} />
            <ReviewRow label="Skills and journey" value={values.skillsJourney} />
            <ReviewRow
              label="Group projects"
              value={
                values.workedInGroupProjects === "yes"
                  ? values.groupProjectDetails || "Yes"
                  : values.workedInGroupProjects === "no"
                    ? "No"
                    : "—"
              }
            />
            <div className="pt-2">
              <button
                type="button"
                className="text-sm text-emerald hover:underline"
                onClick={() => setStep(0)}
              >
                Edit previous answers
              </button>
            </div>
          </div>
        )}

        {submitError ? (
          <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {submitError}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-3 border-t border-emerald/10 pt-5 sm:flex-row sm:justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (step === 3 && fields.length === 0) {
                append({ githubRepoUrl: "", deployedUrl: "" });
              }
              setStep((s) => Math.max(0, s - 1));
            }}
            disabled={step === 0 || isSubmitting}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" variant="secondary" onClick={nextStep}>
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" variant="secondary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting…
                </>
              ) : (
                "Submit application"
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

const inputClass =
  "w-full rounded-sm border border-emerald/15 bg-soft/60 px-3 py-2.5 text-sm text-ink outline-none transition focus:border-emerald focus:ring-2 focus:ring-emerald/15";

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-red-700">{error}</span> : null}
    </label>
  );
}

function ContactNote({
  contactEmail,
  telegramUrl,
}: {
  contactEmail: string;
  telegramUrl?: string | null;
}) {
  return (
    <p className="mx-auto mt-6 max-w-md text-sm text-ink/60">
      Need help? Email{" "}
      <a href={`mailto:${contactEmail}`} className="font-medium text-emerald hover:underline">
        {contactEmail}
      </a>
      {telegramUrl ? (
        <>
          {" "}
          or message the team on{" "}
          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-emerald hover:underline"
          >
            Telegram
          </a>
        </>
      ) : null}
      .
    </p>
  );
}

function ReviewRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-emerald/10 py-2 sm:flex-row sm:justify-between">
      <span className="text-ink/45">{label}</span>
      <span className="max-w-xl break-words font-medium text-ink sm:text-right">
        {value || "—"}
      </span>
    </div>
  );
}
