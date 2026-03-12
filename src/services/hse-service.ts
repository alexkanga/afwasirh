import { z } from "zod";
import { db } from "@/lib/db";
import type { IncidentSeverity, IncidentStatus, Prisma } from "@prisma/client";

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const incidentFormSchema = z.object({
  employeeId: z.string().optional().or(z.literal("")),
  incidentTypeId: z.string().min(1, "Incident type is required"),
  date: z.date(),
  location: z.string().optional().or(z.literal("")),
  description: z.string().min(1, "Description is required"),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  status: z.enum(["OPEN", "INVESTIGATING", "RESOLVED", "CLOSED"]),
  daysLost: z.number().int().min(0).default(0),
  rootCause: z.string().optional().or(z.literal("")),
  correctiveAction: z.string().optional().or(z.literal("")),
  resolvedAt: z.date().optional().nullable(),
});

export type IncidentFormData = z.infer<typeof incidentFormSchema>;

export const healthRecordFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  date: z.date(),
  type: z.string().min(1, "Type is required"),
  result: z.string().optional().or(z.literal("")),
  restrictions: z.string().optional().or(z.literal("")),
  isFitForWork: z.boolean().default(true),
  notes: z.string().optional().or(z.literal("")),
});

export type HealthRecordFormData = z.infer<typeof healthRecordFormSchema>;

export const preventionActionFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().or(z.literal("")),
  category: z.string().optional().or(z.literal("")),
  responsibleId: z.string().optional().or(z.literal("")),
  dueDate: z.date().optional().nullable(),
  status: z.string().default("PENDING"),
});

export type PreventionActionFormData = z.infer<typeof preventionActionFormSchema>;

// =============================================================================
// TYPES
// =============================================================================

export interface IncidentWithRelations {
  id: string;
  employeeId: string | null;
  incidentTypeId: string;
  date: Date;
  location: string | null;
  description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  daysLost: number;
  rootCause: string | null;
  correctiveAction: string | null;
  resolvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  } | null;
  incidentType: {
    id: string;
    name: string;
    code: string;
    category: string | null;
  };
}

