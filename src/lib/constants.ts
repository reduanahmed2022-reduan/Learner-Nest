export const CATEGORIES = [
  "Mathematics",
  "Programming",
  "IELTS",
  "Music",
  "Physics",
  "Language",
  "Chemistry",
  "Biology",
] as const;

export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

export const MODES = ["online", "offline", "hybrid"] as const;

export const MODE_LABELS: Record<string, string> = {
  online: "Online",
  offline: "Offline",
  hybrid: "Hybrid",
};

export const PUBLIC_NAV = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/#how-it-works" },
] as const;

export const PRO_PRICES = {
  instructor: 15,
  student: 10,
} as const;

export const BRAND = {
  name: "LearnNest",
  tagline: "A cozy place to learn something that actually changes your day.",
  email: "hello@learnnest.com",
  phone: "+1 (555) 013-2468",
  location: "Dhaka, Bangladesh",
} as const;

/** Auth routes are centralized here so navigation stays consistent. */
export const SIGN_IN_PATH = "/sign-in";
export const SIGN_UP_PATH = "/sign-up";
export const UPDATE_PROFILE_PATH = "/dashboard/profile";
export const BECOME_INSTRUCTOR_PATH = "/sign-up?role=instructor";
