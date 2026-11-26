"use client";

import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";

/**
 * Shared chrome for every private route. DashboardShell owns the auth guard,
 * the collapsible sidebar and the role-aware navigation.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
