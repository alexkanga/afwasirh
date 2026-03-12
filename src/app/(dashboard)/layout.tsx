"use client";

import * as React from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import type { UserRole } from "@prisma/client";

export default function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data: session, status } = useSession();

  // Handle logout
  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push("/login");
  };

  // Show loading state
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (status === "unauthenticated" || !session) {
    router.push("/login");
    return null;
  }

  const user = {
    name: session.user.name || session.user.email || "User",
    email: session.user.email,
    role: session.user.role.replace("_", " "),
  };

  const isAdmin = ["SUPER_ADMIN", "HR_ADMIN", "HR_OFFICER"].includes(
    session.user.role
  );

  return (
    <DashboardLayout
      user={user}
      isAdmin={isAdmin}
      userRole={session.user.role}
      onLogout={handleLogout}
    >
      {children}
    </DashboardLayout>
  );
}
