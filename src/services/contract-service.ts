import { z } from "zod";
import { db } from "@/lib/db";
import type { Contract, ContractStatus, Prisma } from "@prisma/client";

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const contractFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  contractTypeId: z.string().min(1, "Contract type is required"),
  startDate: z.date(),
  endDate: z.date().nullable().optional(),
  status: z.enum(["ACTIVE", "EXPIRED", "TERMINATED", "RENEWED", "PENDING"]),
  workHours: z.number().min(0).max(168).default(40),
  weeklyHours: z.number().min(0).max(168).default(40),
  fte: z.number().min(0).max(2).default(1.0),
  baseSalary: z.number().min(0, "Base salary must be positive"),
  currency: z.string().min(1, "Currency is required").default("EUR"),
  probationEndDate: z.date().nullable().optional(),
  isRenewable: z.boolean().default(true),
  notes: z.string().optional().or(z.literal("")),
}).refine(
  (data) => {
    // End date must be after start date if provided
    if (data.endDate && data.startDate) {
      return data.endDate > data.startDate;
    }
    return true;
  },
  {
    message: "End date must be after start date",
    path: ["endDate"],
  }
).refine(
  (data) => {
    // Probation end date must be between start date and end date
    if (data.probationEndDate && data.startDate) {
      const validStart = data.probationEndDate >= data.startDate;
      const validEnd = !data.endDate || data.probationEndDate <= data.endDate;
      return validStart && validEnd;
    }
    return true;
  },
  {
    message: "Probation end date must be between start date and end date",
    path: ["probationEndDate"],
  }
);

export type ContractFormData = z.infer<typeof contractFormSchema>;

// =============================================================================
// TYPES
// =============================================================================

export interface ContractWithRelations extends Contract {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    email: string;
    department?: { id: string; name: string } | null;
    position?: { id: string; title: string } | null;
  };
  contractType: {
    id: string;
    code: string;
    name: string;
  };
}

export interface ContractListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: ContractStatus;
  contractTypeId?: string;
  employeeId?: string;
  expiringWithinDays?: number;
  endDateFrom?: Date;
  endDateTo?: Date;
}

export interface ContractListResult {
  contracts: ContractWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getContractStatusColor(status: ContractStatus): string {
  switch (status) {
    case "ACTIVE":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "EXPIRED":
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    case "TERMINATED":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    case "RENEWED":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "PENDING":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getContractStatusLabel(status: ContractStatus): string {
  switch (status) {
    case "ACTIVE":
      return "Active";
    case "EXPIRED":
      return "Expired";
    case "TERMINATED":
      return "Terminated";
    case "RENEWED":
      return "Renewed";
    case "PENDING":
      return "Pending";
    default:
      return status;
  }
}

export function calculateFTE(weeklyHours: number): number {
  // Standard full-time is 40 hours per week
  const standardHours = 40;
  return Math.round((weeklyHours / standardHours) * 100) / 100;
}

export function isContractExpiring(endDate: Date | null, days: number = 30): boolean {
  if (!endDate) return false;
  const today = new Date();
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + days);
  return endDate >= today && endDate <= futureDate;
}

export function getDaysUntilExpiry(endDate: Date | null): number | null {
  if (!endDate) return null;
  const today = new Date();
  const diffTime = endDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// =============================================================================
// DATABASE OPERATIONS
// =============================================================================

export async function getContracts(params: ContractListParams): Promise<ContractListResult> {
  const {
    page = 1,
    pageSize = 10,
    search,
    status,
    contractTypeId,
    employeeId,
    expiringWithinDays,
    endDateFrom,
    endDateTo,
  } = params;

  const where: Prisma.ContractWhereInput = {};

  // Search by employee name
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

  // Status filter
  if (status) {
    where.status = status;
  }

  // Contract type filter
  if (contractTypeId) {
    where.contractTypeId = contractTypeId;
  }

  // Employee filter
  if (employeeId) {
    where.employeeId = employeeId;
  }

  // Expiring within X days filter
  if (expiringWithinDays) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + expiringWithinDays);
    futureDate.setHours(23, 59, 59, 999);

    where.endDate = {
      gte: today,
      lte: futureDate,
    };
    where.status = "ACTIVE";
  }

  // End date range filter
  if (endDateFrom || endDateTo) {
    where.endDate = {
      ...(endDateFrom && { gte: endDateFrom }),
      ...(endDateTo && { lte: endDateTo }),
    };
  }

  const [total, contracts] = await Promise.all([
    db.contract.count({ where }),
    db.contract.findMany({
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
          },
        },
        contractType: { select: { id: true, code: true, name: true } },
      },
      orderBy: [
        { status: "asc" },
        { endDate: "asc" },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    contracts,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getContractById(id: string): Promise<ContractWithRelations | null> {
  return db.contract.findUnique({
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
        },
      },
      contractType: { select: { id: true, code: true, name: true } },
    },
  });
}

export async function getContractsByEmployee(employeeId: string): Promise<ContractWithRelations[]> {
  return db.contract.findMany({
    where: { employeeId },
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
        },
      },
      contractType: { select: { id: true, code: true, name: true } },
    },
    orderBy: { startDate: "desc" },
  });
}

