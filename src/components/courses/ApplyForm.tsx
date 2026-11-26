"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2, Info, Loader2, Send } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { SIGN_IN_PATH } from "@/lib/constants";
import { useAuth } from "@/hooks/useAuth";

function unwrap(response: unknown): unknown {
  if (response && typeof response === "object" && "data" in response) {
    return (response as { data: unknown }).data;
  }
  return response;
}

function messageOf(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (error && typeof error === "object") {
    const value = error as Record<string, unknown>;
    if (typeof value.message === "string" && value.message) return value.message;
    const response = value.response as Record<string, unknown> | undefined;
    if (response && typeof response.message === "string") return response.message;
  }
  return fallback;
}

function statusOf(error: unknown): number | undefined {
  if (error && typeof error === "object") {
    const value = error as Record<string, unknown>;
    if (typeof value.status === "number") return value.status;
    if (typeof value.statusCode === "number") return value.statusCode;
    const response = value.response as Record<string, unknown> | undefined;
    if (response && typeof response.status === "number") return response.status;
  }
  return undefined;
}

function looksDuplicate(error: unknown): boolean {
  if (statusOf(error) === 409) return true;
  return /already|duplicate|existing|applied/.test(messageOf(error, "").toLowerCase());
}

function toList(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) return data as Record<string, unknown>[];
  if (data && typeof data === "object") {
    const value = data as Record<string, unknown>;
    for (const key of ["enrollments", "results", "items", "data"]) {
      if (Array.isArray(value[key])) return value[key] as Record<string, unknown>[];
    }
  }
  return [];
}

function matchesCourse(item: Record<string, unknown>, courseId: string): boolean {
  if (item.withdrawn === true || item.status === "withdrawn") return false;
  const course = item.course as Record<string, unknown> | undefined;
  const candidate = item.courseId ?? item.course_id ?? course?._id ?? course?.id ?? course;

  if (candidate && typeof candidate === "object") {
    const object = candidate as Record<string, unknown>;
    return String(object._id ?? object.id ?? "") === String(courseId);
  }
  return candidate != null && String(candidate) === String(courseId);
}

type FormValues = {
  phone: string;
  preferredSchedule: string;
  note: string;
};
type Field = keyof FormValues;
type Errors = Partial<Record<Field, string>>;

const SCHEDULES = ["Weekday evenings", "Weekends", "Morning sessions", "Flexible"];

function validate(values: FormValues): Errors {
  const errors: Errors = {};

  if (!values.phone.trim()) errors.phone = "A phone number is required.";
  else if (!/^[+\d][\d\s()-]{6,20}$/.test(values.phone.trim())) {
    errors.phone = "Enter a valid phone number.";
  }
  if (!values.preferredSchedule) errors.preferredSchedule = "Choose a preferred schedule.";

  return errors;
}

const inputClass =
  "block w-full rounded-xl border border-[#E3DCCF] bg-white px-3.5 py-2.5 text-sm text-[#2F2A24] outline-none transition placeholder:text-[#A79E91] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20";

