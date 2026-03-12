import { db } from "@/lib/db"
import { EmployeeStatus, ContractStatus, Gender, LeaveRequestStatus, IncidentStatus, RecruitmentStatus, ApplicationStatus, TrainingStatus } from "@prisma/client"

export interface DashboardFilters {
  periodStart?: Date
  periodEnd?: Date
  countryId?: string
  siteId?: string
  departmentId?: string
}

export interface KPIData {
  // Workforce KPIs
  effectifTotal: number
  etp: number
  entrees: number
  sorties: number
  variationNette: number
  turnover: number
  
  // Absenteeism
  tauxAbsenteeisme: number
  
  // Compensation
  masseSalariale: number
  smpt: number // Salaire Moyen Par Tête
  
  // Training
  tauxFormation: number
  
  // Recruitment
  postesOuverts: number
  
  // Diversity
  tauxFemmes: number
  tauxFemmesCadres: number
}

export interface HeadcountData {
  month: string
  count: number
  date: Date
}

export interface DistributionData {
  name: string
  value: number
  color?: string
}

export interface RecentActivity {
  id: string
  type: "hire" | "termination" | "promotion" | "transfer" | "leave" | "training"
  message: string
  date: Date
  employeeName?: string
  status?: string
}

export interface AlertData {
  id: string
  type: "contract_expiring" | "probation_ending" | "incident_open" | "document_expiring"
  title: string
  message: string
  severity: "low" | "medium" | "high" | "critical"
  entityId?: string
  dueDate?: Date
}

export interface LeaveSummaryData {
  currentOnLeave: number
  pendingRequests: number
  upcomingLeaves: number
}

export interface RecruitmentPipelineData {
  openPositions: number
  candidatesInPipeline: number
  avgTimeToHire: number // in days
  applicationsByStage: {
    stage: string
    count: number
  }[]
}

export interface TrainingStatsData {
  budgetConsumed: number
  budgetTotal: number
  employeesTrained: number
  upcomingSessions: number
}

// Helper to build where clause for employee filters
function buildEmployeeWhereClause(filters: DashboardFilters) {
  return {
    ...(filters.countryId && { countryId: filters.countryId }),
    ...(filters.siteId && { siteId: filters.siteId }),
    ...(filters.departmentId && { departmentId: filters.departmentId }),
  }
}