export interface IncidentListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  incidentTypeId?: string;
  siteId?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface IncidentListResult {
  incidents: IncidentWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface HSEStatistics {
  totalIncidents: number;
  openIncidents: number;
  investigatingIncidents: number;
  resolvedIncidents: number;
  closedIncidents: number;
  totalDaysLost: number;
  criticalIncidents: number;
  highSeverityIncidents: number;
  mediumSeverityIncidents: number;
  lowSeverityIncidents: number;
  accidentRate: number;
  frequencyRate: number;
  severityRate: number;
}

export interface IncidentTrendData {
  month: string;
  year: number;
  monthName: string;
  count: number;
  daysLost: number;
}

export interface IncidentTypeDistribution {
  type: string;
  count: number;
  percentage: number;
}

export interface SeverityDistribution {
  severity: string;
  count: number;
  percentage: number;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getSeverityColor(severity: IncidentSeverity): string {
  switch (severity) {
    case "LOW":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "MEDIUM":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
    case "HIGH":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
    case "CRITICAL":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getSeverityLabel(severity: IncidentSeverity): string {
  switch (severity) {
    case "LOW":
      return "Low";
    case "MEDIUM":
      return "Medium";
    case "HIGH":
      return "High";
    case "CRITICAL":
      return "Critical";
    default:
      return severity;
  }
}

export function getIncidentStatusColor(status: IncidentStatus): string {
  switch (status) {
    case "OPEN":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    case "INVESTIGATING":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
    case "RESOLVED":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "CLOSED":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getIncidentStatusLabel(status: IncidentStatus): string {
  switch (status) {
    case "OPEN":
      return "Open";
    case "INVESTIGATING":
      return "Investigating";
    case "RESOLVED":
      return "Resolved";
    case "CLOSED":
      return "Closed";
    default:
      return status;
  }
}

// =============================================================================
// STATISTICS CALCULATIONS
// =============================================================================

/**
 * Calculate accident rate per 100 employees
 * Formula: (Number of accidents / Total employees) * 100
 */
export async function calculateAccidentRate(
  totalEmployees: number,
  periodStart?: Date,
  periodEnd?: Date
): Promise<number> {
  const where: Prisma.SafetyIncidentWhereInput = {};
  
  if (periodStart || periodEnd) {
    where.date = {};
    if (periodStart) where.date.gte = periodStart;
    if (periodEnd) where.date.lte = periodEnd;
  }

  const incidentCount = await db.safetyIncident.count({ where });
  
  if (totalEmployees === 0) return 0;
  return (incidentCount / totalEmployees) * 100;
}

/**
 * Calculate frequency rate
 * Formula: (Number of accidents * 1,000,000) / Total hours worked
 */
export async function calculateFrequencyRate(
  totalHoursWorked: number,
  periodStart?: Date,
  periodEnd?: Date
): Promise<number> {
  const where: Prisma.SafetyIncidentWhereInput = {};
  
  if (periodStart || periodEnd) {
    where.date = {};
    if (periodStart) where.date.gte = periodStart;
    if (periodEnd) where.date.lte = periodEnd;
  }

  const incidentCount = await db.safetyIncident.count({ where });
  
  if (totalHoursWorked === 0) return 0;
  return (incidentCount * 1000000) / totalHoursWorked;
}

/**
 * Calculate severity rate
 * Formula: (Days lost * 1,000,000) / Total hours worked
 */
export async function calculateSeverityRate(
  totalHoursWorked: number,
  periodStart?: Date,
  periodEnd?: Date
): Promise<number> {
  const where: Prisma.SafetyIncidentWhereInput = {};
  
  if (periodStart || periodEnd) {
    where.date = {};
    if (periodStart) where.date.gte = periodStart;
    if (periodEnd) where.date.lte = periodEnd;
  }

  const result = await db.safetyIncident.aggregate({
    where,
    _sum: { daysLost: true },
  });
  
  const daysLost = result._sum.daysLost || 0;
  
  if (totalHoursWorked === 0) return 0;
  return (daysLost * 1000000) / totalHoursWorked;
}

/**
 * Get comprehensive HSE statistics
 */
export async function getHSEStatistics(
  periodStart?: Date,
  periodEnd?: Date
): Promise<HSEStatistics> {
  const where: Prisma.SafetyIncidentWhereInput = {};
  
  if (periodStart || periodEnd) {
    where.date = {};
    if (periodStart) where.date.gte = periodStart;
    if (periodEnd) where.date.lte = periodEnd;
  }

  const [
    totalIncidents,
    openIncidents,
    investigatingIncidents,
    resolvedIncidents,
    closedIncidents,
    criticalIncidents,
    highSeverityIncidents,
    mediumSeverityIncidents,
    lowSeverityIncidents,
    daysLostResult,
    totalEmployees,
  ] = await Promise.all([
    db.safetyIncident.count({ where }),
    db.safetyIncident.count({ where: { ...where, status: "OPEN" } }),
    db.safetyIncident.count({ where: { ...where, status: "INVESTIGATING" } }),
    db.safetyIncident.count({ where: { ...where, status: "RESOLVED" } }),
    db.safetyIncident.count({ where: { ...where, status: "CLOSED" } }),
    db.safetyIncident.count({ where: { ...where, severity: "CRITICAL" } }),
    db.safetyIncident.count({ where: { ...where, severity: "HIGH" } }),
    db.safetyIncident.count({ where: { ...where, severity: "MEDIUM" } }),
    db.safetyIncident.count({ where: { ...where, severity: "LOW" } }),
    db.safetyIncident.aggregate({ where, _sum: { daysLost: true } }),
    db.employee.count({ where: { status: "ACTIVE" } }),
  ]);

  const totalDaysLost = daysLostResult._sum.daysLost || 0;
  
  // Calculate rates
  const accidentRate = totalEmployees > 0 ? (totalIncidents / totalEmployees) * 100 : 0;
  
  // Assume 1920 working hours per year per employee (48 weeks * 40 hours)
  // For a period, we'll estimate based on the period length
  let estimatedHours = 0;
  if (periodStart && periodEnd) {
    const monthsDiff = (periodEnd.getFullYear() - periodStart.getFullYear()) * 12 + 
                       (periodEnd.getMonth() - periodStart.getMonth()) + 1;
    estimatedHours = totalEmployees * 160 * monthsDiff; // 160 hours per month per employee
  } else {
    estimatedHours = totalEmployees * 1920; // Full year
  }
  
  const frequencyRate = estimatedHours > 0 ? (totalIncidents * 1000000) / estimatedHours : 0;
  const severityRate = estimatedHours > 0 ? (totalDaysLost * 1000000) / estimatedHours : 0;

  return {
    totalIncidents,
    openIncidents,
    investigatingIncidents,
    resolvedIncidents,
    closedIncidents,
    totalDaysLost,
    criticalIncidents,
    highSeverityIncidents,
    mediumSeverityIncidents,
    lowSeverityIncidents,
    accidentRate,
    frequencyRate,
    severityRate,
  };
}

/**
 * Get incident trend by month
 */
export async function getIncidentTrend(
  months: number = 12
): Promise<IncidentTrendData[]> {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
  
  const incidents = await db.safetyIncident.findMany({
    where: {
      date: { gte: startDate, lte: now },
    },
    select: {
      date: true,
      daysLost: true,
    },
  });
  
  // Group by month
  const monthMap = new Map<string, { count: number; daysLost: number }>();
  
  for (let i = 0; i < months; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    monthMap.set(key, { count: 0, daysLost: 0 });
  }
  
  incidents.forEach((incident) => {
    const key = `${incident.date.getFullYear()}-${String(incident.date.getMonth() + 1).padStart(2, "0")}`;
    const existing = monthMap.get(key);
    if (existing) {
      existing.count++;
      existing.daysLost += incident.daysLost;
    }
  });
  
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  
  return Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, data]) => {
      const [year, month] = key.split("-");
      return {
        month: key,
        year: parseInt(year),
        monthName: monthNames[parseInt(month) - 1],
        count: data.count,
        daysLost: data.daysLost,
      };
    });
}

/**
 * Get incident distribution by type
 */
export async function getIncidentTypeDistribution(
  periodStart?: Date,
  periodEnd?: Date
): Promise<IncidentTypeDistribution[]> {
  const where: Prisma.SafetyIncidentWhereInput = {};
  
  if (periodStart || periodEnd) {
    where.date = {};
    if (periodStart) where.date.gte = periodStart;
    if (periodEnd) where.date.lte = periodEnd;
  }

  const incidents = await db.safetyIncident.findMany({
    where,
    include: {
      incidentType: {
        select: { name: true },
      },
    },
  });
  
  const total = incidents.length;
  const typeMap = new Map<string, number>();
  
  incidents.forEach((incident) => {
    const typeName = incident.incidentType.name;
    typeMap.set(typeName, (typeMap.get(typeName) || 0) + 1);
  });
  
  return Array.from(typeMap.entries())
    .map(([type, count]) => ({
      type,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Get severity distribution
 */
export async function getSeverityDistribution(
  periodStart?: Date,
  periodEnd?: Date
): Promise<SeverityDistribution[]> {
  const where: Prisma.SafetyIncidentWhereInput = {};
  
  if (periodStart || periodEnd) {
    where.date = {};
    if (periodStart) where.date.gte = periodStart;
    if (periodEnd) where.date.lte = periodEnd;
  }

  const [
    total,
    low,
    medium,
    high,
    critical,
  ] = await Promise.all([
    db.safetyIncident.count({ where }),
    db.safetyIncident.count({ where: { ...where, severity: "LOW" } }),
    db.safetyIncident.count({ where: { ...where, severity: "MEDIUM" } }),
    db.safetyIncident.count({ where: { ...where, severity: "HIGH" } }),
    db.safetyIncident.count({ where: { ...where, severity: "CRITICAL" } }),
  ]);
  
  return [
    { severity: "Low", count: low, percentage: total > 0 ? (low / total) * 100 : 0 },
    { severity: "Medium", count: medium, percentage: total > 0 ? (medium / total) * 100 : 0 },
    { severity: "High", count: high, percentage: total > 0 ? (high / total) * 100 : 0 },
    { severity: "Critical", count: critical, percentage: total > 0 ? (critical / total) * 100 : 0 },
  ];
}

// =============================================================================
// DATABASE OPERATIONS - INCIDENTS
// =============================================================================

export async function getIncidents(params: IncidentListParams): Promise<IncidentListResult> {
  const {
    page = 1,
    pageSize = 10,
    search,
    status,
    severity,
    incidentTypeId,
    siteId,
    dateFrom,
    dateTo,
  } = params;
  
  const where: Prisma.SafetyIncidentWhereInput = {};
  
  // Search filter
  if (search) {
    where.OR = [
      { description: { contains: search, mode: "insensitive" } },
      { location: { contains: search, mode: "insensitive" } },
      { employee: { firstName: { contains: search, mode: "insensitive" } } },
      { employee: { lastName: { contains: search, mode: "insensitive" } } },
    ];
  }
  
  // Status filter
  if (status) {
    where.status = status;
  }
  
  // Severity filter
  if (severity) {
    where.severity = severity;
  }
  
  // Incident type filter
  if (incidentTypeId) {
    where.incidentTypeId = incidentTypeId;
  }
  
  // Site filter (through employee)
  if (siteId) {
    where.employee = { siteId };
  }
  
  // Date range filter
  if (dateFrom || dateTo) {
    where.date = {};
    if (dateFrom) where.date.gte = dateFrom;
    if (dateTo) where.date.lte = dateTo;
  }
  
  const [total, incidents] = await Promise.all([
    db.safetyIncident.count({ where }),
    db.safetyIncident.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
        incidentType: {
          select: {
            id: true,
            name: true,
            code: true,
            category: true,
          },
        },
      },
      orderBy: { date: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    incidents: incidents as IncidentWithRelations[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getIncidentById(id: string): Promise<IncidentWithRelations | null> {
  return db.safetyIncident.findUnique({
    where: { id },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
        },
      },
      incidentType: {
        select: {
          id: true,
          name: true,
          code: true,
          category: true,
        },
      },
    },
  }) as Promise<IncidentWithRelations | null>;
}

export async function createIncident(data: IncidentFormData) {
  const {
    employeeId,
    rootCause,
    correctiveAction,
    resolvedAt,
    location,
    ...rest
  } = data;

  return db.safetyIncident.create({
    data: {
      ...rest,
      employeeId: employeeId || null,
      location: location || null,
      rootCause: rootCause || null,
      correctiveAction: correctiveAction || null,
      resolvedAt: resolvedAt || null,
    },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
        },
      },
      incidentType: {
        select: {
          id: true,
          name: true,
          code: true,
          category: true,
        },
      },
    },
  });
}

export async function updateIncident(id: string, data: Partial<IncidentFormData>) {
  const {
    employeeId,
    rootCause,
    correctiveAction,
    resolvedAt,
    location,
    ...rest
  } = data;

  return db.safetyIncident.update({
    where: { id },
    data: {
      ...rest,
      employeeId: employeeId || null,
      location: location || null,
      rootCause: rootCause || null,
      correctiveAction: correctiveAction || null,
      resolvedAt: resolvedAt || null,
    },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
        },
      },
      incidentType: {
        select: {
          id: true,
          name: true,
          code: true,
          category: true,
        },
      },
    },
  });
}

export async function deleteIncident(id: string) {
  return db.safetyIncident.delete({
    where: { id },
  });
}

// =============================================================================
// DATABASE OPERATIONS - INCIDENT TYPES
// =============================================================================

export async function getIncidentTypes() {
  return db.incidentType.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
      category: true,
      description: true,
    },
  });
}

