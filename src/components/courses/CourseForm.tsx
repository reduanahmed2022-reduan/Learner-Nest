"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Save, X } from "lucide-react";
import { apiFetch, uploadImage } from "@/lib/api";
import {
  CATEGORIES as SHARED_CATEGORIES,
  LEVELS as SHARED_LEVELS,
} from "@/lib/constants";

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

function extractUrl(result: unknown): string {
  if (typeof result === "string" && result.trim()) return result.trim();
  if (result && typeof result === "object") {
    const value = result as Record<string, unknown>;
    if (typeof value.url === "string" && value.url) return value.url;
    if (typeof value.secure_url === "string" && value.secure_url) return value.secure_url;
    const data = value.data as Record<string, unknown> | undefined;
    if (data && typeof data.url === "string" && data.url) return data.url;
  }
  throw new Error("The upload did not return an image URL.");
}

const CATEGORIES: string[] = [...SHARED_CATEGORIES];
const LEVELS: string[] = [...SHARED_LEVELS];
// The API only accepts Online or Offline (case-insensitive).
const MODES = ["Online", "Offline"];

function normalizeChoice(value: string | undefined, choices: string[]): string {
  const match = choices.find((choice) => choice.toLowerCase() === String(value ?? "").trim().toLowerCase());
  return match ?? choices[0];
}

type Field =
  | "title"
  | "category"
  | "level"
  | "mode"
  | "duration"
  | "price"
  | "thumbnail"
  | "description";
type FormState = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

export type CourseInitial = {
  id?: string;
  _id?: string;
  title?: string;
  category?: string;
  level?: string;
  mode?: string;
  duration?: string | number;
  price?: string | number;
  thumbnail?: string;
  description?: string;
};

export type CourseFormProps = {
  initial?: CourseInitial | null;
  onSaved?: (course: unknown) => void;
  /** Alias used by the my-courses editor to close the dialog after saving. */
  onDone?: (course?: unknown) => void;
};

function validate(values: FormState): Errors {
  const errors: Errors = {};

  if (!values.title.trim()) errors.title = "Title is required.";
  else if (values.title.trim().length < 5) errors.title = "Use at least 5 characters.";

  if (!values.category) errors.category = "Choose a category.";
  if (!LEVELS.includes(values.level)) errors.level = "Choose a course level.";
  if (!MODES.includes(values.mode)) errors.mode = "Choose a delivery mode.";

  if (!values.duration.trim()) errors.duration = "Add the course duration.";

  const price = Number(values.price);
  if (values.price.trim() === "" || !Number.isFinite(price) || price < 0) {
    errors.price = "Enter a valid price. Use 0 for a free course.";
  }

  if (!values.thumbnail.trim()) errors.thumbnail = "Upload a cover or paste an image URL.";

  if (!values.description.trim()) errors.description = "Description is required.";
  else if (values.description.trim().length < 20) {
    errors.description = "Write at least 20 characters.";
  }

  return errors;
}

const inputClass =
  "block w-full rounded-xl border border-[#E3DCCF] bg-white px-3.5 py-2.5 text-sm text-[#2F2A24] outline-none transition placeholder:text-[#A79E91] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20";