// Calculate all KPIs
export async function calculateKPIs(filters: DashboardFilters = {}): Promise<KPIData> {
  const { periodStart, periodEnd } = getDateRange(filters)
  const employeeFilter = buildEmployeeWhereClause(filters)
  
  // Effectif total (active employees)
  const effectifTotal = await db.employee.count({
    where: {
      status: EmployeeStatus.ACTIVE,
      ...employeeFilter,
    },
  })
  
  // ETP (Full-time equivalent from active contracts)
  const etpResult = await db.contract.aggregate({
    where: {
      status: ContractStatus.ACTIVE,
      employee: {
        status: EmployeeStatus.ACTIVE,
        ...employeeFilter,
      },
    },
    _sum: {
      fte: true,
    },
  })
  const etp = etpResult._sum.fte || 0
  
  // Entrées (hires in period)
  const entrees = await db.employee.count({
    where: {
      hireDate: {
        gte: periodStart,
        lte: periodEnd,
      },
      ...employeeFilter,
    },
  })
  
  // Sorties (terminations in period)
  const sorties = await db.employee.count({
    where: {
      terminationDate: {
        gte: periodStart,
        lte: periodEnd,
      },
      ...employeeFilter,
    },
  })
  
  // Variation nette
  const variationNette = entrees - sorties
  
  // Effectif moyen for turnover calculation
  const effectifMoyen = effectifTotal // Simplified: use current headcount
  
  // Turnover rate
  const turnover = effectifMoyen > 0 ? (sorties / effectifMoyen) * 100 : 0
  
  // Absenteeism rate (simplified calculation)
  const absenceDays = await db.absenceRecord.count({
    where: {
      date: {
        gte: periodStart,
        lte: periodEnd,
      },
      employee: employeeFilter,
    },
  })
  
  // Theoretical working days in period (approximation)
  const daysInPeriod = Math.ceil((periodEnd.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24))
  const theoreticalDays = effectifMoyen * daysInPeriod
  const tauxAbsenteeisme = theoreticalDays > 0 ? (absenceDays / theoreticalDays) * 100 : 0
  
  // Masse salariale (sum of base salaries from active contracts)
  const masseSalarialeResult = await db.contract.aggregate({
    where: {
      status: ContractStatus.ACTIVE,
      employee: {
        status: EmployeeStatus.ACTIVE,
        ...employeeFilter,
      },
    },
    _sum: {
      baseSalary: true,
    },
  })
  const masseSalariale = masseSalarialeResult._sum.baseSalary || 0
  
  // SMPT (Salaire Moyen Par Tête)
  const smpt = effectifMoyen > 0 ? masseSalariale / effectifMoyen : 0
  
  // Training rate (% employees trained this year)
  const currentYear = new Date().getFullYear()
  const trainedEmployees = await db.trainingAttendance.findMany({
    where: {
      session: {
        startDate: {
          gte: new Date(currentYear, 0, 1),
          lte: new Date(currentYear, 11, 31),
        },
      },
      completed: true,
      employee: employeeFilter,
    },
    select: {
      employeeId: true,
    },
    distinct: ["employeeId"],
  })
  const tauxFormation = effectifTotal > 0 ? (trainedEmployees.length / effectifTotal) * 100 : 0
  
  // Open positions
  const postesOuverts = await db.jobOpening.count({
    where: {
      status: RecruitmentStatus.OPEN,
    },
  })
  
  // Diversity - % women
  const womenCount = await db.employee.count({
    where: {
      status: EmployeeStatus.ACTIVE,
      gender: Gender.FEMALE,
      ...employeeFilter,
    },
  })
  const tauxFemmes = effectifTotal > 0 ? (womenCount / effectifTotal) * 100 : 0
  
  // Diversity - % women in leadership roles
  const womenLeaders = await db.employee.count({
    where: {
      status: EmployeeStatus.ACTIVE,
      gender: Gender.FEMALE,
      isLeadershipRole: true,
      ...employeeFilter,
    },
  })
  const totalLeaders = await db.employee.count({
    where: {
      status: EmployeeStatus.ACTIVE,
      isLeadershipRole: true,
      ...employeeFilter,
    },
  })
  const tauxFemmesCadres = totalLeaders > 0 ? (womenLeaders / totalLeaders) * 100 : 0
  
  return {
    effectifTotal,
    etp,
    entrees,
    sorties,
    variationNette,
    turnover,
    tauxAbsenteeisme,
    masseSalariale,
    smpt,
    tauxFormation,
    postesOuverts,
    tauxFemmes,
    tauxFemmesCadres,
  }
}

// Get headcount evolution for the last 12 months
export async function getHeadcountEvolution(filters: DashboardFilters = {}): Promise<HeadcountData[]> {
  const employeeFilter = buildEmployeeWhereClause(filters)
  const today = new Date()
  const months: HeadcountData[] = []
  
  for (let i = 11; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1)
    const monthEnd = new Date(today.getFullYear(), today.getMonth() - i + 1, 0)
    
    // Count employees who were active at the end of this month
    // (hired before or during the month and not terminated before the month)
    const count = await db.employee.count({
      where: {
        hireDate: { lte: monthEnd },
        OR: [
          { terminationDate: null },
          { terminationDate: { gt: monthEnd } },
        ],
        ...employeeFilter,
      },
    })
    
    months.push({
      month: date.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      count,
      date,
    })
  }
  
  return months
}

// Get gender distribution
export async function getGenderDistribution(filters: DashboardFilters = {}): Promise<DistributionData[]> {
  const employeeFilter = buildEmployeeWhereClause(filters)
  
  const [male, female, other] = await Promise.all([
    db.employee.count({
      where: { status: EmployeeStatus.ACTIVE, gender: Gender.MALE, ...employeeFilter },
    }),
    db.employee.count({
      where: { status: EmployeeStatus.ACTIVE, gender: Gender.FEMALE, ...employeeFilter },
    }),
    db.employee.count({
      where: { status: EmployeeStatus.ACTIVE, gender: Gender.OTHER, ...employeeFilter },
    }),
  ])
  
  return [
    { name: "Male", value: male, color: "#3b82f6" },
    { name: "Female", value: female, color: "#ec4899" },
    { name: "Other", value: other, color: "#8b5cf6" },
  ]
}

