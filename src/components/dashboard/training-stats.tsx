"use client"

import * as React from "react"
import { GraduationCap, DollarSign, Users, Calendar } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import type { TrainingStatsData } from "@/services/dashboard-service"

interface TrainingStatsProps {
  data: TrainingStatsData | null
  loading?: boolean
}

function formatCurrency(amount: number): string {
  if (amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1)}M €`
  }
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(0)}K €`
  }
  return `${amount.toFixed(0)} €`
}

export function TrainingStats({ data, loading }: TrainingStatsProps) {
  if (loading || !data) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </CardContent>
      </Card>
    )
  }

  const budgetPercent = data.budgetTotal > 0 ? (data.budgetConsumed / data.budgetTotal) * 100 : 0
  const budgetRemaining = data.budgetTotal - data.budgetConsumed

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-indigo-500" />
          Training Overview
        </CardTitle>
        <CardDescription>Development and training metrics</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Budget Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              Training Budget
            </span>
            <span className="text-sm text-muted-foreground">
              {formatCurrency(data.budgetConsumed)} / {formatCurrency(data.budgetTotal)}
            </span>
          </div>
          <Progress 
            value={budgetPercent} 
            className={cn(
              "h-2",
              budgetPercent > 90 && "[&>div]:bg-rose-500",
              budgetPercent > 75 && budgetPercent <= 90 && "[&>div]:bg-amber-500"
            )}
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
            <span>{budgetPercent.toFixed(0)}% consumed</span>
            <span>{formatCurrency(budgetRemaining)} remaining</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Employees Trained */}
          <div className="p-4 rounded-lg border bg-gradient-to-br from-teal-50/50 to-teal-100/30 dark:from-teal-950/20 dark:to-teal-900/10">
            <div className="flex items-center gap-2 mb-2">
              <div className="rounded-full bg-teal-100 dark:bg-teal-900 p-1.5">
                <Users className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              </div>
              <span className="text-xs text-muted-foreground">Trained This Year</span>
            </div>
            <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">
              {data.employeesTrained}
            </div>
          </div>

          {/* Upcoming Sessions */}
          <div className="p-4 rounded-lg border bg-gradient-to-br from-purple-50/50 to-purple-100/30 dark:from-purple-950/20 dark:to-purple-900/10">
            <div className="flex items-center gap-2 mb-2">
              <div className="rounded-full bg-purple-100 dark:bg-purple-900 p-1.5">
                <Calendar className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-xs text-muted-foreground">Upcoming Sessions</span>
            </div>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {data.upcomingSessions}
            </div>
          </div>
        </div>

        {/* Budget Status */}
        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Budget Status</span>
            <span 
              className={cn(
                "text-xs font-medium",
                budgetPercent > 90 ? "text-rose-600" :
                budgetPercent > 75 ? "text-amber-600" : "text-emerald-600"
              )}
            >
              {budgetPercent > 90 ? "Over budget" :
               budgetPercent > 75 ? "Near limit" : "On track"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