function Labeled({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-[#2F2A24]">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-[#8A8175]">{hint}</span> : null}
      {error ? <span className="mt-1 block text-xs font-medium text-[#D9483C]">{error}</span> : null}
    </label>
  );
}

export default function CourseForm({ initial, onSaved, onDone }: CourseFormProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const courseId = initial?.id ?? initial?._id ?? "";

  const [form, setForm] = useState<FormState>(() => ({
    title: initial?.title ?? "",
    category: initial?.category ?? "",
    level: normalizeChoice(initial?.level, LEVELS),
    mode: normalizeChoice(initial?.mode, MODES),
    duration: initial?.duration != null ? String(initial.duration) : "",
    price: initial?.price != null ? String(initial.price) : "0",
    thumbnail: initial?.thumbnail ?? "",
    description: initial?.description ?? "",
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  function setField(field: Field, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  async function handleImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (!uploadImage) {
      toast.error("Image upload is not configured.");
      return;
    }

    setUploading(true);
    try {
      const url = extractUrl(await uploadImage(file));
      setField("thumbnail", url);
      toast.success("Cover image uploaded");
    } catch (error) {
      toast.error(messageOf(error, "Could not upload the image."));
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        level: form.level,
        mode: form.mode,
        duration: form.duration.trim(),
        price: Number(form.price),
        thumbnail: form.thumbnail.trim(),
        description: form.description.trim(),
      };

      // apiFetch prefixes NEXT_PUBLIC_API_URL (which ends in /api), so these are
      // POST /api/courses and PATCH /api/courses/:id, both with auth: true.
      const saved = unwrap(
        courseId
          ? await apiFetch<unknown>(`/courses/${courseId}`, {
              method: "PATCH",
              body: payload,
              auth: true,
            })
          : await apiFetch<unknown>("/courses", {
              method: "POST",
              body: payload,
              auth: true,
            })
      );

      toast.success(courseId ? "Course updated successfully" : "Course created successfully");
      onSaved?.(saved);
      onDone?.(saved);
    } catch (error) {
      toast.error(messageOf(error, "Could not save the course."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[#ECE6DA] bg-white p-5 shadow-sm md:p-7"
    >
      <div className="mb-6">
        <h2 className="text-lg font-bold tracking-tight text-[#2F2A24]">
          {courseId ? "Edit course" : "Create a new course"}
        </h2>
        <p className="mt-1 text-sm text-[#8A8175]">
          Share what you know. You can refine the details any time.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <Labeled label="Course title" error={errors.title}>
            <input
              className={inputClass}
              value={form.title}
              onChange={(event) => setField("title", event.target.value)}
              placeholder="e.g. Practical Web Development"
              maxLength={120}
            />
          </Labeled>
        </div>

        <Labeled label="Category" error={errors.category}>
          <select
            className={inputClass}
            value={form.category}
            onChange={(event) => setField("category", event.target.value)}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Labeled>

        <Labeled label="Duration" error={errors.duration} hint="For example: 8 weeks or 24 hours">
          <input
            className={inputClass}
            value={form.duration}
            onChange={(event) => setField("duration", event.target.value)}
            placeholder="8 weeks"
          />
        </Labeled>

        <Labeled label="Level" error={errors.level}>
          <select
            className={inputClass}
            value={form.level}
            onChange={(event) => setField("level", event.target.value)}
          >
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </option>
            ))}
          </select>
        </Labeled>

        <Labeled label="Mode" error={errors.mode}>
          <select
            className={inputClass}
            value={form.mode}
            onChange={(event) => setField("mode", event.target.value)}
          >
            {MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </option>
            ))}
          </select>
        </Labeled>

        <Labeled label="Price" error={errors.price} hint="Use 0 to publish a free course">
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#8A8175]">
              $
            </span>
            <input
              type="number"
              min={0}
              step="0.01"
              className={`${inputClass} pl-7`}
              value={form.price}
              onChange={(event) => setField("price", event.target.value)}
              placeholder="0"
            />
          </div>
        </Labeled>
      </div>

      <div className="mt-5">
        <Labeled label="Description" error={errors.description}>
          <textarea
            className={`${inputClass} min-h-32 resize-y`}
            value={form.description}
            onChange={(event) => setField("description", event.target.value)}
            placeholder="What will students learn? Who is this course for?"
            maxLength={2000}
          />
        </Labeled>
      </div>

      <div className="mt-5">
        <Labeled label="Cover image" error={errors.thumbnail}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex-1 space-y-2">
              <input
                className={inputClass}
                value={form.thumbnail}
                onChange={(event) => setField("thumbnail", event.target.value)}
                placeholder="Paste an image URL"
              />
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => void handleImage(event.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E3DCCF] bg-[#FAF7F0] px-3.5 py-2 text-sm font-semibold text-[#4F46E5] transition hover:border-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  )}
                  {uploading ? "Uploading…" : "Upload cover"}
                </button>
                {form.thumbnail ? (
                  <button
                    type="button"
                    onClick={() => setField("thumbnail", "")}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-[#8A8175] transition hover:bg-[#FAF7F0] hover:text-[#D9483C]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                ) : null}
              </div>
            </div>
            <div
              className="h-28 w-full shrink-0 rounded-xl border border-[#ECE6DA] bg-cover bg-center sm:w-48"
              style={
                form.thumbnail
                  ? { backgroundImage: `url(${form.thumbnail})` }
                  : { backgroundImage: "linear-gradient(135deg, #EEF2FF, #FFF1EE)" }
              }
              role="img"
              aria-label="Course cover preview"
            />
          </div>
        </Labeled>
      </div>

      <div className="mt-6 rounded-xl border border-[#ECE6DA] bg-[#FFF9F3] px-4 py-3 text-sm text-[#6B6459]">
        <span className="font-semibold text-[#4F46E5]">Free plan: up to 2 courses</span>
        <span className="mx-2 text-[#C9BFAF]">·</span>
        Upgrade to Pro to publish an unlimited catalogue.
      </div>

      <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#ECE6DA] pt-5">
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4338CA] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          {saving ? "Saving…" : courseId ? "Save changes" : "Create course"}
        </button>
      </div>
    </form>
  );
}