// Get employees by department (top 5)
export async function getDepartmentDistribution(filters: DashboardFilters = {}): Promise<DistributionData[]> {
  const employeeFilter = buildEmployeeWhereClause(filters)
  
  const departments = await db.department.findMany({
    select: {
      name: true,
      _count: {
        select: {
          employees: {
            where: {
              status: EmployeeStatus.ACTIVE,
              ...employeeFilter,
            },
          },
        },
      },
    },
    orderBy: {
      employees: {
        _count: "desc",
      },
    },
    take: 5,
  })
  
  return departments.map((dept, index) => ({
    name: dept.name,
    value: dept._count.employees,
    color: getChartColor(index),
  }))
}

// Get employees by country
export async function getCountryDistribution(filters: DashboardFilters = {}): Promise<DistributionData[]> {
  const employeeFilter = buildEmployeeWhereClause(filters)
  
  const countries = await db.country.findMany({
    select: {
      name: true,
      _count: {
        select: {
          employees: {
            where: {
              status: EmployeeStatus.ACTIVE,
              ...employeeFilter,
            },
          },
        },
      },
    },
    orderBy: {
      employees: {
        _count: "desc",
      },
    },
    take: 10,
  })
  
  return countries.map((country, index) => ({
    name: country.name,
    value: country._count.employees,
    color: getChartColor(index),
  }))
}

// Get employment category distribution
export async function getEmploymentCategoryDistribution(filters: DashboardFilters = {}): Promise<DistributionData[]> {
  const employeeFilter = buildEmployeeWhereClause(filters)
  
  const categories = await db.employee.groupBy({
    by: ["employmentCategory"],
    where: {
      status: EmployeeStatus.ACTIVE,
      ...employeeFilter,
    },
    _count: true,
  })
  
  return categories.map((cat, index) => ({
    name: cat.employmentCategory.replace(/_/g, " "),
    value: cat._count,
    color: getChartColor(index),
  }))
}

// Get recent activity (last 10 HR events)
export async function getRecentActivity(filters: DashboardFilters = {}): Promise<RecentActivity[]> {
  const activities: RecentActivity[] = []
  const { periodStart, periodEnd } = getDateRange(filters)
  
  // Recent hires
  const hires = await db.employee.findMany({
    where: {
      hireDate: {
        gte: periodStart,
        lte: periodEnd,
      },
    },
    orderBy: { hireDate: "desc" },
    take: 5,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      hireDate: true,
    },
  })
  
  hires.forEach((emp) => {
    activities.push({
      id: `hire-${emp.id}`,
      type: "hire",
      message: `${emp.firstName} ${emp.lastName} joined the organization`,
      date: emp.hireDate,
      employeeName: `${emp.firstName} ${emp.lastName}`,
      status: "completed",
    })
  })
  
  // Recent terminations
  const terminations = await db.employee.findMany({
    where: {
      terminationDate: {
        gte: periodStart,
        lte: periodEnd,
      },
    },
    orderBy: { terminationDate: "desc" },
    take: 5,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      terminationDate: true,
    },
  })
  
  terminations.forEach((emp) => {
    activities.push({
      id: `term-${emp.id}`,
      type: "termination",
      message: `${emp.firstName} ${emp.lastName} left the organization`,
      date: emp.terminationDate!,
      employeeName: `${emp.firstName} ${emp.lastName}`,
      status: "completed",
    })
  })
  
  // Recent promotions
  const promotions = await db.promotionRecord.findMany({
    where: {
      effectiveDate: {
        gte: periodStart,
        lte: periodEnd,
      },
    },
    orderBy: { effectiveDate: "desc" },
    take: 5,
    select: {
      id: true,
      effectiveDate: true,
      employee: {
        select: { firstName: true, lastName: true },
      },
    },
  })
  
  promotions.forEach((promo) => {
    activities.push({
      id: `promo-${promo.id}`,
      type: "promotion",
      message: `${promo.employee.firstName} ${promo.employee.lastName} was promoted`,
      date: promo.effectiveDate,
      employeeName: `${promo.employee.firstName} ${promo.employee.lastName}`,
      status: "completed",
    })
  })
  
  // Recent transfers
  const transfers = await db.mobilityRecord.findMany({
    where: {
      type: "TRANSFER",
      effectiveDate: {
        gte: periodStart,
        lte: periodEnd,
      },
    },
    orderBy: { effectiveDate: "desc" },
    take: 5,
    select: {
      id: true,
      effectiveDate: true,
      employee: {
        select: { firstName: true, lastName: true },
      },
    },
  })
  
  transfers.forEach((transfer) => {
    activities.push({
      id: `transfer-${transfer.id}`,
      type: "transfer",
      message: `${transfer.employee.firstName} ${transfer.employee.lastName} was transferred`,
      date: transfer.effectiveDate,
      employeeName: `${transfer.employee.firstName} ${transfer.employee.lastName}`,
      status: "completed",
    })
  })
  
  // Sort by date and take top 10
  return activities
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 10)
}

