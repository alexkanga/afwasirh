import { z } from "zod";
import { db } from "@/lib/db";
import type { SalaryRecord, Bonus, OvertimeRecord, Prisma } from "@prisma/client";

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const salaryRecordFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  month: z.number().min(1).max(12),
  year: z.number().min(2020).max(2100),
  baseSalary: z.number().min(0, "Base salary must be positive"),
  grossSalary: z.number().min(0, "Gross salary must be positive"),
  netSalary: z.number().min(0).optional().nullable(),
  currency: z.string().min(1, "Currency is required").default("EUR"),
  notes: z.string().optional().or(z.literal("")),
}).refine(
  (data) => data.grossSalary >= data.baseSalary,
  {
    message: "Gross salary must be at least equal to base salary",
    path: ["grossSalary"],
  }
);

export const bonusFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  type: z.string().min(1, "Bonus type is required"),
  amount: z.number().min(0, "Amount must be positive"),
  currency: z.string().min(1, "Currency is required").default("EUR"),
  date: z.date(),
  reason: z.string().optional().or(z.literal("")),
});

export const overtimeFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  date: z.date(),
  hours: z.number().min(0.5).max(24),
  rate: z.number().min(1).max(3).default(1.5),
  amount: z.number().min(0).optional().nullable(),
  currency: z.string().min(1, "Currency is required").default("EUR"),
  reason: z.string().min(1, "Reason is required"),
});

export type SalaryRecordFormData = z.infer<typeof salaryRecordFormSchema>;
export type BonusFormData = z.infer<typeof bonusFormSchema>;
export type OvertimeFormData = z.infer<typeof overtimeFormSchema>;

// =============================================================================
// TYPES
// =============================================================================

export interface SalaryRecordWithRelations extends SalaryRecord {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    email: string;
    department?: { id: string; name: string } | null;
    position?: { id: string; title: string } | null;
    grade?: { id: string; name: string; minSalary: number | null; maxSalary: number | null } | null;
  };
}

export interface BonusWithRelations extends Bonus {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    email: string;
    department?: { id: string; name: string } | null;
  };
}

export interface OvertimeWithRelations extends OvertimeRecord {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    email: string;
    department?: { id: string; name: string } | null;
  };
}

export interface SalaryRecordListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  month?: number;
  year?: number;
  departmentId?: string;
  employeeId?: string;
}

