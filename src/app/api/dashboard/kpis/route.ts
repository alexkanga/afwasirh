import { NextRequest, NextResponse } from "next/server"
import {
  calculateKPIs,
  getHeadcountEvolution,
  getGenderDistribution,
  getDepartmentDistribution,
  getCountryDistribution,
  getEmploymentCategoryDistribution,
  getRecentActivity,
  getAlerts,
  getLeaveSummary,
  getRecruitmentPipeline,
  getTrainingStats,
  getFilterOptions,
  DashboardFilters,
} from "@/services/dashboard-service"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Parse filter parameters
    const periodStart = searchParams.get("periodStart")
    const periodEnd = searchParams.get("periodEnd")
    const countryId = searchParams.get("countryId")
    const siteId = searchParams.get("siteId")
    const departmentId = searchParams.get("departmentId")
    
    const filters: DashboardFilters = {
      periodStart: periodStart ? new Date(periodStart) : undefined,
      periodEnd: periodEnd ? new Date(periodEnd) : undefined,
      countryId: countryId || undefined,
      siteId: siteId || undefined,
      departmentId: departmentId || undefined,
    }
    
    // Determine what data to fetch based on query params
    const dataType = searchParams.get("data") || "all"
    
    if (dataType === "filters") {
      const filterOptions = await getFilterOptions()
      return NextResponse.json(filterOptions)
    }
    
    if (dataType === "kpis") {
      const kpis = await calculateKPIs(filters)
      return NextResponse.json(kpis)
    }
    
    if (dataType === "headcount") {
      const headcount = await getHeadcountEvolution(filters)
      return NextResponse.json(headcount)
    }
    
    if (dataType === "gender") {
      const distribution = await getGenderDistribution(filters)
      return NextResponse.json(distribution)
    }
    
    if (dataType === "departments") {
      const distribution = await getDepartmentDistribution(filters)
      return NextResponse.json(distribution)
    }
    
    if (dataType === "countries") {
      const distribution = await getCountryDistribution(filters)
      return NextResponse.json(distribution)
    }
    
    if (dataType === "categories") {
      const distribution = await getEmploymentCategoryDistribution(filters)
      return NextResponse.json(distribution)
    }
    
    if (dataType === "activity") {
      const activity = await getRecentActivity(filters)
      return NextResponse.json(activity)
    }
    
    if (dataType === "alerts") {
      const alerts = await getAlerts()
      return NextResponse.json(alerts)
    }
    
    if (dataType === "leave") {
      const leave = await getLeaveSummary(filters)
      return NextResponse.json(leave)
    }
    
    if (dataType === "recruitment") {
      const recruitment = await getRecruitmentPipeline()
      return NextResponse.json(recruitment)
    }
    
    if (dataType === "training") {
      const training = await getTrainingStats()
      return NextResponse.json(training)
    }
    
    // Fetch all dashboard data in parallel
    const [
      kpis,
      headcountEvolution,
      genderDistribution,
      departmentDistribution,
      countryDistribution,
      categoryDistribution,
      recentActivity,
      alerts,
      leaveSummary,
      recruitmentPipeline,
      trainingStats,
      filterOptions,
    ] = await Promise.all([
      calculateKPIs(filters),
      getHeadcountEvolution(filters),
      getGenderDistribution(filters),
      getDepartmentDistribution(filters),
      getCountryDistribution(filters),
      getEmploymentCategoryDistribution(filters),
      getRecentActivity(filters),
      getAlerts(),
      getLeaveSummary(filters),
      getRecruitmentPipeline(),
      getTrainingStats(),
      getFilterOptions(),
    ])
    
    return NextResponse.json({
      kpis,
      headcountEvolution,
      genderDistribution,
      departmentDistribution,
      countryDistribution,
      categoryDistribution,
      recentActivity,
      alerts,
      leaveSummary,
      recruitmentPipeline,
      trainingStats,
      filterOptions,
    })
  } catch (error) {
    console.error("Error fetching dashboard data:", error)
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    )
  }
}
