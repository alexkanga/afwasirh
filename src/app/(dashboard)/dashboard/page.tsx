"use client"

import * as React from "react"
import { Download, FileText } from "lucide-react"

import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { StatsOverview, SecondaryStats } from "@/components/dashboard/stats-overview"
import { HeadcountChart } from "@/components/dashboard/headcount-chart"
import { DistributionCharts } from "@/components/dashboard/distribution-charts"
import { RecentActivityWidget } from "@/components/dashboard/recent-activity"
import { AlertsWidget } from "@/components/dashboard/alerts-widget"
import { LeaveSummary } from "@/components/dashboard/leave-summary"
import { RecruitmentPipeline } from "@/components/dashboard/recruitment-pipeline"
import { TrainingStats } from "@/components/dashboard/training-stats"
import { 
  DashboardFilters, 
  type DashboardFilterValues,
  type FilterOption 
} from "@/components/dashboard/dashboard-filters"

import type { KPIData, HeadcountData, DistributionData, RecentActivity, AlertData, LeaveSummaryData, RecruitmentPipelineData, TrainingStatsData } from "@/services/dashboard-service"

interface DashboardData {
  kpis: KPIData
  headcountEvolution: HeadcountData[]
  genderDistribution: DistributionData[]
  departmentDistribution: DistributionData[]
  countryDistribution: DistributionData[]
  categoryDistribution: DistributionData[]
  recentActivity: RecentActivity[]
  alerts: AlertData[]
  leaveSummary: LeaveSummaryData
  recruitmentPipeline: RecruitmentPipelineData
  trainingStats: TrainingStatsData
  filterOptions: {
    countries: FilterOption[]
    sites: FilterOption[]
    departments: FilterOption[]
  }
}

export default function DashboardPage() {
  const [data, setData] = React.useState<DashboardData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [filters, setFilters] = React.useState<DashboardFilterValues>({
    period: "this_month",
  })

  const fetchDashboardData = React.useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      
      if (filters.periodStart) {
        params.set("periodStart", filters.periodStart.toISOString())
      }
      if (filters.periodEnd) {
        params.set("periodEnd", filters.periodEnd.toISOString())
      }
      if (filters.countryId) {
        params.set("countryId", filters.countryId)
      }
      if (filters.siteId) {
        params.set("siteId", filters.siteId)
      }
      if (filters.departmentId) {
        params.set("departmentId", filters.departmentId)
      }

      const response = await fetch(`/api/dashboard/kpis?${params.toString()}`)
      
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data")
      }
      
      const dashboardData = await response.json()
      setData(dashboardData)
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }, [filters])

  React.useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const handleFilterChange = (newFilters: DashboardFilterValues) => {
    setFilters(newFilters)
  }

  const handleRefresh = () => {
    fetchDashboardData()
  }

  const handleExportPDF = () => {
    // Placeholder for PDF export functionality
    alert("PDF export will be implemented soon")
  }

  const handleExportCSV = () => {
    // Placeholder for CSV export functionality
    alert("CSV export will be implemented soon")
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Executive Dashboard"
        description="Real-time HR metrics and insights for your organization"
      >
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <FileText className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button size="sm" onClick={handleExportPDF}>
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </PageHeader>

      {/* Filters */}
      <DashboardFilters
        value={filters}
        onChange={handleFilterChange}
        onRefresh={handleRefresh}
        countries={data?.filterOptions?.countries || []}
        sites={data?.filterOptions?.sites || []}
        departments={data?.filterOptions?.departments || []}
        loading={loading}
      />

      {/* Main KPIs */}
      <StatsOverview kpis={data?.kpis || null} loading={loading} />

      {/* Secondary KPIs */}
      <SecondaryStats kpis={data?.kpis || null} loading={loading} />

      {/* Tabs for different views */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="workforce">Workforce</TabsTrigger>
          <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Headcount Chart */}
          <HeadcountChart data={data?.headcountEvolution || null} loading={loading} />

          {/* Distribution Charts */}
          <DistributionCharts
            genderData={data?.genderDistribution || null}
            departmentData={data?.departmentDistribution || null}
            countryData={data?.countryDistribution || null}
            categoryData={data?.categoryDistribution || null}
            loading={loading}
          />

          {/* Bottom Row: Activity & Alerts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <RecentActivityWidget activities={data?.recentActivity || null} loading={loading} />
            <AlertsWidget alerts={data?.alerts || null} loading={loading} />
          </div>
        </TabsContent>

        {/* Workforce Tab */}
        <TabsContent value="workforce" className="space-y-6">
          {/* Headcount Chart */}
          <HeadcountChart data={data?.headcountEvolution || null} loading={loading} />

          {/* Distribution Charts */}
          <DistributionCharts
            genderData={data?.genderDistribution || null}
            departmentData={data?.departmentDistribution || null}
            countryData={data?.countryDistribution || null}
            categoryData={data?.categoryDistribution || null}
            loading={loading}
          />

          {/* Leave Summary */}
          <div className="grid gap-6 lg:grid-cols-2">
            <LeaveSummary 
              data={data?.leaveSummary || null} 
              loading={loading}
              totalEmployees={data?.kpis?.effectifTotal}
            />
            <AlertsWidget alerts={data?.alerts || null} loading={loading} />
          </div>
        </TabsContent>

        {/* Recruitment Tab */}
        <TabsContent value="recruitment" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <RecruitmentPipeline data={data?.recruitmentPipeline || null} loading={loading} />
            <AlertsWidget alerts={data?.alerts || null} loading={loading} />
          </div>
        </TabsContent>

        {/* Training Tab */}
        <TabsContent value="training" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <TrainingStats data={data?.trainingStats || null} loading={loading} />
            <RecentActivityWidget activities={data?.recentActivity || null} loading={loading} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