// =============================================================================
// DATABASE OPERATIONS - HEALTH RECORDS
// =============================================================================

export async function getHealthRecords(params: {
  page?: number;
  pageSize?: number;
  employeeId?: string;
  type?: string;
}) {
  const { page = 1, pageSize = 10, employeeId, type } = params;
  
  const where: Prisma.OccupationalHealthRecordWhereInput = {};
  
  if (employeeId) {
    where.employeeId = employeeId;
  }
  
  if (type) {
    where.type = type;
  }
  
  const [total, records] = await Promise.all([
    db.occupationalHealthRecord.count({ where }),
    db.occupationalHealthRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
          },
        },
      },
      orderBy: { date: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    records,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getHealthRecordById(id: string) {
  return db.occupationalHealthRecord.findUnique({
    where: { id },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
        },
      },
    },
  });
}

export async function createHealthRecord(data: HealthRecordFormData) {
  const { result, restrictions, notes, ...rest } = data;
  
  return db.occupationalHealthRecord.create({
    data: {
      ...rest,
      result: result || null,
      restrictions: restrictions || null,
      notes: notes || null,
    },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
        },
      },
    },
  });
}

export async function updateHealthRecord(id: string, data: Partial<HealthRecordFormData>) {
  const { result, restrictions, notes, ...rest } = data;
  
  return db.occupationalHealthRecord.update({
    where: { id },
    data: {
      ...rest,
      result: result || null,
      restrictions: restrictions || null,
      notes: notes || null,
    },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
        },
      },
    },
  });
}

