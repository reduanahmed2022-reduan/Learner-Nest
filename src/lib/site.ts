import { BRAND } from "./constants";

/** Public-facing site configuration shared by metadata and UI copy. */
export const SITE = {
  name: BRAND.name,
  title: "LearnNest — Learn something worth sharing",
  description:
    "LearnNest is a warm course marketplace where curious learners meet inspiring instructors. Find your next skill and learn at your own pace.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
  locale: "en",
  email: BRAND.email,
  phone: BRAND.phone,
  location: BRAND.location,
} as const;

export const SITE_NAME = SITE.name;
export const SITE_URL = SITE.url;
