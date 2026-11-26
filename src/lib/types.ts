export type UserRole = "student" | "instructor" | "admin";
export type Plan = "free" | "pro";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  plan?: Plan;
  image?: string;
  phone?: string;
  bio?: string;
}

export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";
export type CourseMode = "online" | "offline" | "hybrid";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface Course {
  _id: string;
  title: string;
  category: string;
  level: CourseLevel | string;
  mode: CourseMode | string;
  duration: string;
  price: number;
  thumbnail?: string;
  description: string;
  instructorName: string;
  instructorEmail: string;
  approvalStatus?: ApprovalStatus | string;
  isActive?: boolean;
  createdAt?: string;
}

export type EnrollmentStatus = "pending" | "accepted" | "rejected" | "confirmed";

export interface Enrollment {
  _id: string;
  courseId: string;
  courseTitle: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  preferredSchedule: string;
  note?: string;
  status: EnrollmentStatus | string;
  appliedAt: string;
}

export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";

/** A payment / transaction record returned by the API. */
export interface PaymentRecord {
  _id: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  courseId?: string;
  courseTitle?: string;
  amount: number;
  currency?: string;
  status: PaymentStatus | string;
  method?: string;
  transactionId?: string;
  createdAt: string;
}

export type Payment = PaymentRecord;
