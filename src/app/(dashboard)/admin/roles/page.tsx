"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Shield, Check, X } from "lucide-react";
import type { UserRole } from "@prisma/client";

const roles: { role: UserRole; label: string; description: string }[] = [
  { role: "SUPER_ADMIN", label: "Super Admin", description: "Full access to all features and settings" },
  { role: "HR_ADMIN", label: "HR Admin", description: "Full access to HR modules and reports" },
  { role: "HR_OFFICER", label: "HR Officer", description: "Operational HR access for daily tasks" },
  { role: "MANAGER", label: "Manager", description: "Access to team data and approvals" },
  { role: "FINANCE", label: "Finance", description: "Access to payroll and financial reports" },
  { role: "HSE_ADMIN", label: "HSE Admin", description: "Full access to health and safety module" },
  { role: "EXECUTIVE", label: "Executive", description: "Read-only access to dashboards and reports" },
  { role: "EMPLOYEE", label: "Employee", description: "Access to own profile and leave requests" },
];

const permissions = [
  { key: "employees", label: "Employees" },
  { key: "contracts", label: "Contracts" },
  { key: "leave", label: "Leave & Absences" },
  { key: "payroll", label: "Payroll" },
  { key: "training", label: "Training" },
  { key: "recruitment", label: "Recruitment" },
  { key: "performance", label: "Performance" },
  { key: "mobility", label: "Mobility & Promotions" },
  { key: "hse", label: "Health & Safety" },
  { key: "projects", label: "Projects" },
  { key: "reports", label: "Reports" },
  { key: "settings", label: "Settings" },
  { key: "admin", label: "Admin Panel" },
];

// Permission matrix (simplified for display)
const permissionMatrix: Record<UserRole, Record<string, string>> = {
  SUPER_ADMIN: Object.fromEntries(permissions.map(p => [p.key, "Full"])),
  HR_ADMIN: Object.fromEntries(permissions.map(p => [p.key, 
    ["admin", "settings"].includes(p.key) ? "Read" : "Full"])),
  HR_OFFICER: Object.fromEntries(permissions.map(p => [p.key,
    ["employees", "contracts", "leave", "training"].includes(p.key) ? "Full" :
    ["recruitment", "performance"].includes(p.key) ? "Edit" : "Read"])),
  MANAGER: Object.fromEntries(permissions.map(p => [p.key,
    ["leave"].includes(p.key) ? "Approve" :
    ["employees", "performance"].includes(p.key) ? "Team" : "Read"])),
  FINANCE: Object.fromEntries(permissions.map(p => [p.key,
    ["payroll", "reports"].includes(p.key) ? "Full" : "Read"])),
  HSE_ADMIN: Object.fromEntries(permissions.map(p => [p.key,
    ["hse"].includes(p.key) ? "Full" :
    ["reports"].includes(p.key) ? "Read" : "None"])),
  EXECUTIVE: Object.fromEntries(permissions.map(p => [p.key, "Read"])),
  EMPLOYEE: Object.fromEntries(permissions.map(p => [p.key,
    ["leave"].includes(p.key) ? "Self" : "None"])),
};

const accessColors: Record<string, string> = {
  "Full": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  "Edit": "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  "Read": "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200",
  "Approve": "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
  "Team": "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200",
  "Self": "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  "None": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export default function RolesAdminPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Role Management</h1>
        <p className="text-muted-foreground">
          View role definitions and permission matrix
        </p>
      </div>

      {/* Role Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {roles.map(({ role, label, description }) => (
          <Card key={role}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-base">{label}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Permission Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Permission Matrix</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 bg-background">Permission</TableHead>
                  {roles.map(({ role, label }) => (
                    <TableHead key={role} className="text-center min-w-[100px]">
                      {label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {permissions.map(({ key, label }) => (
                  <TableRow key={key}>
                    <TableCell className="sticky left-0 bg-background font-medium">
                      {label}
                    </TableCell>
                    {roles.map(({ role }) => (
                      <TableCell key={role} className="text-center">
                        <Badge className={accessColors[permissionMatrix[role][key]]}>
                          {permissionMatrix[role][key]}
                        </Badge>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle>Access Level Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-6">
            {Object.entries(accessColors).map(([level, color]) => (
              <div key={level} className="flex items-center gap-2">
                <Badge className={color}>{level}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