function Notice({
  title,
  text,
  href,
  linkLabel,
}: {
  title: string;
  text: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <section className="rounded-2xl border border-[#E3DCCF] bg-white p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-[#4F46E5]">
          <Info className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-base font-bold text-[#2F2A24]">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#6B6459]">{text}</p>
          {href && linkLabel ? (
            <Link
              href={href}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] hover:text-[#4338CA]"
            >
              {linkLabel}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Loading() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#ECE6DA] bg-white px-6 py-8 text-sm font-medium text-[#6B6459]">
      <Loader2 className="h-4 w-4 animate-spin text-[#4F46E5]" aria-hidden="true" />
      Checking enrollment status…
    </div>
  );
}

export type ApplyFormProps = {
  courseId: string;
};

export default function ApplyForm({ courseId }: ApplyFormProps) {
  const { user, ready, isAuthenticated } = useAuth();
  const role = user?.role ?? "student";

  const [form, setForm] = useState<FormValues>({
    phone: "",
    preferredSchedule: "",
    note: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [checking, setChecking] = useState(true);
  const [duplicate, setDuplicate] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(async () => {
      if (!ready || !isAuthenticated || role !== "student") {
        if (active) setChecking(false);
        return;
      }

      if (active) setChecking(true);
      try {
        // GET /api/enrollments/my-enrollments (apiFetch adds the /api base).
        const response = await apiFetch<unknown>("/enrollments/my-enrollments", { auth: true });
        const found = toList(unwrap(response)).some((item) => matchesCourse(item, courseId));
        if (active) setDuplicate(found);
      } catch {
        // A failed pre-check must not block the application form.
        if (active) setDuplicate(false);
      } finally {
        if (active) setChecking(false);
      }
    });

    return () => {
      active = false;
    };
  }, [courseId, ready, isAuthenticated, role]);

  function setField(field: Field, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please complete the required fields.");
      return;
    }

    setSubmitting(true);
    try {
      // POST /api/enrollments with auth: true.
      const response = await apiFetch<unknown>("/enrollments", {
        method: "POST",
        auth: true,
        body: {
          courseId,
          studentPhone: form.phone.trim(),
          preferredSchedule: form.preferredSchedule,
          note: form.note.trim(),
        },
      });

      const data = unwrap(response);
      if (data && typeof data === "object") {
        const value = data as Record<string, unknown>;
        if (value.success === false) {
          const message = String(value.message ?? "Could not submit your application.");
          if (
            value.status === 409 ||
            /already|duplicate|existing|applied/.test(message.toLowerCase())
          ) {
            setDuplicate(true);
            toast.info("You already have an application for this course.");
            return;
          }
          throw new Error(message);
        }
      }

      setSubmitted(true);
      toast.success("Application submitted successfully!");
    } catch (error) {
      if (looksDuplicate(error)) {
        setDuplicate(true);
        toast.info("You already have an application for this course.");
      } else {
        toast.error(messageOf(error, "Could not submit your application."));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) return <Loading />;

  if (!isAuthenticated) {
    return (
      <Notice
        title="Sign in to apply"
        text="You need a student account before you can apply to a course."
        href={SIGN_IN_PATH}
        linkLabel="Go to sign in"
      />
    );
  }

  if (role !== "student") {
    return (
      <Notice
        title="Applications are for students"
        text="This form is only available on student accounts. Browse courses from a student profile to apply."
      />
    );
  }

  if (checking) return <Loading />;

  if (duplicate || submitted) {
    return (
      <Notice
        title={submitted ? "Application sent" : "You've already applied"}
        text={
          submitted
            ? "Your application is now in the instructor's queue. You can follow its status any time."
            : "You already have an application for this course. There's no need to send another one."
        }
        href="/dashboard/student/my-enrollments"
        linkLabel="Go to My Enrollments"
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[#ECE6DA] bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-6 flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FF6B5C]/10 text-[#D9483C]">
          <Send className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#2F2A24]">Apply to this course</h2>
          <p className="mt-1 text-sm text-[#8A8175]">
            Tell the instructor how to reach you and when you prefer to learn.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-[#2F2A24]">Phone number</span>
          <input
            className={inputClass}
            type="tel"
            value={form.phone}
            onChange={(event) => setField("phone", event.target.value)}
            placeholder="+1 555 000 1234"
          />
          {errors.phone ? (
            <span className="mt-1 block text-xs font-medium text-[#D9483C]">{errors.phone}</span>
          ) : null}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-[#2F2A24]">
            Preferred schedule
          </span>
          <select
            className={inputClass}
            value={form.preferredSchedule}
            onChange={(event) => setField("preferredSchedule", event.target.value)}
          >
            <option value="">Select a schedule</option>
            {SCHEDULES.map((schedule) => (
              <option key={schedule} value={schedule}>
                {schedule}
              </option>
            ))}
          </select>
          {errors.preferredSchedule ? (
            <span className="mt-1 block text-xs font-medium text-[#D9483C]">
              {errors.preferredSchedule}
            </span>
          ) : null}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-[#2F2A24]">
            Note to the instructor <span className="font-normal text-[#A79E91]">(optional)</span>
          </span>
          <textarea
            className={`${inputClass} min-h-28 resize-y`}
            value={form.note}
            onChange={(event) => setField("note", event.target.value)}
            placeholder="Anything you'd like the instructor to know?"
            maxLength={1000}
          />
        </label>
      </div>

      <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#ECE6DA] pt-5">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-w-40 items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4338CA] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          )}
          {submitting ? "Sending…" : "Send application"}
        </button>
      </div>
    </form>
  );
}
