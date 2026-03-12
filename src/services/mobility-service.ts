import { z } from "zod";
import { db } from "@/lib/db";
import type { PromotionRecord, MobilityRecord, Prisma } from "@prisma/client";

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const promotionFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  previousPositionId: z.string().optional().or(z.literal("")),
  newPositionId: z.string().min(1, "New position is required"),
  previousGradeId: z.string().optional().or(z.literal("")),
  newGradeId: z.string().min(1, "New grade is required"),
  previousSalary: z.number().min(0).optional(),
  newSalary: z.number().min(0, "New salary is required"),
  effectiveDate: z.date(),
  reason: z.string().min(1, "Reason is required"),
});

export const transferFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  type: z.enum(["TRANSFER", "PROMOTION", "DEMOTION", "LATERAL"]),
  previousSiteId: z.string().optional().or(z.literal("")),
  newSiteId: z.string().optional().or(z.literal("")),
  previousDepartmentId: z.string().optional().or(z.literal("")),
  newDepartmentId: z.string().min(1, "New department is required"),
  previousServiceId: z.string().optional().or(z.literal("")),
  newServiceId: z.string().optional().or(z.literal("")),
  effectiveDate: z.date(),
  reason: z.string().min(1, "Reason is required"),
});

export type PromotionFormData = z.infer<typeof promotionFormSchema>;
export type TransferFormData = z.infer<typeof transferFormSchema>;

// =============================================================================
// TYPES
// =============================================================================

export interface PromotionWithRelations extends PromotionRecord {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    department?: { id: string; name: string } | null;
  };
  previousPosition?: { id: string; title: string; code: string } | null;
  newPosition?: { id: string; title: string; code: string } | null;
  previousGrade?: { id: string; name: string; level: number } | null;
  newGrade?: { id: string; name: string; level: number } | null;
}

export interface MobilityWithRelations extends MobilityRecord {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  };
  previousSite?: { id: string; name: string; code: string } | null;
  newSite?: { id: string; name: string; code: string } | null;
  previousDepartment?: { id: string; name: string; code: string } | null;
  newDepartment?: { id: string; name: string; code: string } | null;
  previousService?: { id: string; name: string; code: string } | null;
  newService?: { id: string; name: string; code: string } | null;
}

export interface PromotionListParams {
  page?: number;
  pageSize?: number;
  employeeId?: string;
  departmentId?: string;
  startDate?: Date;
  endDate?: Date;
  year?: number;
}

