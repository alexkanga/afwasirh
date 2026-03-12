"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "./app-sidebar"
import { Topbar } from "./topbar"
import type { UserRole } from "@prisma/client"

interface DashboardLayoutProps {
  children: React.ReactNode
  user?: {
    name: string
    email: string
    role: string
    avatar?: string
  }
  isAdmin?: boolean
  userRole?: UserRole
  onLogout?: () => void
}

export function DashboardLayout({
  children,
  user,
  isAdmin = false,
  userRole,
  onLogout,
}: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <AppSidebar isAdmin={isAdmin} userRole={userRole} />
      <SidebarInset className="flex flex-col min-h-screen">
        <Topbar user={user} onLogout={onLogout} />
        <main className="flex-1 flex flex-col">
          <div className="flex-1 p-4 lg:p-6">
            {children}
          </div>
          <footer className="border-t py-4 px-6 text-center text-sm text-muted-foreground">
            <p>SIRH - HR Management System. All rights reserved.</p>
          </footer>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