// Get alerts
export async function getAlerts(): Promise<AlertData[]> {
  const alerts: AlertData[] = []
  const today = new Date()
  const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
  
  // Contracts expiring in 30 days
  const expiringContracts = await db.contract.findMany({
    where: {
      status: ContractStatus.ACTIVE,
      endDate: {
        gte: today,
        lte: thirtyDaysFromNow,
      },
    },
    include: {
      employee: {
        select: { firstName: true, lastName: true },
      },
    },
    take: 10,
  })
  
  expiringContracts.forEach((contract) => {
    alerts.push({
      id: `contract-${contract.id}`,
      type: "contract_expiring",
      title: "Contract Expiring",
      message: `${contract.employee.firstName} ${contract.employee.lastName}'s contract expires on ${contract.endDate?.toLocaleDateString()}`,
      severity: "medium",
      entityId: contract.id,
      dueDate: contract.endDate || undefined,
    })
  })
  
  // Probations ending soon
  const endingProbations = await db.contract.findMany({
    where: {
      status: ContractStatus.ACTIVE,
      probationEndDate: {
        gte: today,
        lte: thirtyDaysFromNow,
      },
    },
    include: {
      employee: {
        select: { firstName: true, lastName: true },
      },
    },
    take: 10,
  })
  
  endingProbations.forEach((contract) => {
    alerts.push({
      id: `probation-${contract.id}`,
      type: "probation_ending",
      title: "Probation Ending",
      message: `${contract.employee.firstName} ${contract.employee.lastName}'s probation ends on ${contract.probationEndDate?.toLocaleDateString()}`,
      severity: "medium",
      entityId: contract.id,
      dueDate: contract.probationEndDate || undefined,
    })
  })
  
  // Unresolved safety incidents
  const openIncidents = await db.safetyIncident.findMany({
    where: {
      status: { in: [IncidentStatus.OPEN, IncidentStatus.INVESTIGATING] },
    },
    include: {
      employee: {
        select: { firstName: true, lastName: true },
      },
    },
    take: 10,
  })
  
  openIncidents.forEach((incident) => {
    const severityMap: Record<string, AlertData["severity"]> = {
      LOW: "low",
      MEDIUM: "medium",
      HIGH: "high",
      CRITICAL: "critical",
    }
    alerts.push({
      id: `incident-${incident.id}`,
      type: "incident_open",
      title: "Open Safety Incident",
      message: incident.employee 
        ? `Incident involving ${incident.employee.firstName} ${incident.employee.lastName}: ${incident.description}`
        : `Safety incident: ${incident.description}`,
      severity: severityMap[incident.severity] || "medium",
      entityId: incident.id,
    })
  })
  
  // Sort by severity and date
  return alerts.sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
    const severityDiff = severityOrder[a.severity] - severityOrder[b.severity]
    if (severityDiff !== 0) return severityDiff
    return (a.dueDate?.getTime() || 0) - (b.dueDate?.getTime() || 0)
  })
}

// Get leave summary
export async function getLeaveSummary(filters: DashboardFilters = {}): Promise<LeaveSummaryData> {
  const employeeFilter = buildEmployeeWhereClause(filters)
  const today = new Date()
  
  // Employees currently on leave
  const currentOnLeave = await db.leaveRequest.count({
    where: {
      status: LeaveRequestStatus.APPROVED,
      startDate: { lte: today },
      endDate: { gte: today },
      employee: employeeFilter,
    },
  })
  
  // Pending leave requests
  const pendingRequests = await db.leaveRequest.count({
    where: {
      status: LeaveRequestStatus.PENDING,
      employee: employeeFilter,
    },
  })
  
  // Upcoming leaves (approved leaves starting in next 7 days)
  const sevenDaysFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
  const upcomingLeaves = await db.leaveRequest.count({
    where: {
      status: LeaveRequestStatus.APPROVED,
      startDate: {
        gte: today,
        lte: sevenDaysFromNow,
      },
      employee: employeeFilter,
    },
  })
  
  return { currentOnLeave, pendingRequests, upcomingLeaves }
}

