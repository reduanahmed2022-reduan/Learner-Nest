"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ImagePlus, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { API_URL, apiFetch, uploadImage, type ApiFetchOptions } from "@/lib/api";
import {
  normalizeUser,
  PROFILE_UPDATED_EVENT,
  updateStoredUser,
} from "@/lib/auth";
import type { AuthUser } from "@/lib/types";

function apiPath(path: string): string {
  return /\/api\/?$/i.test(API_URL) ? path.replace(/^\/api(?=\/|$)/, "") : path;
}

function request<T>(path: string, options?: ApiFetchOptions): Promise<T> {
  return apiFetch<T>(apiPath(path), { ...options, auth: true });
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const labelClass = "mb-1.5 block text-xs font-bold text-slate-600";

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.resolve().then(async () => {
      setError("");
      try {
        const data = await request<{ user?: unknown }>("/api/auth/me");
        const normalized = normalizeUser(data?.user);

        if (!normalized) {
          const message = "Could not load your profile";
          setError(message);
          toast.error(message);
          return;
        }

        setProfile(normalized);
        setName(normalized.name || "");
        setPhone(normalized.phone || "");
        setBio(normalized.bio || "");
        setImage(normalized.image || "");
      } catch (errorValue) {
        const message = messageOf(errorValue, "Could not load your profile");
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    });
  }, []);

  const handleImage = async (file?: File) => {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller");
      return;
    }

    // The server sniffs real file signatures; block only obviously non-image
    // MIME types so valid files with an empty type are not rejected here.
    if (file.type && !file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }

    setUploading(true);

    try {
      setImage(await uploadImage(file));
      toast.success("Profile picture uploaded — don't forget to save");
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Image upload failed"));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);

    try {
      const data = await request<{ user?: unknown }>("/api/auth/me", {
        method: "PUT",
        body: {
          name: name.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          image,
        },
      });

      const updated =
        normalizeUser(data?.user) ||
        ({
          ...(profile || ({} as AuthUser)),
          name: name.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          image,
        } as AuthUser);

      setProfile(updated);
      updateStoredUser(updated);
      window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
      await refresh();

      toast.success("Profile updated successfully");
    } catch (errorValue) {
      toast.error(messageOf(errorValue, "Could not update profile"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  const plan = profile?.plan || user?.plan || "free";

  return (
    <div className="space-y-6">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Update Profile</h2>
          <p className="mt-1 text-sm text-slate-500">
            Keep your details current so the community can reach you.
          </p>
        </div>

        <form
          onSubmit={(event) => void handleSave(event)}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center gap-5">
            <label
              htmlFor="profile-image"
              className="relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-2xl font-black text-indigo-700 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2"
            >
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt={name} className="h-full w-full object-cover" />
              ) : (
                name.slice(0, 1).toUpperCase() || "?"
              )}
              <input
                id="profile-image"
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                aria-label="Change profile picture"
                className="sr-only"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  void handleImage(file);
                }}
              />
            </label>
            <div>
              <span
                aria-live="polite"
                className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                {uploading ? "Uploading…" : "Change picture"}
              </span>
              <p className="mt-2 text-xs text-slate-400">
                Images are uploaded securely and saved with your profile.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="full-name" className={labelClass}>
                Full name
              </label>
              <input
                id="full-name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>
                Email (read-only)
              </label>
              <input
                id="email"
                value={profile?.email || user?.email || ""}
                readOnly
                className={`${inputClass} bg-slate-50 text-slate-500`}
              />
            </div>
            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone
              </label>
              <input
                id="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="bio" className={labelClass}>
                Short bio
              </label>
              <textarea
                id="bio"
                rows={4}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Tell the community a little about yourself…"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-7 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </form>
      </div>

      <aside className="space-y-6">
        <div className="h-full rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-sm font-bold text-slate-900">Account summary</h3>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Role</dt>
              <dd>
                <StatusBadge status={profile?.role || user?.role || "student"} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Plan</dt>
              <dd><StatusBadge status={plan} /></dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Email</dt>
              <dd className="max-w-[60%] truncate font-semibold text-slate-700">
                {profile?.email || user?.email || "—"}
              </dd>
            </div>
          </dl>
        </div>
      </aside>
      </div>
    </div>
  );
}
