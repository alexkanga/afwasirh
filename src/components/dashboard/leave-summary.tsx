"use client"

import * as React from "react"
import { CalendarDays, Users, Clock, CheckCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import type { LeaveSummaryData } from "@/services/dashboard-service"

interface LeaveSummaryProps {
  data: LeaveSummaryData | null
  loading?: boolean
  totalEmployees?: number
}

export function LeaveSummary({ data, loading, totalEmployees = 0 }: LeaveSummaryProps) {
  if (loading || !data) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="text-center p-4 rounded-lg border">
                <Skeleton className="h-8 w-12 mx-auto mb-2" />
                <Skeleton className="h-3 w-16 mx-auto" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const onLeavePercent = totalEmployees > 0 ? (data.currentOnLeave / totalEmployees) * 100 : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-purple-500" />
          Leave Summary
        </CardTitle>
        <CardDescription>Current leave status</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4">
          {/* Currently on Leave */}
          <div className="text-center p-4 rounded-lg border bg-purple-50/50 dark:bg-purple-950/20">
            <div className="flex justify-center mb-2">
              <div className="rounded-full bg-purple-100 dark:bg-purple-900 p-2">
                <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {data.currentOnLeave}
            </div>
            <p className="text-xs text-muted-foreground mt-1">On Leave Today</p>
            {totalEmployees > 0 && (
              <p className="text-xs text-purple-600/70 mt-1">{onLeavePercent.toFixed(1)}% of staff</p>
            )}
          </div>

          {/* Pending Requests */}
          <div className="text-center p-4 rounded-lg border bg-amber-50/50 dark:bg-amber-950/20">
            <div className="flex justify-center mb-2">
              <div className="rounded-full bg-amber-100 dark:bg-amber-900 p-2">
                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {data.pendingRequests}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Pending Requests</p>
            {data.pendingRequests > 5 && (
              <p className="text-xs text-amber-600/70 mt-1">Action required</p>
            )}
          </div>

          {/* Upcoming Leaves */}
          <div className="text-center p-4 rounded-lg border bg-teal-50/50 dark:bg-teal-950/20">
            <div className="flex justify-center mb-2">
              <div className="rounded-full bg-teal-100 dark:bg-teal-900 p-2">
                <CheckCircle className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              </div>
            </div>
            <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">
              {data.upcomingLeaves}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Starting Soon</p>
            <p className="text-xs text-teal-600/70 mt-1">Next 7 days</p>
          </div>
        </div>

        {/* Visual indicator */}
        {totalEmployees > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Staff availability</span>
              <span>{(100 - onLeavePercent).toFixed(0)}% available</span>
            </div>
            <Progress 
              value={100 - onLeavePercent} 
              className="h-2"
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