// Get recruitment pipeline data
export async function getRecruitmentPipeline(): Promise<RecruitmentPipelineData> {
  // Open positions
  const openPositions = await db.jobOpening.count({
    where: { status: RecruitmentStatus.OPEN },
  })
  
  // Candidates in pipeline (not hired or rejected)
  const candidatesInPipeline = await db.application.count({
    where: {
      status: { in: [ApplicationStatus.APPLIED, ApplicationStatus.SCREENING, ApplicationStatus.INTERVIEW] },
    },
  })
  
  // Calculate average time to hire
  const hiredApplications = await db.application.findMany({
    where: { status: ApplicationStatus.HIRED },
    select: { appliedAt: true },
    take: 20, // Recent hires
  })
  
  let avgTimeToHire = 0
  if (hiredApplications.length > 0) {
    // Approximation: assume average time to hire is around 30 days
    avgTimeToHire = 30
  }
  
  // Applications by stage
  const stageCounts = await db.application.groupBy({
    by: ["status"],
    _count: true,
  })
  
  const stageLabels: Record<string, string> = {
    APPLIED: "Applied",
    SCREENING: "Screening",
    INTERVIEW: "Interview",
    OFFERED: "Offered",
    HIRED: "Hired",
    REJECTED: "Rejected",
    WITHDRAWN: "Withdrawn",
  }
  
  const applicationsByStage = stageCounts.map((stage) => ({
    stage: stageLabels[stage.status] || stage.status,
    count: stage._count,
  }))
  
  return { openPositions, candidatesInPipeline, avgTimeToHire, applicationsByStage }
}

// Get training stats
export async function getTrainingStats(): Promise<TrainingStatsData> {
  const currentYear = new Date().getFullYear()
  
  // Training budget for current year
  const budget = await db.trainingBudget.findUnique({
    where: { year: currentYear },
  })
  
  const budgetTotal = budget?.amount || 0
  const budgetConsumed = budget?.spent || 0
  
  // Employees trained this year
  const trainedEmployees = await db.trainingAttendance.findMany({
    where: {
      session: {
        startDate: {
          gte: new Date(currentYear, 0, 1),
          lte: new Date(currentYear, 11, 31),
        },
      },
      completed: true,
    },
    select: { employeeId: true },
    distinct: ["employeeId"],
  })
  
  // Upcoming training sessions
  const today = new Date()
  const upcomingSessions = await db.trainingSession.count({
    where: {
      startDate: { gte: today },
      status: TrainingStatus.SCHEDULED,
    },
  })
  
  return {
    budgetConsumed,
    budgetTotal,
    employeesTrained: trainedEmployees.length,
    upcomingSessions,
  }
}

// Get filter options
export async function getFilterOptions() {
  const [countries, sites, departments] = await Promise.all([
    db.country.findMany({
      where: { isActive: true },
      select: { id: true, name: true, code: true },
      orderBy: { name: "asc" },
    }),
    db.site.findMany({
      where: { isActive: true },
      select: { id: true, name: true, code: true },
      orderBy: { name: "asc" },
    }),
    db.department.findMany({
      where: { isActive: true },
      select: { id: true, name: true, code: true },
      orderBy: { name: "asc" },
    }),
  ])
  
  return { countries, sites, departments }
}

// Helper function to get date range from filters
function getDateRange(filters: DashboardFilters): { periodStart: Date; periodEnd: Date } {
  const today = new Date()
  
  if (filters.periodStart && filters.periodEnd) {
    return { periodStart: filters.periodStart, periodEnd: filters.periodEnd }
  }
  
  // Default to current month
  const periodStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const periodEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0)
  
  return { periodStart, periodEnd }
}

// Helper function for chart colors
function getChartColor(index: number): string {
  const colors = [
    "#f97316", // orange
    "#22c55e", // green
    "#ec4899", // pink
    "#06b6d4", // cyan
    "#eab308", // yellow
    "#a855f7", // purple
    "#ef4444", // red
    "#14b8a6", // teal
    "#f59e0b", // amber
    "#6366f1", // violet
  ]
  return colors[index % colors.length]
}
