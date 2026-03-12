"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { 
  Briefcase, 
  Users, 
  Clock, 
  UserCheck,
  Plus,
  ArrowRight,
  TrendingUp
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { JobStatusBadge } from "@/components/recruitment/status-badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { 
  RecruitmentStatistics, 
  PipelineStageData,
  JobOpeningWithRelations 
} from "@/services/recruitment-service";

interface DashboardData {
  statistics: RecruitmentStatistics;
  pipeline: PipelineStageData[];
  recentOpenings: JobOpeningWithRelations[];
}

export default function RecruitmentDashboardPage() {
  const [data, setData] = React.useState<DashboardData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch("/api/recruitment/dashboard");
        if (response.ok) {
          const result = await response.json();
          setData(result);
        }
      } catch (error) {
        console.error("Error fetching recruitment dashboard:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const stats = data?.statistics || {
    openPositions: 0,
    candidatesInPipeline: 0,
    avgTimeToHire: 0,
    hiredThisMonth: 0,
  };

  const pipeline = data?.pipeline || [];
  const recentOpenings = data?.recentOpenings || [];

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Recruitment</h1>
          <p className="text-muted-foreground">
            Manage job openings, candidates, and applications
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/recruitment/candidates">
              <Users className="mr-2 h-4 w-4" />
              Candidates
            </Link>
          </Button>
          <Button asChild>
            <Link href="/recruitment/openings">
              <Plus className="mr-2 h-4 w-4" />
              New Opening
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Open Positions"
          value={stats.openPositions}
          icon={Briefcase}
          iconColor="text-orange-600"
          iconBg="bg-orange-100"
        />
        <KPICard
          title="Candidates in Pipeline"
          value={stats.candidatesInPipeline}
          icon={Users}
          iconColor="text-blue-600"
          iconBg="bg-blue-100"
        />
        <KPICard
          title="Avg. Time to Hire"
          value={`${stats.avgTimeToHire} days`}
          icon={Clock}
          iconColor="text-amber-600"
          iconBg="bg-amber-100"
        />
        <KPICard
          title="Hired This Month"
          value={stats.hiredThisMonth}
          icon={UserCheck}
          iconColor="text-green-600"
          iconBg="bg-green-100"
          trend={stats.hiredThisMonth > 0 ? "up" : undefined}
        />
      </div>

      {/* Pipeline Chart & Recent Openings */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pipeline Stage Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pipeline Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {pipeline.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={pipeline.filter(p => !["HIRED", "REJECTED", "WITHDRAWN"].includes(p.stage))}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="label" 
                    tick={{ fontSize: 12 }}
                    className="text-muted-foreground"
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px"
                    }}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="hsl(24.6, 95%, 53.1%)" 
                    radius={[4, 4, 0, 0]}
                    name="Candidates"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
                <TrendingUp className="h-12 w-12 mb-4 opacity-50" />
                <p>No pipeline data yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Job Openings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Job Openings</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/recruitment/openings">
                View all
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentOpenings.length > 0 ? (
              <div className="space-y-4">
                {recentOpenings.map((opening) => (
                  <div
                    key={opening.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <Link 
                        href={`/recruitment/applications?jobOpeningId=${opening.id}`}
                        className="font-medium hover:underline truncate block"
                      >
                        {opening.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                        {opening.location && (
                          <span>{opening.location}</span>
                        )}
                        <span>•</span>
                        <span>{opening._count?.applications || 0} applicants</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(opening.openDate), "MMM d, yyyy")}
                      </span>
                      <JobStatusBadge status={opening.status} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[250px] text-muted-foreground">
                <Briefcase className="h-12 w-12 mb-4 opacity-50" />
                <p>No job openings yet</p>
                <Button variant="link" asChild className="mt-2">
                  <Link href="/recruitment/openings">Create your first opening</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Interviews Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upcoming Interviews</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-[150px] text-muted-foreground">
            <Clock className="h-12 w-12 mb-4 opacity-50" />
            <p>Interview scheduling coming soon</p>
            <p className="text-sm">Schedule and manage candidate interviews</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface KPICardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  trend?: "up" | "down";
}

function KPICard({ title, value, icon: Icon, iconColor, iconBg, trend }: KPICardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {trend && (
              <p className={`text-xs mt-1 ${trend === "up" ? "text-green-600" : "text-red-600"}`}>
                {trend === "up" ? "↑" : "↓"} vs last month
              </p>
            )}
          </div>
          <div className={`p-3 rounded-full ${iconBg}`}>
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-60 mt-2" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-10 w-28" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16 mt-2" />
                </div>
                <Skeleton className="h-12 w-12 rounded-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
