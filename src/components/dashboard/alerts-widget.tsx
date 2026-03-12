"use client"

import * as React from "react"
import { 
  AlertTriangle, 
  FileWarning, 
  UserCheck, 
  ShieldAlert,
  AlertCircle
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import type { AlertData } from "@/services/dashboard-service"
import { formatDistanceToNow, format } from "date-fns"

interface AlertsWidgetProps {
  alerts: AlertData[] | null
  loading?: boolean
}

const alertConfig = {
  contract_expiring: {
    icon: FileWarning,
    label: "Contract",
    colorClass: "text-amber-600",
    bgClass: "bg-amber-50 dark:bg-amber-950/30",
  },
  probation_ending: {
    icon: UserCheck,
    label: "Probation",
    colorClass: "text-cyan-600",
    bgClass: "bg-cyan-50 dark:bg-cyan-950/30",
  },
  incident_open: {
    icon: ShieldAlert,
    label: "Safety",
    colorClass: "text-rose-600",
    bgClass: "bg-rose-50 dark:bg-rose-950/30",
  },
  document_expiring: {
    icon: AlertTriangle,
    label: "Document",
    colorClass: "text-purple-600",
    bgClass: "bg-purple-50 dark:bg-purple-950/30",
  },
}

const severityConfig = {
  low: {
    label: "Low",
    variant: "outline" as const,
    className: "border-slate-300 text-slate-600",
  },
  medium: {
    label: "Medium",
    variant: "outline" as const,
    className: "border-amber-300 text-amber-600",
  },
  high: {
    label: "High",
    variant: "outline" as const,
    className: "border-orange-300 text-orange-600",
  },
  critical: {
    label: "Critical",
    variant: "outline" as const,
    className: "border-rose-300 text-rose-600",
  },
}

export function AlertsWidget({ alerts, loading }: AlertsWidgetProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg border">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!alerts || alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-emerald-500" />
            Alerts
          </CardTitle>
          <CardDescription>Important notifications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-[200px] text-muted-foreground">
            <AlertCircle className="h-12 w-12 mb-2 opacity-20" />
            <p>No active alerts</p>
            <p className="text-xs mt-1">All systems normal</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Group alerts by type
  const alertCounts = {
    total: alerts.length,
    critical: alerts.filter(a => a.severity === "critical").length,
    high: alerts.filter(a => a.severity === "high").length,
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Alerts
            <Badge variant="secondary" className="ml-1">
              {alertCounts.total}
            </Badge>
          </CardTitle>
          {alertCounts.critical > 0 && (
            <Badge variant="destructive" className="animate-pulse">
              {alertCounts.critical} Critical
            </Badge>
          )}
        </div>
        <CardDescription>Items requiring attention</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[320px] pr-4">
          <div className="space-y-3">
            {alerts.map((alert) => {
              const config = alertConfig[alert.type]
              const severity = severityConfig[alert.severity]
              const Icon = config.icon
              
              return (
                <div
                  key={alert.id}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-lg border transition-colors",
                    alert.severity === "critical" && "border-rose-200 bg-rose-50/50 dark:border-rose-900 dark:bg-rose-950/20",
                    alert.severity === "high" && "border-orange-200 bg-orange-50/50 dark:border-orange-900 dark:bg-orange-950/20"
                  )}
                >
                  <div className={cn("rounded-full p-2 shrink-0", config.bgClass)}>
                    <Icon className={cn("h-4 w-4", config.colorClass)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{alert.title}</p>
                      <Badge variant={severity.variant} className={cn("text-[10px] px-1.5", severity.className)}>
                        {severity.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {alert.message}
                    </p>
                    {alert.dueDate && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Due: {format(new Date(alert.dueDate), "MMM d, yyyy")}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
