"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight, Home } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

interface BreadcrumbItem {
  title: string
  href?: string
}

interface PageHeaderProps {
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  children?: React.ReactNode
  className?: string
}

// Map of route segments to readable titles
const routeTitleMap: Record<string, string> = {
  dashboard: "Dashboard",
  employees: "Employees",
  contracts: "Contracts",
  absences: "Leave & Absences",
  "health-safety": "Health & Safety",
  payroll: "Payroll",
  training: "Training",
  performance: "Performance",
  recruitment: "Recruitment",
  projects: "Projects",
  reports: "Reports",
  settings: "Settings",
  admin: "Admin",
  users: "Users",
  roles: "Roles",
  "reference-data": "Reference Data",
  profile: "Profile",
  login: "Login",
  "forgot-password": "Forgot Password",
  "reset-password": "Reset Password",
}

function generateBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split("/").filter(Boolean)
  const breadcrumbs: BreadcrumbItem[] = []

  let currentPath = ""
  for (const segment of segments) {
    currentPath += `/${segment}`
    const title = routeTitleMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1)
    breadcrumbs.push({
      title,
      href: currentPath,
    })
  }

  return breadcrumbs
}

export function PageHeader({
  title,
  description,
  breadcrumbs: providedBreadcrumbs,
  children,
  className,
}: PageHeaderProps) {
  const pathname = usePathname()
  
  // Use provided breadcrumbs or generate from pathname
  const breadcrumbs = providedBreadcrumbs || generateBreadcrumbs(pathname)

  return (
    <div className={cn("flex flex-col gap-4 pb-4 pt-2", className)}>
      {/* Breadcrumbs */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/dashboard" className="flex items-center gap-1">
                <Home className="size-3.5" />
                <span className="hidden sm:inline">Home</span>
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {breadcrumbs.map((item, index) => (
            <React.Fragment key={item.href || index}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {index === breadcrumbs.length - 1 ? (
                  <BreadcrumbPage>{item.title}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={item.href || "#"}>{item.title}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      {/* Title and Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {children && (
          <div className="flex items-center gap-2">{children}</div>
        )}
      </div>
    </div>
  )
}
