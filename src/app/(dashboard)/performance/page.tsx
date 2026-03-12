"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle,
  Clock,
  TrendingUp,
  Target,
  Plus,
  Calendar,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import type { PerformanceStatistics } from "@/services/performance-service";
import { getRatingLabel, getRatingColor, getGoalStatusLabel, getGoalStatusColor } from "@/services/performance-service";

const RATING_COLORS = ["#22c55e", "#10b981", "#f59e0b", "#f97316", "#ef4444"];
const STATUS_COLORS = ["#6b7280", "#3b82f6", "#22c55e", "#10b981"];

export default function PerformanceDashboardPage() {
  const [statistics, setStatistics] = useState<PerformanceStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/performance/dashboard");
        const data = await response.json();
        setStatistics(data.statistics);
      } catch (error) {
        console.error("Error fetching performance data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48 mt-2" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: "Reviews Completed",
      value: statistics?.reviewsCompleted || 0,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900",
    },
    {
      title: "Pending Reviews",
      value: statistics?.pendingReviews || 0,
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-100 dark:bg-amber-900",
    },
    {
      title: "Average Rating",
      value: statistics?.averageRating ? statistics.averageRating.toFixed(1) : "N/A",
      icon: TrendingUp,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900",
    },
    {
      title: "Goals Completion",
      value: `${(statistics?.goalsCompletionRate || 0).toFixed(1)}%`,
      icon: Target,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100 dark:bg-emerald-900",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Performance Management</h1>
          <p className="text-muted-foreground">
            Track performance reviews, goals, and employee development
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/performance/reviews">
              <Plus className="mr-2 h-4 w-4" />
              New Review
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/performance/goals">
              <Target className="mr-2 h-4 w-4" />
              New Goal
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
              <div className={`rounded-full p-2 ${kpi.bgColor}`}>
                <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Rating Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Rating Distribution</CardTitle>
            <CardDescription>Performance ratings across all reviews</CardDescription>
          </CardHeader>
          <CardContent>
            {statistics?.ratingDistribution && statistics.ratingDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statistics.ratingDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ rating, count }) => `${getRatingLabel(rating as any)}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {statistics.ratingDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={RATING_COLORS[index % RATING_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No rating data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Goals by Status */}
        <Card>
          <CardHeader>
            <CardTitle>Goals by Status</CardTitle>
            <CardDescription>Current goal progress distribution</CardDescription>
          </CardHeader>
          <CardContent>
            {statistics?.goalsByStatus && statistics.goalsByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={statistics.goalsByStatus}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="status"
                    fontSize={12}
                    tickFormatter={(value) => getGoalStatusLabel(value as any)}
                  />
                  <YAxis fontSize={12} />
                  <Tooltip
                    labelFormatter={(value) => getGoalStatusLabel(value as any)}
                  />
                  <Bar dataKey="count" fill="#3b82f6" name="Goals" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No goals data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reviews by Department */}
      <Card>
        <CardHeader>
          <CardTitle>Reviews by Department</CardTitle>
          <CardDescription>Review completion status by department</CardDescription>
        </CardHeader>
        <CardContent>
          {statistics?.reviewsByDepartment && statistics.reviewsByDepartment.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statistics.reviewsByDepartment} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" fontSize={12} />
                <YAxis type="category" dataKey="department" fontSize={12} width={120} />
                <Tooltip />
                <Bar dataKey="completed" stackId="a" fill="#22c55e" name="Completed" />
                <Bar dataKey="pending" stackId="a" fill="#f59e0b" name="Pending" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No department data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Links */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/performance/cycles">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-500" />
                Performance Cycles
              </CardTitle>
              <CardDescription>
                Manage yearly review periods and cycles
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/performance/reviews">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-green-500" />
                Performance Reviews
              </CardTitle>
              <CardDescription>
                View and manage employee performance reviews
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/performance/goals">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-amber-500" />
                Goals Management
              </CardTitle>
              <CardDescription>
                Track employee goals and progress
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>
      </div>
    </div>
  );
}
