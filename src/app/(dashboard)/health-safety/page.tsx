"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  CalendarDays,
  TrendingUp,
  Shield,
  Plus,
  Activity,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KPICard, KPICardSkeleton } from "@/components/dashboard/kpi-card";
import { IncidentCard } from "@/components/hse/incident-card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from "recharts";

import type {
  HSEStatistics,
  IncidentTrendData,
  IncidentTypeDistribution,
  SeverityDistribution,
  IncidentWithRelations,
} from "@/services/hse-service";

interface DashboardData {
  statistics: HSEStatistics;
  incidentTrend: IncidentTrendData[];
  typeDistribution: IncidentTypeDistribution[];
  severityDistribution: SeverityDistribution[];
  recentIncidents: IncidentWithRelations[];
}

const SEVERITY_COLORS = {
  Low: "#22c55e",
  Medium: "#eab308",
  High: "#f97316",
  Critical: "#ef4444",
};

const CHART_COLORS = [
  "#f97316",
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
  "#f59e0b",
  "#6366f1",
];

const chartConfig = {
  count: {
    label: "Incidents",
  },
} satisfies ChartConfig;

export default function HealthSafetyPage() {
  const [data, setData] = React.useState<DashboardData | null>(null);
  const [loading, setLoading] = React.useState(true);

  const fetchDashboardData = React.useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/hse/dashboard");
      if (!response.ok) throw new Error("Failed to fetch HSE data");
      const dashboardData = await response.json();
      setData(dashboardData);
    } catch (error) {
      console.error("Error fetching HSE dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const stats = data?.statistics;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Health & Safety"
        description="Monitor workplace safety incidents, health records, and prevention actions"
      >
        <Button asChild>
          <Link href="/health-safety/incidents/new">
            <Plus className="mr-2 h-4 w-4" />
            Report Incident
          </Link>
        </Button>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          <>
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
          </>
        ) : (
          <>
            <KPICard
              title="Total Incidents"
              value={stats?.totalIncidents || 0}
              icon={AlertTriangle}
              description="All recorded incidents"
              className="border-l-4 border-l-orange-500"
            />
            <KPICard
              title="Open Incidents"
              value={stats?.openIncidents || 0}
              icon={Clock}
              changeType={stats?.openIncidents && stats.openIncidents > 0 ? "negative" : "neutral"}
              description="Awaiting investigation"
              className="border-l-4 border-l-red-500"
            />
            <KPICard
              title="Days Lost"
              value={stats?.totalDaysLost || 0}
              icon={CalendarDays}
              description="Total work days lost"
              className="border-l-4 border-l-amber-500"
            />
            <KPICard
              title="Accident Rate"
              value={`${(stats?.accidentRate || 0).toFixed(1)}%`}
              icon={TrendingUp}
              description="Per 100 employees"
              className="border-l-4 border-l-emerald-500"
            />
          </>
        )}
      </div>

      {/* Secondary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        {loading ? (
          <>
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
            <KPICardSkeleton />
          </>
        ) : (
          <>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Critical</p>
                    <p className="text-2xl font-bold text-red-600">{stats?.criticalIncidents || 0}</p>
                  </div>
                  <div className="rounded-full bg-red-100 p-2 dark:bg-red-900/30">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">High Severity</p>
                    <p className="text-2xl font-bold text-orange-600">{stats?.highSeverityIncidents || 0}</p>
                  </div>
                  <div className="rounded-full bg-orange-100 p-2 dark:bg-orange-900/30">
                    <Activity className="h-5 w-5 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Investigating</p>
                    <p className="text-2xl font-bold text-yellow-600">{stats?.investigatingIncidents || 0}</p>
                  </div>
                  <div className="rounded-full bg-yellow-100 p-2 dark:bg-yellow-900/30">
                    <Shield className="h-5 w-5 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Closed</p>
                    <p className="text-2xl font-bold text-green-600">{stats?.closedIncidents || 0}</p>
                  </div>
                  <div className="rounded-full bg-green-100 p-2 dark:bg-green-900/30">
                    <Shield className="h-5 w-5 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Charts */}
      <Tabs defaultValue="trend" className="space-y-6">
        <TabsList>
          <TabsTrigger value="trend">Trend</TabsTrigger>
          <TabsTrigger value="type">By Type</TabsTrigger>
          <TabsTrigger value="severity">By Severity</TabsTrigger>
        </TabsList>

        <TabsContent value="trend" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Incident Trend (Last 12 Months)</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-[300px] w-full animate-pulse rounded bg-muted" />
              ) : (
                <ChartContainer config={chartConfig} className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data?.incidentTrend || []}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        dataKey="monthName"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                      />
                      <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#f97316"
                        strokeWidth={2}
                        dot={{ fill: "#f97316", r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="type" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Incidents by Type</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-[300px] w-full animate-pulse rounded bg-muted" />
              ) : (
                <ChartContainer config={chartConfig} className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.typeDistribution || []} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis type="number" tickLine={false} axisLine={false} />
                      <YAxis
                        dataKey="type"
                        type="category"
                        tickLine={false}
                        axisLine={false}
                        width={100}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" fill="#f97316" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="severity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Incidents by Severity</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-[300px] w-full animate-pulse rounded bg-muted" />
              ) : (
                <div className="flex flex-col items-center">
                  <ChartContainer config={chartConfig} className="h-[250px] w-full max-w-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data?.severityDistribution || []}
                          dataKey="count"
                          nameKey="severity"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label={({ severity, percentage }) =>
                            `${severity}: ${percentage.toFixed(0)}%`
                          }
                        >
                          {(data?.severityDistribution || []).map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={SEVERITY_COLORS[entry.severity as keyof typeof SEVERITY_COLORS]}
                            />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                  <div className="mt-4 flex flex-wrap justify-center gap-4">
                    {Object.entries(SEVERITY_COLORS).map(([severity, color]) => (
                      <div key={severity} className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-sm text-muted-foreground">{severity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Recent Incidents */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Incidents</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link href="/health-safety/incidents">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 w-full animate-pulse rounded bg-muted" />
              ))}
            </div>
          ) : data?.recentIncidents && data.recentIncidents.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.recentIncidents.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Shield className="h-12 w-12 mb-4 opacity-50" />
              <p>No incidents recorded yet</p>
              <Button variant="link" asChild className="mt-2">
                <Link href="/health-safety/incidents/new">Report your first incident</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