export interface SalaryRecordListResult {
  records: SalaryRecordWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface BonusListParams {
  page?: number;
  pageSize?: number;
  type?: string;
  employeeId?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface BonusListResult {
  bonuses: BonusWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface OvertimeListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  employeeId?: string;
  isApproved?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface OvertimeListResult {
  records: OvertimeWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PayrollStatistics {
  totalPayroll: number;
  averageSalary: number;
  employeeCount: number;
  currency: string;
  totalBonuses: number;
  totalOvertime: number;
  pendingOvertime: number;
  payrollByDepartment: {
    departmentId: string;
    departmentName: string;
    total: number;
    count: number;
    average: number;
  }[];
  payrollTrend: {
    month: string;
    total: number;
    count: number;
  }[];
}

export interface SalaryStructureData {
  gradeId: string;
  gradeName: string;
  gradeCode: string;
  minSalary: number | null;
  maxSalary: number | null;
  employeeCount: number;
  avgSalary: number;
  minActual: number;
  maxActual: number;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export const BONUS_TYPES = [
  { value: "PERFORMANCE", label: "Performance Bonus" },
  { value: "ANNUAL", label: "Annual Bonus" },
  { value: "SPECIAL", label: "Special Bonus" },
  { value: "RETENTION", label: "Retention Bonus" },
  { value: "REFERRAL", label: "Referral Bonus" },
  { value: "COMMISSION", label: "Sales Commission" },
  { value: "OTHER", label: "Other" },
];

export const currencyOptions = [
  { value: "EUR", label: "Euro (EUR)" },
  { value: "USD", label: "US Dollar (USD)" },
  { value: "GBP", label: "British Pound (GBP)" },
  { value: "XOF", label: "CFA Franc (XOF)" },
  { value: "XAF", label: "Central African CFA (XAF)" },
  { value: "MAD", label: "Moroccan Dirham (MAD)" },
  { value: "ZAR", label: "South African Rand (ZAR)" },
  { value: "NGN", label: "Nigerian Naira (NGN)" },
  { value: "KES", label: "Kenyan Shilling (KES)" },
  { value: "GHS", label: "Ghanaian Cedi (GHS)" },
];

export function formatCurrency(amount: number, currency: string = "EUR"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getMonthName(month: number): string {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  return months[month - 1] || "";
}

export function getBonusTypeLabel(type: string): string {
  const bonusType = BONUS_TYPES.find(bt => bt.value === type);
  return bonusType?.label || type;
}

// =============================================================================
// SALARY RECORDS
// =============================================================================

export async function getSalaryRecords(params: SalaryRecordListParams): Promise<SalaryRecordListResult> {
  const {
    page = 1,
    pageSize = 10,
    search,
    month,
    year,
    departmentId,
    employeeId,
  } = params;

  const where: Prisma.SalaryRecordWhereInput = {};

  // Search by employee name or code
  if (search) {
    where.OR = [
      {
        employee: {
          firstName: { contains: search, mode: "insensitive" },
        },
      },
      {
        employee: {
          lastName: { contains: search, mode: "insensitive" },
        },
      },
      {
        employee: {
          employeeCode: { contains: search, mode: "insensitive" },
        },
      },
    ];
  }

  // Month filter
  if (month) {
    where.month = month;
  }

  // Year filter
  if (year) {
    where.year = year;
  }

  // Department filter
  if (departmentId) {
    where.employee = { departmentId };
  }

  // Employee filter
  if (employeeId) {
    where.employeeId = employeeId;
  }

  const [total, records] = await Promise.all([
    db.salaryRecord.count({ where }),
    db.salaryRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            email: true,
            department: { select: { id: true, name: true } },
            position: { select: { id: true, title: true } },
            grade: { select: { id: true, name: true, minSalary: true, maxSalary: true } },
          },
        },
      },
      orderBy: [
        { year: "desc" },
        { month: "desc" },
        { employee: { lastName: "asc" } },
      ],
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

export async function getSalaryRecordById(id: string): Promise<SalaryRecordWithRelations | null> {
  return db.salaryRecord.findUnique({
    where: { id },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
          email: true,
          department: { select: { id: true, name: true } },
          position: { select: { id: true, title: true } },
          grade: { select: { id: true, name: true, minSalary: true, maxSalary: true } },
        },
      },
    },
  });
}

export async function createSalaryRecord(data: SalaryRecordFormData): Promise<SalaryRecord> {
  // Check if record already exists for this employee/month/year
  const existing = await db.salaryRecord.findUnique({
    where: {
      employeeId_month_year: {
        employeeId: data.employeeId,
        month: data.month,
        year: data.year,
      },
    },
  });

  if (existing) {
    throw new Error(`Salary record already exists for this employee for ${getMonthName(data.month)} ${data.year}`);
  }

  return db.salaryRecord.create({
    data: {
      employeeId: data.employeeId,
      month: data.month,
      year: data.year,
      baseSalary: data.baseSalary,
      grossSalary: data.grossSalary,
      netSalary: data.netSalary,
      currency: data.currency,
      notes: data.notes || null,
    },
  });
}

export async function updateSalaryRecord(id: string, data: Partial<SalaryRecordFormData>): Promise<SalaryRecord> {
  return db.salaryRecord.update({
    where: { id },
    data: {
      baseSalary: data.baseSalary,
      grossSalary: data.grossSalary,
      netSalary: data.netSalary,
      currency: data.currency,
      notes: data.notes || null,
    },
  });
}

export async function deleteSalaryRecord(id: string): Promise<SalaryRecord> {
  return db.salaryRecord.delete({
    where: { id },
  });
}

// =============================================================================
// BONUSES
// =============================================================================

export async function getBonuses(params: BonusListParams): Promise<BonusListResult> {
  const {
    page = 1,
    pageSize = 10,
    type,
    employeeId,
    dateFrom,
    dateTo,
  } = params;

  const where: Prisma.BonusWhereInput = {};

  // Type filter
  if (type) {
    where.type = type;
  }

  // Employee filter
  if (employeeId) {
    where.employeeId = employeeId;
  }

  // Date range filter
  if (dateFrom || dateTo) {
    where.date = {
      ...(dateFrom && { gte: dateFrom }),
      ...(dateTo && { lte: dateTo }),
    };
  }

  const [total, bonuses] = await Promise.all([
    db.bonus.count({ where }),
    db.bonus.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            email: true,
            department: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { date: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    bonuses,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getBonusById(id: string): Promise<BonusWithRelations | null> {
  return db.bonus.findUnique({
    where: { id },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
          email: true,
          department: { select: { id: true, name: true } },
        },
      },
    },
  });
}

export async function createBonus(data: BonusFormData): Promise<Bonus> {
  return db.bonus.create({
    data: {
      employeeId: data.employeeId,
      type: data.type,
      amount: data.amount,
      currency: data.currency,
      date: data.date,
      reason: data.reason || null,
    },
  });
}

export async function updateBonus(id: string, data: Partial<BonusFormData>): Promise<Bonus> {
  return db.bonus.update({
    where: { id },
    data: {
      type: data.type,
      amount: data.amount,
      currency: data.currency,
      date: data.date,
      reason: data.reason || null,
    },
  });
}

export async function deleteBonus(id: string): Promise<Bonus> {
  return db.bonus.delete({
    where: { id },
  });
}

// =============================================================================
// OVERTIME
// =============================================================================

export async function getOvertimeRecords(params: OvertimeListParams): Promise<OvertimeListResult> {
  const {
    page = 1,
    pageSize = 10,
    search,
    employeeId,
    isApproved,
    dateFrom,
    dateTo,
  } = params;

  const where: Prisma.OvertimeRecordWhereInput = {};

  // Search by employee name or code
  if (search) {
    where.OR = [
      {
        employee: {
          firstName: { contains: search, mode: "insensitive" },
        },
      },
      {
        employee: {
          lastName: { contains: search, mode: "insensitive" },
        },
      },
      {
        employee: {
          employeeCode: { contains: search, mode: "insensitive" },
        },
      },
    ];
  }

  // Employee filter
  if (employeeId) {
    where.employeeId = employeeId;
  }

  // Approval status filter
  if (isApproved !== undefined) {
    where.isApproved = isApproved;
  }

  // Date range filter
  if (dateFrom || dateTo) {
    where.date = {
      ...(dateFrom && { gte: dateFrom }),
      ...(dateTo && { lte: dateTo }),
    };
  }

  const [total, records] = await Promise.all([
    db.overtimeRecord.count({ where }),
    db.overtimeRecord.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            email: true,
            department: { select: { id: true, name: true } },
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

export async function getOvertimeRecordById(id: string): Promise<OvertimeWithRelations | null> {
  return db.overtimeRecord.findUnique({
    where: { id },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
          email: true,
          department: { select: { id: true, name: true } },
        },
      },
    },
  });
}

export async function createOvertimeRecord(data: OvertimeFormData): Promise<OvertimeRecord> {
  // Calculate amount if not provided (hours * rate * hourly rate)
  // We'll need to get the employee's hourly rate from their contract
  const contract = await db.contract.findFirst({
    where: { employeeId: data.employeeId, status: "ACTIVE" },
    select: { baseSalary: true, weeklyHours: true },
  });

  let amount = data.amount;
  if (!amount && contract) {
    // Approximate hourly rate: (monthly salary / 4.33 weeks) / weekly hours
    const hourlyRate = (contract.baseSalary / 4.33) / (contract.weeklyHours || 40);
    amount = data.hours * data.rate * hourlyRate;
  }

  return db.overtimeRecord.create({
    data: {
      employeeId: data.employeeId,
      date: data.date,
      hours: data.hours,
      rate: data.rate,
      amount: amount || 0,
      currency: data.currency,
      reason: data.reason,
      isApproved: false,
    },
  });
}

export async function updateOvertimeRecord(id: string, data: Partial<OvertimeFormData>): Promise<OvertimeRecord> {
  return db.overtimeRecord.update({
    where: { id },
    data: {
      date: data.date,
      hours: data.hours,
      rate: data.rate,
      amount: data.amount,
      currency: data.currency,
      reason: data.reason,
    },
  });
}

export async function approveOvertimeRecord(id: string, approvedBy: string): Promise<OvertimeRecord> {
  return db.overtimeRecord.update({
    where: { id },
    data: {
      isApproved: true,
      approvedBy,
    },
  });
}

export async function deleteOvertimeRecord(id: string): Promise<OvertimeRecord> {
  return db.overtimeRecord.delete({
    where: { id },
  });
}

// =============================================================================
// STATISTICS
// =============================================================================

export async function getPayrollStatistics(year?: number, month?: number): Promise<PayrollStatistics> {
  const currentYear = year || new Date().getFullYear();
  const currentMonth = month || new Date().getMonth() + 1;

  // Get current month salary records
  const currentRecords = await db.salaryRecord.findMany({
    where: {
      year: currentYear,
      month: currentMonth,
    },
    include: {
      employee: {
        select: {
          department: { select: { id: true, name: true } },
        },
      },
    },
  });

  // Calculate totals
  const totalPayroll = currentRecords.reduce((sum, r) => sum + r.grossSalary, 0);
  const averageSalary = currentRecords.length > 0 ? totalPayroll / currentRecords.length : 0;

  // Get bonuses for current month
  const monthStart = new Date(currentYear, currentMonth - 1, 1);
  const monthEnd = new Date(currentYear, currentMonth, 0);
  
  const bonuses = await db.bonus.aggregate({
    where: {
      date: { gte: monthStart, lte: monthEnd },
    },
    _sum: { amount: true },
  });

  // Get overtime for current month
  const overtimeRecords = await db.overtimeRecord.findMany({
    where: {
      date: { gte: monthStart, lte: monthEnd },
      isApproved: true,
    },
    select: { amount: true },
  });

  const totalOvertime = overtimeRecords.reduce((sum, r) => sum + (r.amount || 0), 0);

  // Pending overtime
  const pendingOvertime = await db.overtimeRecord.count({
    where: {
      date: { gte: monthStart, lte: monthEnd },
      isApproved: false,
    },
  });

  // Payroll by department
  const departmentTotals: Record<string, { total: number; count: number; name: string }> = {};
  currentRecords.forEach((r) => {
    const deptId = r.employee.department?.id || "no-dept";
    const deptName = r.employee.department?.name || "No Department";
    if (!departmentTotals[deptId]) {
      departmentTotals[deptId] = { total: 0, count: 0, name: deptName };
    }
    departmentTotals[deptId].total += r.grossSalary;
    departmentTotals[deptId].count += 1;
  });

  const payrollByDepartment = Object.entries(departmentTotals).map(([departmentId, data]) => ({
    departmentId,
    departmentName: data.name,
    total: data.total,
    count: data.count,
    average: data.count > 0 ? data.total / data.count : 0,
  }));

  // Payroll trend for last 12 months
  const payrollTrend: { month: string; total: number; count: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const date = new Date(currentYear, currentMonth - 1 - i, 1);
    const trendYear = date.getFullYear();
    const trendMonth = date.getMonth() + 1;

    const records = await db.salaryRecord.findMany({
      where: { year: trendYear, month: trendMonth },
      select: { grossSalary: true },
    });

    payrollTrend.push({
      month: date.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      total: records.reduce((sum, r) => sum + r.grossSalary, 0),
      count: records.length,
    });
  }

  return {
    totalPayroll,
    averageSalary,
    employeeCount: currentRecords.length,
    currency: "EUR",
    totalBonuses: bonuses._sum.amount || 0,
    totalOvertime,
    pendingOvertime,
    payrollByDepartment,
    payrollTrend,
  };
}

// =============================================================================
// SALARY STRUCTURE
// =============================================================================

export async function getSalaryStructure(): Promise<SalaryStructureData[]> {
  const grades = await db.grade.findMany({
    where: { isActive: true },
    include: {
      employees: {
        where: { status: "ACTIVE" },
        select: { id: true },
      },
    },
    orderBy: { level: "asc" },
  });

  const result: SalaryStructureData[] = [];

  for (const grade of grades) {
    // Get salary records for employees in this grade
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    const salaries = await db.salaryRecord.findMany({
      where: {
        year: currentYear,
        month: currentMonth,
        employee: { gradeId: grade.id },
      },
      select: { grossSalary: true },
    });

    if (salaries.length > 0) {
      const avgSalary = salaries.reduce((sum, s) => sum + s.grossSalary, 0) / salaries.length;
      const minActual = Math.min(...salaries.map(s => s.grossSalary));
      const maxActual = Math.max(...salaries.map(s => s.grossSalary));

      result.push({
        gradeId: grade.id,
        gradeName: grade.name,
        gradeCode: grade.code,
        minSalary: grade.minSalary,
        maxSalary: grade.maxSalary,
        employeeCount: salaries.length,
        avgSalary,
        minActual,
        maxActual,
      });
    }
  }

  return result;
}

export async function getEmployeeSalaryComparison(employeeId: string): Promise<{
  currentSalary: number;
  grade: { name: string; minSalary: number | null; maxSalary: number | null } | null;
  isWithinRange: boolean | null;
  position: string;
} | null> {
  const employee = await db.employee.findUnique({
    where: { id: employeeId },
    select: {
      grade: { select: { name: true, minSalary: true, maxSalary: true } },
      position: { select: { title: true } },
    },
  });

  if (!employee) return null;

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const salaryRecord = await db.salaryRecord.findUnique({
    where: {
      employeeId_month_year: {
        employeeId,
        month: currentMonth,
        year: currentYear,
      },
    },
  });

  const currentSalary = salaryRecord?.grossSalary || 0;
  const grade = employee.grade;

  let isWithinRange: boolean | null = null;
  if (grade && grade.minSalary !== null && grade.maxSalary !== null) {
    isWithinRange = currentSalary >= grade.minSalary && currentSalary <= grade.maxSalary;
  }

  return {
    currentSalary,
    grade,
    isWithinRange,
    position: employee.position?.title || "N/A",
  };
}

// =============================================================================
// REFERENCE DATA
// =============================================================================

export async function getEmployeesForPayroll() {
  return db.employee.findMany({
    where: {
      status: { in: ["ACTIVE", "PROBATION"] },
    },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    select: {
      id: true,
      firstName: true,
      lastName: true,
      employeeCode: true,
      email: true,
      department: { select: { id: true, name: true } },
      position: { select: { id: true, title: true } },
      grade: { select: { id: true, name: true } },
    },
  });
}

export async function getDepartmentsForFilter() {
  return db.department.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });
}

export async function getPayrollReferenceData() {
  const [employees, departments] = await Promise.all([
    getEmployeesForPayroll(),
    getDepartmentsForFilter(),
  ]);

  return { employees, departments, bonusTypes: BONUS_TYPES, currencies: currencyOptions };
}

// =============================================================================
// EXPORT HELPERS
// =============================================================================

export function salaryRecordsToCSV(records: SalaryRecordWithRelations[]): string {
  const headers = [
    "Employee Code",
    "First Name",
    "Last Name",
    "Department",
    "Position",
    "Month",
    "Year",
    "Base Salary",
    "Gross Salary",
    "Net Salary",
    "Currency",
    "Notes",
  ];

  const rows = records.map((r) => [
    r.employee.employeeCode,
    r.employee.firstName,
    r.employee.lastName,
    r.employee.department?.name || "",
    r.employee.position?.title || "",
    getMonthName(r.month),
    r.year.toString(),
    r.baseSalary.toString(),
    r.grossSalary.toString(),
    r.netSalary?.toString() || "",
    r.currency,
    r.notes || "",
  ]);

  return [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
}

export function bonusesToCSV(bonuses: BonusWithRelations[]): string {
  const headers = [
    "Employee Code",
    "First Name",
    "Last Name",
    "Department",
    "Type",
    "Amount",
    "Currency",
    "Date",
    "Reason",
  ];

  const rows = bonuses.map((b) => [
    b.employee.employeeCode,
    b.employee.firstName,
    b.employee.lastName,
    b.employee.department?.name || "",
    getBonusTypeLabel(b.type),
    b.amount.toString(),
    b.currency,
    b.date.toISOString().split("T")[0],
    b.reason || "",
  ]);

  return [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
}

export function overtimeToCSV(records: OvertimeWithRelations[]): string {
  const headers = [
    "Employee Code",
    "First Name",
    "Last Name",
    "Department",
    "Date",
    "Hours",
    "Rate",
    "Amount",
    "Currency",
    "Approved",
    "Reason",
  ];

  const rows = records.map((r) => [
    r.employee.employeeCode,
    r.employee.firstName,
    r.employee.lastName,
    r.employee.department?.name || "",
    r.date.toISOString().split("T")[0],
    r.hours.toString(),
    r.rate?.toString() || "",
    r.amount?.toString() || "",
    r.currency,
    r.isApproved ? "Yes" : "No",
    r.reason || "",
  ]);

  return [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
}
