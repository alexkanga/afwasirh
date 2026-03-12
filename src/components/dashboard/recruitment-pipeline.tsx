"use client"

import * as React from "react"
import { Briefcase, Users, Clock, TrendingUp } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import type { RecruitmentPipelineData } from "@/services/dashboard-service"

interface RecruitmentPipelineProps {
  data: RecruitmentPipelineData | null
  loading?: boolean
}

const stageColors: Record<string, string> = {
  Applied: "bg-slate-500",
  Screening: "bg-cyan-500",
  Interview: "bg-amber-500",
  Offered: "bg-purple-500",
  Hired: "bg-emerald-500",
  Rejected: "bg-rose-500",
  Withdrawn: "bg-gray-400",
}

export function RecruitmentPipeline({ data, loading }: RecruitmentPipelineProps) {
  if (loading || !data) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-12" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalApplications = data.applicationsByStage.reduce((sum, s) => sum + s.count, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-teal-500" />
          Recruitment Pipeline
        </CardTitle>
        <CardDescription>Current hiring status</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-3 rounded-lg border">
            <Briefcase className="h-4 w-4 mx-auto mb-1 text-teal-500" />
            <div className="text-xl font-bold">{data.openPositions}</div>
            <p className="text-xs text-muted-foreground">Open Positions</p>
          </div>
          <div className="text-center p-3 rounded-lg border">
            <Users className="h-4 w-4 mx-auto mb-1 text-amber-500" />
            <div className="text-xl font-bold">{data.candidatesInPipeline}</div>
            <p className="text-xs text-muted-foreground">Active Candidates</p>
          </div>
          <div className="text-center p-3 rounded-lg border">
            <Clock className="h-4 w-4 mx-auto mb-1 text-purple-500" />
            <div className="text-xl font-bold">{data.avgTimeToHire}</div>
            <p className="text-xs text-muted-foreground">Avg. Days to Hire</p>
          </div>
        </div>

        {/* Pipeline Stages */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm font-medium text-muted-foreground mb-2">
            <span>Candidates by Stage</span>
            <span>{totalApplications} total</span>
          </div>
          
          {data.applicationsByStage.map((stage) => {
            const percent = totalApplications > 0 ? (stage.count / totalApplications) * 100 : 0
            
            return (
              <div key={stage.stage} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", stageColors[stage.stage] || "bg-gray-400")} />
                    {stage.stage}
                  </span>
                  <span className="text-muted-foreground">{stage.count}</span>
                </div>
                <Progress 
                  value={percent} 
                  className="h-1.5"
                />
              </div>
            )
          })}
        </div>

        {/* Pipeline Health Indicator */}
        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Pipeline Health</span>
            <Badge 
              variant={data.openPositions > data.candidatesInPipeline ? "destructive" : "secondary"}
              className="text-xs"
            >
              {data.openPositions > data.candidatesInPipeline ? "Needs Attention" : "Healthy"}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