export async function getActiveContractByEmployee(employeeId: string): Promise<ContractWithRelations | null> {
  return db.contract.findFirst({
    where: {
      employeeId,
      status: "ACTIVE",
    },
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
        },
      },
      contractType: { select: { id: true, code: true, name: true } },
    },
  });
}

export async function createContract(data: ContractFormData): Promise<Contract> {
  // Check if employee already has an active contract
  const existingActive = await getActiveContractByEmployee(data.employeeId);
  if (existingActive && data.status === "ACTIVE") {
    throw new Error("Employee already has an active contract. Please terminate or expire the existing contract first.");
  }

  return db.contract.create({
    data: {
      employeeId: data.employeeId,
      contractTypeId: data.contractTypeId,
      startDate: data.startDate,
      endDate: data.endDate || null,
      status: data.status,
      workHours: data.workHours,
      weeklyHours: data.weeklyHours,
      fte: data.fte,
      baseSalary: data.baseSalary,
      currency: data.currency,
      probationEndDate: data.probationEndDate || null,
      isRenewable: data.isRenewable,
      notes: data.notes || null,
    },
  });
}

export async function updateContract(id: string, data: Partial<ContractFormData>): Promise<Contract> {
  // If updating to ACTIVE status, check if employee already has another active contract
  if (data.status === "ACTIVE" && data.employeeId) {
    const existingActive = await db.contract.findFirst({
      where: {
        employeeId: data.employeeId,
        status: "ACTIVE",
        id: { not: id },
      },
    });
    if (existingActive) {
      throw new Error("Employee already has another active contract. Please terminate or expire it first.");
    }
  }

  return db.contract.update({
    where: { id },
    data: {
      employeeId: data.employeeId,
      contractTypeId: data.contractTypeId,
      startDate: data.startDate,
      endDate: data.endDate || null,
      status: data.status,
      workHours: data.workHours,
      weeklyHours: data.weeklyHours,
      fte: data.fte,
      baseSalary: data.baseSalary,
      currency: data.currency,
      probationEndDate: data.probationEndDate || null,
      isRenewable: data.isRenewable,
      notes: data.notes || null,
    },
  });
}

export async function deleteContract(id: string): Promise<Contract> {
  return db.contract.delete({
    where: { id },
  });
}

// =============================================================================
// REFERENCE DATA HELPERS
// =============================================================================

export async function getContractTypes() {
  return db.contractType.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, code: true, name: true, description: true },
  });
}

export async function getEmployeesForContract() {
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
    },
  });
}

export async function getAllContractReferenceData() {
  const [contractTypes, employees] = await Promise.all([
    getContractTypes(),
    getEmployeesForContract(),
  ]);

  return { contractTypes, employees };
}

// =============================================================================
// CONTRACT EXPIRY ALERTS
// =============================================================================

export async function getExpiringContracts(days: number = 30): Promise<ContractWithRelations[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + days);
  futureDate.setHours(23, 59, 59, 999);

  return db.contract.findMany({
    where: {
      status: "ACTIVE",
      endDate: {
        gte: today,
        lte: futureDate,
      },
    },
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
        },
      },
      contractType: { select: { id: true, code: true, name: true } },
    },
    orderBy: { endDate: "asc" },
  });
}

export async function createExpiryAlerts(): Promise<number> {
  const expiringContracts = await getExpiringContracts(30);
  let alertsCreated = 0;

  for (const contract of expiringContracts) {
    // Check if alert already exists for this contract
    const existingAlert = await db.alert.findFirst({
      where: {
        entityType: "contract",
        entityId: contract.id,
        isResolved: false,
      },
    });

    if (!existingAlert) {
      const daysUntil = getDaysUntilExpiry(contract.endDate);
      const severity = daysUntil && daysUntil <= 7 ? "HIGH" : daysUntil && daysUntil <= 14 ? "MEDIUM" : "LOW";

      await db.alert.create({
        data: {
          type: "CONTRACT_EXPIRY",
          title: `Contract Expiring Soon`,
          message: `Contract for ${contract.employee.firstName} ${contract.employee.lastName} expires in ${daysUntil} days (${contract.endDate ? contract.endDate.toISOString().split("T")[0] : "N/A"})`,
          severity,
          entityType: "contract",
          entityId: contract.id,
        },
      });
      alertsCreated++;
    }
  }

  return alertsCreated;
}

// =============================================================================
// CURRENCY OPTIONS
// =============================================================================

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
