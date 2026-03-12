"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  Gift, 
  Clock, 
  AlertCircle,
  ArrowRight 
} from "lucide-react"
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts"

import { PageHeader } from "@/components/layout/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { formatCurrency } from "@/services/payroll-service"
import type { PayrollStatistics, BonusWithRelations, OvertimeWithRelations } from "@/services/payroll-service"

export default function PayrollDashboardPage() {
  const router = useRouter()
  const [stats, setStats] = React.useState<PayrollStatistics | null>(null)
  const [recentBonuses, setRecentBonuses] = React.useState<BonusWithRelations[]>([])
  const [overtimeSummary, setOvertimeSummary] = React.useState<{ pending: number; total: number }>({ pending: 0, total: 0 })
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Fetch payroll statistics
        const statsRes = await fetch("/api/payroll/stats")
        if (statsRes.ok) {
          const statsData = await statsRes.json()
          setStats(statsData)
        }

        // Fetch recent bonuses
        const bonusesRes = await fetch("/api/payroll/bonuses?pageSize=5")
        if (bonusesRes.ok) {
          const bonusesData = await bonusesRes.json()
          setRecentBonuses(bonusesData.bonuses || [])
        }

        // Fetch overtime summary
        const overtimeRes = await fetch("/api/payroll/overtime?pageSize=100")
        if (overtimeRes.ok) {
          const overtimeData = await overtimeRes.json()
          const pending = overtimeData.records?.filter((r: OvertimeWithRelations) => !r.isApproved).length || 0
          setOvertimeSummary({ pending, total: overtimeData.total || 0 })
        }
      } catch (error) {
        console.error("Error fetching payroll data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const chartColors = [
    "#f97316", // orange
    "#22c55e", // green
    "#ec4899", // pink
    "#06b6d4", // cyan
    "#eab308", // yellow
    "#a855f7", // purple
    "#ef4444", // red
    "#14b8a6", // teal
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Payroll Dashboard"
        description="Overview of compensation, salaries, and payroll metrics"
      />

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payroll</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatCurrency(stats?.totalPayroll || 0, stats?.currency)}
                </div>
                <p className="text-xs text-muted-foreground">Current month gross salary</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Salary (SMPT)</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatCurrency(stats?.averageSalary || 0, stats?.currency)}
                </div>
                <p className="text-xs text-muted-foreground">Salaire Moyen Par Tête</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Headcount Cost</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.employeeCount || 0}</div>
                <p className="text-xs text-muted-foreground">Employees on payroll</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Overtime</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-bold text-amber-600">{overtimeSummary.pending}</div>
                <p className="text-xs text-muted-foreground">Awaiting approval</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Secondary KPIs */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bonuses</CardTitle>
            <Gift className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-6 w-28" />
            ) : (
              <div className="text-xl font-semibold text-green-600">
                {formatCurrency(stats?.totalBonuses || 0, stats?.currency)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Overtime</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-6 w-28" />
            ) : (
              <div className="text-xl font-semibold text-blue-600">
                {formatCurrency(stats?.totalOvertime || 0, stats?.currency)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overtime Records</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-6 w-16" />
            ) : (
              <div className="text-xl font-semibold">{overtimeSummary.total}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Payroll Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Payroll Trend (12 Months)</CardTitle>
            <CardDescription>Monthly total payroll evolution</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : stats?.payrollTrend && stats.payrollTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={stats.payrollTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis 
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                    className="text-xs"
                  />
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value, stats.currency), "Total"]}
                    contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total"
                    stroke="#f97316"
                    fill="rgb(249 115 22 / 0.2)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No payroll trend data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Salary by Department Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Salary by Department</CardTitle>
            <CardDescription>Distribution of payroll by department</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : stats?.payrollByDepartment && stats.payrollByDepartment.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.payrollByDepartment} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    type="number"
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                    className="text-xs"
                  />
                  <YAxis 
                    type="category"
                    dataKey="departmentName"
                    className="text-xs"
                    width={100}
                  />
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value, stats.currency), "Total"]}
                    contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))" }}
                  />
                  <Bar dataKey="total" fill="#f97316" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No department data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Bonuses */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Bonus Payments</CardTitle>
              <CardDescription>Latest bonus transactions</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => router.push("/payroll/bonuses")}>
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentBonuses.length > 0 ? (
              <div className="space-y-3">
                {recentBonuses.map((bonus) => (
                  <div key={bonus.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback>
                          {bonus.employee.firstName[0]}{bonus.employee.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">
                          {bonus.employee.firstName} {bonus.employee.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {bonus.type} • {bonus.employee.department?.name || "No Department"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-green-600">
                        {formatCurrency(bonus.amount, bonus.currency)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(bonus.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-muted-foreground">
                No recent bonus payments
              </div>
            )}
          </CardContent>
        </Card>

        {/* Overtime Summary */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Overtime Summary</CardTitle>
              <CardDescription>Overtime hours and approvals</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => router.push("/payroll/overtime")}>
              Manage
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border bg-green-50 dark:bg-green-900/20">
                    <div className="text-2xl font-bold text-green-600">
                      {overtimeSummary.total - overtimeSummary.pending}
                    </div>
                    <p className="text-sm text-muted-foreground">Approved</p>
                  </div>
                  <div className="p-4 rounded-lg border bg-amber-50 dark:bg-amber-900/20">
                    <div className="text-2xl font-bold text-amber-600">
                      {overtimeSummary.pending}
                    </div>
                    <p className="text-sm text-muted-foreground">Pending Approval</p>
                  </div>
                </div>

                <div className="p-4 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Total Overtime Value</span>
                    <span className="text-sm font-semibold text-blue-600">
                      {formatCurrency(stats?.totalOvertime || 0, stats?.currency)}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ 
                        width: `${Math.min(((stats?.totalOvertime || 0) / ((stats?.totalPayroll || 1) / 10)) * 100, 100)}%` 
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    % of monthly payroll
                  </p>
                </div>

                {overtimeSummary.pending > 0 && (
                  <Button 
                    className="w-full" 
                    onClick={() => router.push("/payroll/overtime")}
                  >
                    <AlertCircle className="mr-2 h-4 w-4" />
                    Review {overtimeSummary.pending} Pending Overtime
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-4">
            <Button variant="outline" onClick={() => router.push("/payroll/salaries")}>
              <DollarSign className="mr-2 h-4 w-4" />
              Salary Records
            </Button>
            <Button variant="outline" onClick={() => router.push("/payroll/bonuses")}>
              <Gift className="mr-2 h-4 w-4" />
              Manage Bonuses
            </Button>
            <Button variant="outline" onClick={() => router.push("/payroll/overtime")}>
              <Clock className="mr-2 h-4 w-4" />
              Overtime
            </Button>
            <Button variant="outline" onClick={() => router.push("/payroll/structure")}>
              <TrendingUp className="mr-2 h-4 w-4" />
              Salary Structure
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
