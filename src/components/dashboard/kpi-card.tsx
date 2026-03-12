"use client"

import * as React from "react"
import { TrendingUp, TrendingDown, Minus, LucideIcon } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type TrendType = "positive" | "negative" | "neutral"

export interface KPICardProps {
  title: string
  value: string | number
  change?: string
  changeType?: TrendType
  icon?: LucideIcon
  description?: string
  className?: string
  loading?: boolean
}

const trendConfig = {
  positive: {
    icon: TrendingUp,
    className: "text-emerald-600 dark:text-emerald-400",
    bgClassName: "bg-emerald-50 dark:bg-emerald-950/30",
  },
  negative: {
    icon: TrendingDown,
    className: "text-rose-600 dark:text-rose-400",
    bgClassName: "bg-rose-50 dark:bg-rose-950/30",
  },
  neutral: {
    icon: Minus,
    className: "text-slate-500 dark:text-slate-400",
    bgClassName: "bg-slate-50 dark:bg-slate-950/30",
  },
}

export function KPICard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  description,
  className,
  loading = false,
}: KPICardProps) {
  const config = trendConfig[changeType]
  const TrendIcon = config.icon

  if (loading) {
    return (
      <Card className={cn("relative overflow-hidden", className)}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="h-4 w-24 bg-muted animate-pulse rounded" />
          <div className="h-4 w-4 bg-muted animate-pulse rounded" />
        </CardHeader>
        <CardContent>
          <div className="h-8 w-20 bg-muted animate-pulse rounded mb-1" />
          <div className="h-3 w-32 bg-muted animate-pulse rounded" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("relative overflow-hidden transition-shadow hover:shadow-md", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {Icon && (
          <div className={cn("rounded-md p-2", config.bgClassName)}>
            <Icon className="h-4 w-4 text-muted-foreground" />
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className="text-2xl font-bold tracking-tight">{value}</div>
        </div>
        {(change || description) && (
          <div className="flex items-center gap-1.5 mt-1">
            {change && (
              <div className={cn("flex items-center gap-0.5 text-xs font-medium", config.className)}>
                <TrendIcon className="h-3 w-3" />
                <span>{change}</span>
              </div>
            )}
            {description && (
              <span className="text-xs text-muted-foreground">{description}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function KPICardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="h-4 w-24 bg-muted animate-pulse rounded" />
        <div className="h-8 w-8 bg-muted animate-pulse rounded-md" />
      </CardHeader>
      <CardContent>
        <div className="h-8 w-20 bg-muted animate-pulse rounded mb-1" />
        <div className="h-3 w-32 bg-muted animate-pulse rounded" />
      </CardContent>
    </Card>
  )
}

// A compact version for smaller spaces
export function KPICardCompact({
  title,
  value,
  change,
  changeType = "neutral",
  className,
}: Omit<KPICardProps, "icon" | "description">) {
  const config = trendConfig[changeType]
  const TrendIcon = config.icon

  return (
    <div className={cn("rounded-lg border bg-card p-3", className)}>
      <div className="text-xs text-muted-foreground mb-1">{title}</div>
      <div className="flex items-center justify-between">
        <div className="text-lg font-semibold">{value}</div>
        {change && (
          <div className={cn("flex items-center gap-0.5 text-xs", config.className)}>
            <TrendIcon className="h-3 w-3" />
            <span>{change}</span>
          </div>
        )}
      </div>
    </div>
  )
}