export interface TransferListParams {
  page?: number;
  pageSize?: number;
  employeeId?: string;
  type?: string;
  departmentId?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface PromotionListResult {
  promotions: PromotionWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TransferListResult {
  transfers: MobilityWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface MobilityStatistics {
  promotionsThisYear: number;
  transfersThisYear: number;
  internalMobilityRate: number;
  averageSalaryIncrease: number;
  byType: { type: string; count: number }[];
  byMonth: { month: string; promotions: number; transfers: number }[];
  recentPromotions: PromotionWithRelations[];
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getMobilityTypeLabel(type: string): string {
  switch (type) {
    case "TRANSFER":
      return "Transfer";
    case "PROMOTION":
      return "Promotion";
    case "DEMOTION":
      return "Demotion";
    case "LATERAL":
      return "Lateral Move";
    default:
      return type;
  }
}

export function getMobilityTypeColor(type: string): string {
  switch (type) {
    case "TRANSFER":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "PROMOTION":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "DEMOTION":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    case "LATERAL":
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

// =============================================================================
// DATABASE OPERATIONS - PROMOTIONS
// =============================================================================

export async function getPromotions(params: PromotionListParams): Promise<PromotionListResult> {
  const { page = 1, pageSize = 10, employeeId, departmentId, startDate, endDate, year } = params;

  const where: Prisma.PromotionRecordWhereInput = {};

  if (employeeId) {
    where.employeeId = employeeId;
  }

  if (departmentId) {
    where.employee = { departmentId };
  }

  if (startDate || endDate) {
    where.effectiveDate = {};
    if (startDate) where.effectiveDate.gte = startDate;
    if (endDate) where.effectiveDate.lte = endDate;
  }

  if (year) {
    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31);
    where.effectiveDate = { gte: yearStart, lte: yearEnd };
  }

  const [total, promotions] = await Promise.all([
    db.promotionRecord.count({ where }),
    db.promotionRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            department: { select: { id: true, name: true } },
          },
        },
        previousPosition: { select: { id: true, title: true, code: true } },
        newPosition: { select: { id: true, title: true, code: true } },
        previousGrade: { select: { id: true, name: true, level: true } },
        newGrade: { select: { id: true, name: true, level: true } },
      },
      orderBy: [{ effectiveDate: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    promotions: promotions as PromotionWithRelations[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getPromotionById(id: string): Promise<PromotionWithRelations | null> {
  const promotion = await db.promotionRecord.findUnique({
    where: { id },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
          department: { select: { id: true, name: true } },
        },
      },
      previousPosition: { select: { id: true, title: true, code: true } },
      newPosition: { select: { id: true, title: true, code: true } },
      previousGrade: { select: { id: true, name: true, level: true } },
      newGrade: { select: { id: true, name: true, level: true } },
    },
  });

  return promotion as PromotionWithRelations | null;
}

export async function createPromotion(data: PromotionFormData): Promise<PromotionRecord> {
  return db.promotionRecord.create({
    data: {
      employeeId: data.employeeId,
      previousPositionId: data.previousPositionId || null,
      newPositionId: data.newPositionId,
      previousGradeId: data.previousGradeId || null,
      newGradeId: data.newGradeId,
      previousSalary: data.previousSalary,
      newSalary: data.newSalary,
      effectiveDate: data.effectiveDate,
      reason: data.reason,
    },
  });
}

export async function updatePromotion(
  id: string,
  data: Partial<PromotionFormData>
): Promise<PromotionRecord> {
  return db.promotionRecord.update({
    where: { id },
    data: {
      previousPositionId: data.previousPositionId,
      newPositionId: data.newPositionId,
      previousGradeId: data.previousGradeId,
      newGradeId: data.newGradeId,
      previousSalary: data.previousSalary,
      newSalary: data.newSalary,
      effectiveDate: data.effectiveDate,
      reason: data.reason,
    },
  });
}

export async function deletePromotion(id: string): Promise<PromotionRecord> {
  return db.promotionRecord.delete({
    where: { id },
  });
}

// =============================================================================
// DATABASE OPERATIONS - TRANSFERS (MOBILITY RECORDS)
// =============================================================================

export async function getTransfers(params: TransferListParams): Promise<TransferListResult> {
  const { page = 1, pageSize = 10, employeeId, type, departmentId, startDate, endDate } = params;

  const where: Prisma.MobilityRecordWhereInput = {};

  if (employeeId) {
    where.employeeId = employeeId;
  }

  if (type) {
    where.type = type;
  }

  if (departmentId) {
    where.OR = [
      { previousDepartmentId: departmentId },
      { newDepartmentId: departmentId },
    ];
  }

  if (startDate || endDate) {
    where.effectiveDate = {};
    if (startDate) where.effectiveDate.gte = startDate;
    if (endDate) where.effectiveDate.lte = endDate;
  }

  const [total, transfers] = await Promise.all([
    db.mobilityRecord.count({ where }),
    db.mobilityRecord.findMany({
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
        previousSite: { select: { id: true, name: true, code: true } },
        newSite: { select: { id: true, name: true, code: true } },
        previousDepartment: { select: { id: true, name: true, code: true } },
        newDepartment: { select: { id: true, name: true, code: true } },
        previousService: { select: { id: true, name: true, code: true } },
        newService: { select: { id: true, name: true, code: true } },
      },
      orderBy: [{ effectiveDate: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    transfers: transfers as MobilityWithRelations[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getTransferById(id: string): Promise<MobilityWithRelations | null> {
  const transfer = await db.mobilityRecord.findUnique({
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
      previousSite: { select: { id: true, name: true, code: true } },
      newSite: { select: { id: true, name: true, code: true } },
      previousDepartment: { select: { id: true, name: true, code: true } },
      newDepartment: { select: { id: true, name: true, code: true } },
      previousService: { select: { id: true, name: true, code: true } },
      newService: { select: { id: true, name: true, code: true } },
    },
  });

  return transfer as MobilityWithRelations | null;
}

export async function createTransfer(data: TransferFormData): Promise<MobilityRecord> {
  return db.mobilityRecord.create({
    data: {
      employeeId: data.employeeId,
      type: data.type,
      previousSiteId: data.previousSiteId || null,
      newSiteId: data.newSiteId || null,
      previousDepartmentId: data.previousDepartmentId || null,
      newDepartmentId: data.newDepartmentId,
      previousServiceId: data.previousServiceId || null,
      newServiceId: data.newServiceId || null,
      effectiveDate: data.effectiveDate,
      reason: data.reason,
    },
  });
}

export async function updateTransfer(
  id: string,
  data: Partial<TransferFormData>
): Promise<MobilityRecord> {
  return db.mobilityRecord.update({
    where: { id },
    data: {
      type: data.type,
      previousSiteId: data.previousSiteId,
      newSiteId: data.newSiteId,
      previousDepartmentId: data.previousDepartmentId,
      newDepartmentId: data.newDepartmentId,
      previousServiceId: data.previousServiceId,
      newServiceId: data.newServiceId,
      effectiveDate: data.effectiveDate,
      reason: data.reason,
    },
  });
}

export async function deleteTransfer(id: string): Promise<MobilityRecord> {
  return db.mobilityRecord.delete({
    where: { id },
  });
}

// =============================================================================
// STATISTICS
// =============================================================================

export async function getMobilityStatistics(year?: number): Promise<MobilityStatistics> {
  const currentYear = year || new Date().getFullYear();
  const yearStart = new Date(currentYear, 0, 1);
  const yearEnd = new Date(currentYear, 11, 31);

  // Get promotions this year
  const promotionsThisYear = await db.promotionRecord.count({
    where: {
      effectiveDate: { gte: yearStart, lte: yearEnd },
    },
  });

  // Get transfers this year
  const transfersThisYear = await db.mobilityRecord.count({
    where: {
      effectiveDate: { gte: yearStart, lte: yearEnd },
    },
  });

  // Get total active employees for internal mobility rate
  const totalEmployees = await db.employee.count({
    where: { status: "ACTIVE" },
  });

  const internalMobilityRate = totalEmployees > 0
    ? ((promotionsThisYear + transfersThisYear) / totalEmployees) * 100
    : 0;

  // Average salary increase for promotions
  const promotionsWithSalary = await db.promotionRecord.findMany({
    where: {
      effectiveDate: { gte: yearStart, lte: yearEnd },
      previousSalary: { not: null },
      newSalary: { not: null },
    },
    select: { previousSalary: true, newSalary: true },
  });

  let averageSalaryIncrease = 0;
  if (promotionsWithSalary.length > 0) {
    const increases = promotionsWithSalary
      .filter((p) => p.previousSalary && p.newSalary)
      .map((p) => ((p.newSalary! - p.previousSalary!) / p.previousSalary!) * 100);
    averageSalaryIncrease = increases.reduce((a, b) => a + b, 0) / increases.length;
  }

  // By type
  const byTypeRaw = await db.mobilityRecord.groupBy({
    by: ["type"],
    where: {
      effectiveDate: { gte: yearStart, lte: yearEnd },
    },
    _count: { id: true },
  });

  const byType = byTypeRaw.map((item) => ({
    type: item.type,
    count: item._count.id,
  }));

  // Add promotions count
  byType.push({ type: "PROMOTION", count: promotionsThisYear });

  // By month
  const promotionsByMonth = await db.promotionRecord.groupBy({
    by: ["effectiveDate"],
    where: {
      effectiveDate: { gte: yearStart, lte: yearEnd },
    },
  });

  const transfersByMonth = await db.mobilityRecord.groupBy({
    by: ["effectiveDate"],
    where: {
      effectiveDate: { gte: yearStart, lte: yearEnd },
    },
  });

  // Group by month
  const monthMap = new Map<string, { promotions: number; transfers: number }>();
  for (let i = 0; i < 12; i++) {
    const monthName = new Date(currentYear, i, 1).toLocaleString("default", { month: "short" });
    monthMap.set(monthName, { promotions: 0, transfers: 0 });
  }

  promotionsByMonth.forEach((p) => {
    const month = p.effectiveDate.toLocaleString("default", { month: "short" });
    const data = monthMap.get(month);
    if (data) data.promotions++;
  });

  transfersByMonth.forEach((t) => {
    const month = t.effectiveDate.toLocaleString("default", { month: "short" });
    const data = monthMap.get(month);
    if (data) data.transfers++;
  });

  const byMonth = Array.from(monthMap.entries()).map(([month, data]) => ({
    month,
    ...data,
  }));

  // Recent promotions
  const recentPromotions = await db.promotionRecord.findMany({
    take: 5,
    orderBy: { effectiveDate: "desc" },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
          department: { select: { id: true, name: true } },
        },
      },
      previousPosition: { select: { id: true, title: true, code: true } },
      newPosition: { select: { id: true, title: true, code: true } },
      previousGrade: { select: { id: true, name: true, level: true } },
      newGrade: { select: { id: true, name: true, level: true } },
    },
  });

  return {
    promotionsThisYear,
    transfersThisYear,
    internalMobilityRate,
    averageSalaryIncrease,
    byType,
    byMonth,
    recentPromotions: recentPromotions as PromotionWithRelations[],
  };
}

// =============================================================================
// REFERENCE DATA HELPERS
// =============================================================================

export async function getPositions() {
  return db.position.findMany({
    where: { isActive: true },
    orderBy: { title: "asc" },
    select: { id: true, title: true, code: true, gradeId: true },
  });
}

export async function getGrades() {
  return db.grade.findMany({
    where: { isActive: true },
    orderBy: { level: "asc" },
    select: { id: true, name: true, level: true, minSalary: true, maxSalary: true },
  });
}

export async function getSites() {
  return db.site.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });
}

export async function getServices() {
  return db.service.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true, departmentId: true },
  });
}

export async function getEmployeesForMobility() {
  return db.employee.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    select: {
      id: true,
      firstName: true,
      lastName: true,
      employeeCode: true,
      positionId: true,
      gradeId: true,
      siteId: true,
      departmentId: true,
      serviceId: true,
      position: { select: { id: true, title: true, code: true } },
      grade: { select: { id: true, name: true, level: true } },
      site: { select: { id: true, name: true } },
      department: { select: { id: true, name: true } },
      service: { select: { id: true, name: true } },
    },
  });
}

export async function getMobilityReferenceData() {
  const [employees, positions, grades, sites, departments, services] = await Promise.all([
    getEmployeesForMobility(),
    getPositions(),
    getGrades(),
    getSites(),
    db.department.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
    getServices(),
  ]);

  return { employees, positions, grades, sites, departments, services };
}
