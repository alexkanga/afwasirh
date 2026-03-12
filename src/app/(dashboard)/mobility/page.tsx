"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  TrendingUp,
  ArrowRightLeft,
  BarChart3,
  ArrowUpRight,
  Plus,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
} from "recharts";
import type { MobilityStatistics } from "@/services/mobility-service";

const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444"];

export default function MobilityDashboardPage() {
  const [statistics, setStatistics] = useState<MobilityStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/mobility/dashboard?year=${selectedYear}`);
        const data = await response.json();
        setStatistics(data.statistics);
      } catch (error) {
        console.error("Error fetching mobility data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [selectedYear]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48 mt-2" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: "Promotions This Year",
      value: statistics?.promotionsThisYear || 0,
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900",
    },
    {
      title: "Transfers This Year",
      value: statistics?.transfersThisYear || 0,
      icon: ArrowRightLeft,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900",
    },
    {
      title: "Internal Mobility Rate",
      value: `${(statistics?.internalMobilityRate || 0).toFixed(1)}%`,
      icon: BarChart3,
      color: "text-amber-600",
      bgColor: "bg-amber-100 dark:bg-amber-900",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mobility & Promotions</h1>
          <p className="text-muted-foreground">
            Track employee promotions, transfers, and internal mobility
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/mobility/promotions">
              <Plus className="mr-2 h-4 w-4" />
              New Promotion
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/mobility/transfers">
              <ArrowRightLeft className="mr-2 h-4 w-4" />
              New Transfer
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3">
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
              {kpi.title === "Promotions This Year" && statistics?.averageSalaryIncrease ? (
                <p className="text-xs text-muted-foreground mt-1">
                  Avg. salary increase: {(statistics.averageSalaryIncrease).toFixed(1)}%
                </p>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Mobility by Type Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Mobility by Type</CardTitle>
            <CardDescription>Distribution of mobility actions this year</CardDescription>
          </CardHeader>
          <CardContent>
            {statistics?.byType && statistics.byType.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statistics.byType}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ type, count }) => `${type}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {statistics.byType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No mobility data available for this year
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Trend</CardTitle>
            <CardDescription>Promotions and transfers by month</CardDescription>
          </CardHeader>
          <CardContent>
            {statistics?.byMonth && statistics.byMonth.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={statistics.byMonth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="promotions" fill="#22c55e" name="Promotions" />
                  <Bar dataKey="transfers" fill="#3b82f6" name="Transfers" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No trend data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Promotions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Promotions</CardTitle>
            <CardDescription>Latest promotion records</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/mobility/promotions">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {statistics?.recentPromotions && statistics.recentPromotions.length > 0 ? (
            <div className="space-y-4">
              {statistics.recentPromotions.map((promotion) => (
                <div
                  key={promotion.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <p className="font-medium">
                        {promotion.employee.firstName} {promotion.employee.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {promotion.employee.employeeCode}
                        {promotion.employee.department && ` • ${promotion.employee.department.name}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">
                          {promotion.previousPosition?.title || "N/A"}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-green-500" />
                        <span className="font-medium">
                          {promotion.newPosition?.title || "N/A"}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        <Calendar className="inline h-3 w-3 mr-1" />
                        {format(new Date(promotion.effectiveDate), "MMM d, yyyy")}
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                      Promotion
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No recent promotions found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Links */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/mobility/promotions">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                Manage Promotions
              </CardTitle>
              <CardDescription>
                View, create, and manage employee promotion records
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/mobility/transfers">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5 text-blue-500" />
                Manage Transfers
              </CardTitle>
              <CardDescription>
                View, create, and manage employee transfer records
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>
      </div>
    </div>
  );
}
