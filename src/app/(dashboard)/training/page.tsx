"use client";

import * as React from "react";
import { format } from "date-fns";
import {
  GraduationCap,
  DollarSign,
  Users,
  Clock,
  Calendar,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "@/components/dashboard/kpi-card";
import { SessionCard, SessionCardSkeleton } from "@/components/training/session-card";
import { Progress } from "@/components/ui/progress";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import type { 
  TrainingStats, 
  TrainingByDepartment, 
  TrainingByCategory,
  SessionWithRelations 
} from "@/services/training-service";

interface DashboardData {
  stats: TrainingStats;
  byDepartment: TrainingByDepartment[];
  byCategory: TrainingByCategory[];
  upcomingSessions: SessionWithRelations[];
}

const COLORS = ["#f97316", "#10b981", "#06b6d4", "#8b5cf6", "#ec4899", "#f43f5e", "#84cc16", "#eab308"];

export default function TrainingDashboardPage() {
  const [data, setData] = React.useState<DashboardData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/training/stats");
        
        if (!response.ok) {
          throw new Error("Failed to fetch training stats");
        }
        
        const result = await response.json();
        setData(result);
      } catch (error) {
        console.error("Error fetching training dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const budgetPercentage = data?.stats.totalBudget 
    ? Math.round((data.stats.budgetConsumed / data.stats.totalBudget) * 100) 
    : 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Training Dashboard"
        description="Monitor training programs, budgets, and employee development"
      >
        <Button asChild>
          <Link href="/training/catalog">
            <GraduationCap className="mr-2 h-4 w-4" />
            View Catalog
          </Link>
        </Button>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Training Budget"
          value={`${data?.stats.totalBudget.toLocaleString() || 0} EUR`}
          icon={DollarSign}
          loading={loading}
          description="Annual budget"
        />
        <KPICard
          title="Budget Consumed"
          value={`${data?.stats.budgetConsumed.toLocaleString() || 0} EUR`}
          change={`${budgetPercentage}% used`}
          changeType={budgetPercentage > 80 ? "negative" : budgetPercentage > 50 ? "neutral" : "positive"}
          icon={TrendingUp}
          loading={loading}
        />
        <KPICard
          title="Employees Trained"
          value={data?.stats.employeesTrained || 0}
          change={`${data?.stats.trainingRate.toFixed(1) || 0}% rate`}
          changeType="positive"
          icon={Users}
          loading={loading}
        />
        <KPICard
          title="Training Hours"
          value={data?.stats.totalTrainingHours || 0}
          description="Total hours delivered"
          icon={Clock}
          loading={loading}
        />
      </div>

      {/* Budget Progress */}
      {data && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Budget Utilization</CardTitle>
            <CardDescription>
              {data.stats.budgetConsumed.toLocaleString()} of {data.stats.totalBudget.toLocaleString()} EUR used
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={budgetPercentage} className="h-2" />
            <div className="flex justify-between mt-2 text-sm text-muted-foreground">
              <span>{budgetPercentage}% consumed</span>
              <span>{(data.stats.totalBudget - data.stats.budgetConsumed).toLocaleString()} EUR remaining</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Training by Department */}
        <Card>
          <CardHeader>
            <CardTitle>Training Rate by Department</CardTitle>
            <CardDescription>Percentage of employees trained per department</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-80 flex items-center justify-center">
                <div className="animate-pulse text-muted-foreground">Loading...</div>
              </div>
            ) : data?.byDepartment && data.byDepartment.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.byDepartment.slice(0, 8)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
                  <YAxis 
                    type="category" 
                    dataKey="departmentName" 
                    width={120}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(value: number) => [`${value.toFixed(1)}%`, "Training Rate"]}
                  />
                  <Bar dataKey="trainingRate" fill="#f97316" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                No department data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Training Categories */}
        <Card>
          <CardHeader>
            <CardTitle>Training Categories</CardTitle>
            <CardDescription>Distribution of training programs by category</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-80 flex items-center justify-center">
                <div className="animate-pulse text-muted-foreground">Loading...</div>
              </div>
            ) : data?.byCategory && data.byCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data.byCategory}
                    dataKey="trainingCount"
                    nameKey="categoryName"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ categoryName, trainingCount }) => 
                      `${categoryName}: ${trainingCount}`
                    }
                  >
                    {data.byCategory.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                No category data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{data?.stats.totalTrainings || 0}</div>
            <p className="text-sm text-muted-foreground">Total Trainings</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{data?.stats.mandatoryTrainings || 0}</div>
            <p className="text-sm text-muted-foreground">Mandatory Trainings</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">{data?.stats.upcomingSessions || 0}</div>
            <p className="text-sm text-muted-foreground">Upcoming Sessions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">{data?.stats.completedSessions || 0}</div>
            <p className="text-sm text-muted-foreground">Completed Sessions</p>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Sessions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Upcoming Sessions</CardTitle>
            <CardDescription>Scheduled training sessions</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/training/sessions">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <SessionCardSkeleton count={3} />
            </div>
          ) : data?.upcomingSessions && data.upcomingSessions.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.upcomingSessions.slice(0, 6).map((session) => (
                <SessionCard 
                  key={session.id} 
                  session={session}
                  onView={() => window.location.href = `/training/sessions/${session.id}`}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No upcoming sessions scheduled</p>
              <Button variant="outline" className="mt-4" asChild>
                <Link href="/training/sessions">Create Session</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