export async function deleteHealthRecord(id: string) {
  return db.occupationalHealthRecord.delete({
    where: { id },
  });
}

// =============================================================================
// DATABASE OPERATIONS - PREVENTION ACTIONS
// =============================================================================

export async function getPreventionActions(params: {
  page?: number;
  pageSize?: number;
  status?: string;
  category?: string;
}) {
  const { page = 1, pageSize = 10, status, category } = params;
  
  const where: Prisma.PreventionActionWhereInput = {};
  
  if (status) {
    where.status = status;
  }
  
  if (category) {
    where.category = category;
  }
  
  const [total, actions] = await Promise.all([
    db.preventionAction.count({ where }),
    db.preventionAction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    actions,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getPreventionActionById(id: string) {
  return db.preventionAction.findUnique({
    where: { id },
  });
}

export async function createPreventionAction(data: PreventionActionFormData) {
  const { description, category, responsibleId, dueDate, ...rest } = data;
  
  return db.preventionAction.create({
    data: {
      ...rest,
      description: description || null,
      category: category || null,
      responsibleId: responsibleId || null,
      dueDate: dueDate || null,
    },
  });
}

export async function updatePreventionAction(id: string, data: Partial<PreventionActionFormData>) {
  const { description, category, responsibleId, dueDate, ...rest } = data;
  
  return db.preventionAction.update({
    where: { id },
    data: {
      ...rest,
      description: description || null,
      category: category || null,
      responsibleId: responsibleId || null,
      dueDate: dueDate || null,
      completedAt: data.status === "COMPLETED" ? new Date() : null,
    },
  });
}

export async function deletePreventionAction(id: string) {
  return db.preventionAction.delete({
    where: { id },
  });
}

// =============================================================================
// RECENT INCIDENTS
// =============================================================================

export async function getRecentIncidents(limit: number = 5): Promise<IncidentWithRelations[]> {
  return db.safetyIncident.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
        },
      },
      incidentType: {
        select: {
          id: true,
          name: true,
          code: true,
          category: true,
        },
      },
    },
  }) as Promise<IncidentWithRelations[]>;
}

// =============================================================================
// REFERENCE DATA
// =============================================================================

export async function getHSEReferenceData() {
  const [incidentTypes, sites, employees] = await Promise.all([
    getIncidentTypes(),
    db.site.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
    db.employee.findMany({
      where: { status: "ACTIVE" },
      orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeCode: true,
      },
    }),
  ]);
  
  return { incidentTypes, sites, employees };
}
