import { z } from "zod";
import { db } from "@/lib/db";
import type { LeaveRequest, LeaveBalance, LeaveType, AbsenceRecord, LeaveRequestStatus, Prisma } from "@prisma/client";

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const leaveRequestSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  leaveTypeId: z.string().min(1, "Leave type is required"),
  startDate: z.date(),
  endDate: z.date(),
  reason: z.string().optional().or(z.literal("")),
}).refine((data) => data.endDate >= data.startDate, {
  message: "End date must be after or equal to start date",
  path: ["endDate"],
});

export const leaveBalanceSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  leaveTypeId: z.string().min(1, "Leave type is required"),
  year: z.number().int().min(2020).max(2100),
  entitled: z.number().min(0),
  used: z.number().min(0),
  carriedOver: z.number().min(0).default(0),
});

export const absenceRecordSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  leaveTypeId: z.string().optional().or(z.literal("")),
  date: z.date(),
  days: z.number().min(0.5).max(1).default(1),
  reason: z.string().optional().or(z.literal("")),
  isJustified: z.boolean().default(true),
  notes: z.string().optional().or(z.literal("")),
});

export type LeaveRequestFormData = z.infer<typeof leaveRequestSchema>;
export type LeaveBalanceFormData = z.infer<typeof leaveBalanceSchema>;
export type AbsenceRecordFormData = z.infer<typeof absenceRecordSchema>;

// =============================================================================
// TYPES
// =============================================================================

export interface LeaveRequestWithRelations extends LeaveRequest {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    department?: { id: string; name: string } | null;
  };
  leaveType: { id: string; name: string; code: string; isPaid: boolean };
  approver?: { id: string; firstName: string; lastName: string } | null;
}

export interface LeaveBalanceWithRelations extends LeaveBalance {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    department?: { id: string; name: string } | null;
  };
  leaveType: { id: string; name: string; code: string; maxDaysPerYear: number | null };
}

export interface AbsenceRecordWithRelations extends AbsenceRecord {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    department?: { id: string; name: string } | null;
  };
  leaveType?: { id: string; name: string; code: string } | null;
}

export interface LeaveRequestListParams {
  page?: number;
  pageSize?: number;
  employeeId?: string;
  status?: LeaveRequestStatus;
  leaveTypeId?: string;
  departmentId?: string;
  startDate?: Date;
  endDate?: Date;
  pendingApprovalFor?: string; // Manager's employee ID
}

export interface LeaveRequestListResult {
  requests: LeaveRequestWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface LeaveBalanceListParams {
  employeeId?: string;
  year?: number;
  departmentId?: string;
  leaveTypeId?: string;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getLeaveStatusColor(status: LeaveRequestStatus): string {
  switch (status) {
    case "PENDING":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300";
    case "APPROVED":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "REJECTED":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    case "CANCELLED":
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getLeaveStatusLabel(status: LeaveRequestStatus): string {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "APPROVED":
      return "Approved";
    case "REJECTED":
      return "Rejected";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}

/**
 * Calculate the number of working days between two dates (excluding weekends)
 * @param startDate Start date
 * @param endDate End date
 * @returns Number of working days
 */
export function calculateWorkingDays(startDate: Date, endDate: Date): number {
  if (startDate > endDate) return 0;
  
  let workingDays = 0;
  const current = new Date(startDate);
  
  while (current <= endDate) {
    const dayOfWeek = current.getDay();
    // 0 = Sunday, 6 = Saturday
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      workingDays++;
    }
    current.setDate(current.getDate() + 1);
  }
  
  return workingDays;
}

/**
 * Calculate leave days (total calendar days)
 */
export function calculateLeaveDays(startDate: Date, endDate: Date): number {
  if (startDate > endDate) return 0;
  
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  
  return diffDays;
}

/**
 * Check if employee has sufficient leave balance
 */
export async function checkLeaveBalance(
  employeeId: string,
  leaveTypeId: string,
  days: number,
  year: number
): Promise<{ hasBalance: boolean; remaining: number; entitled: number; used: number }> {
  const balance = await db.leaveBalance.findUnique({
    where: {
      employeeId_leaveTypeId_year: {
        employeeId,
        leaveTypeId,
        year,
      },
    },
  });

  if (!balance) {
    return { hasBalance: false, remaining: 0, entitled: 0, used: 0 };
  }

  const remaining = balance.entitled - balance.used + balance.carriedOver;
  return {
    hasBalance: remaining >= days,
    remaining,
    entitled: balance.entitled,
    used: balance.used,
  };
}

/**
 * Update leave balance after approval
 */
export async function updateLeaveBalanceOnApproval(
  employeeId: string,
  leaveTypeId: string,
  days: number,
  year: number
): Promise<LeaveBalance> {
  const existingBalance = await db.leaveBalance.findUnique({
    where: {
      employeeId_leaveTypeId_year: {
        employeeId,
        leaveTypeId,
        year,
      },
    },
  });

  if (existingBalance) {
    const newUsed = existingBalance.used + days;
    const newRemaining = existingBalance.entitled - newUsed + existingBalance.carriedOver;
    
    return db.leaveBalance.update({
      where: { id: existingBalance.id },
      data: {
        used: newUsed,
        remaining: Math.max(0, newRemaining),
      },
    });
  }

  // Create new balance if not exists
  return db.leaveBalance.create({
    data: {
      employeeId,
      leaveTypeId,
      year,
      entitled: 0,
      used: days,
      remaining: -days, // Negative balance
      carriedOver: 0,
    },
  });
}

/**
 * Restore leave balance on cancellation
 */
export async function restoreLeaveBalanceOnCancellation(
  employeeId: string,
  leaveTypeId: string,
  days: number,
  year: number
): Promise<LeaveBalance | null> {
  const existingBalance = await db.leaveBalance.findUnique({
    where: {
      employeeId_leaveTypeId_year: {
        employeeId,
        leaveTypeId,
        year,
      },
    },
  });

  if (!existingBalance) return null;

  const newUsed = Math.max(0, existingBalance.used - days);
  const newRemaining = existingBalance.entitled - newUsed + existingBalance.carriedOver;

  return db.leaveBalance.update({
    where: { id: existingBalance.id },
    data: {
      used: newUsed,
      remaining: newRemaining,
    },
  });
}

// =============================================================================
// DATABASE OPERATIONS - LEAVE REQUESTS
// =============================================================================

export async function getLeaveRequests(params: LeaveRequestListParams): Promise<LeaveRequestListResult> {
  const { page = 1, pageSize = 10, employeeId, status, leaveTypeId, departmentId, startDate, endDate, pendingApprovalFor } = params;
  
  const where: Prisma.LeaveRequestWhereInput = {};
  
  // Employee filter
  if (employeeId) {
    where.employeeId = employeeId;
  }
  
  // Status filter
  if (status) {
    where.status = status;
  }
  
  // Leave type filter
  if (leaveTypeId) {
    where.leaveTypeId = leaveTypeId;
  }
  
  // Department filter
  if (departmentId) {
    where.employee = {
      departmentId,
    };
  }
  
  // Date range filter
  if (startDate || endDate) {
    where.OR = [];
    if (startDate && endDate) {
      where.OR.push(
        { startDate: { gte: startDate, lte: endDate } },
        { endDate: { gte: startDate, lte: endDate } },
        { startDate: { lte: startDate }, endDate: { gte: endDate } }
      );
    } else if (startDate) {
      where.OR.push(
        { startDate: { gte: startDate } },
        { endDate: { gte: startDate } }
      );
    } else if (endDate) {
      where.OR.push(
        { startDate: { lte: endDate } },
        { endDate: { lte: endDate } }
      );
    }
  }
  
  // Pending approval filter (for managers)
  if (pendingApprovalFor) {
    where.status = "PENDING";
    where.employee = {
      managerId: pendingApprovalFor,
    };
  }
  
  const [total, requests] = await Promise.all([
    db.leaveRequest.count({ where }),
    db.leaveRequest.findMany({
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
        leaveType: { select: { id: true, name: true, code: true, isPaid: true } },
      },
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    requests: requests as LeaveRequestWithRelations[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getLeaveRequestById(id: string): Promise<LeaveRequestWithRelations | null> {
  const request = await db.leaveRequest.findUnique({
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
      leaveType: { select: { id: true, name: true, code: true, isPaid: true } },
    },
  });
  
  return request as LeaveRequestWithRelations | null;
}

export async function createLeaveRequest(
  data: LeaveRequestFormData & { days?: number }
): Promise<LeaveRequest> {
  const days = data.days || calculateWorkingDays(data.startDate, data.endDate);
  const year = data.startDate.getFullYear();
  
  // Check balance
  const balanceCheck = await checkLeaveBalance(data.employeeId, data.leaveTypeId, days, year);
  
  if (!balanceCheck.hasBalance) {
    throw new Error(`Insufficient leave balance. Remaining: ${balanceCheck.remaining} days, Requested: ${days} days`);
  }
  
  return db.leaveRequest.create({
    data: {
      employeeId: data.employeeId,
      leaveTypeId: data.leaveTypeId,
      startDate: data.startDate,
      endDate: data.endDate,
      days,
      reason: data.reason || null,
      status: "PENDING",
    },
  });
}

export async function approveLeaveRequest(
  id: string,
  approverId: string
): Promise<LeaveRequest> {
  const request = await db.leaveRequest.findUnique({
    where: { id },
  });
  
  if (!request) {
    throw new Error("Leave request not found");
  }
  
  if (request.status !== "PENDING") {
    throw new Error("Only pending requests can be approved");
  }
  
  // Update request status
  const updatedRequest = await db.leaveRequest.update({
    where: { id },
    data: {
      status: "APPROVED",
      approvedBy: approverId,
      approvedAt: new Date(),
    },
  });
  
  // Update leave balance
  const year = request.startDate.getFullYear();
  await updateLeaveBalanceOnApproval(
    request.employeeId,
    request.leaveTypeId,
    request.days,
    year
  );
  
  return updatedRequest;
}

export async function rejectLeaveRequest(
  id: string,
  rejectionReason: string
): Promise<LeaveRequest> {
  const request = await db.leaveRequest.findUnique({
    where: { id },
  });
  
  if (!request) {
    throw new Error("Leave request not found");
  }
  
  if (request.status !== "PENDING") {
    throw new Error("Only pending requests can be rejected");
  }
  
  return db.leaveRequest.update({
    where: { id },
    data: {
      status: "REJECTED",
      rejectionReason,
    },
  });
}

export async function cancelLeaveRequest(id: string): Promise<LeaveRequest> {
  const request = await db.leaveRequest.findUnique({
    where: { id },
  });
  
  if (!request) {
    throw new Error("Leave request not found");
  }
  
  if (request.status === "CANCELLED") {
    throw new Error("Request is already cancelled");
  }
  
  // If was approved, restore balance
  if (request.status === "APPROVED") {
    const year = request.startDate.getFullYear();
    await restoreLeaveBalanceOnCancellation(
      request.employeeId,
      request.leaveTypeId,
      request.days,
      year
    );
  }
  
  return db.leaveRequest.update({
    where: { id },
    data: {
      status: "CANCELLED",
    },
  });
}

// =============================================================================
// DATABASE OPERATIONS - LEAVE BALANCES
// =============================================================================

export async function getLeaveBalances(params: LeaveBalanceListParams): Promise<LeaveBalanceWithRelations[]> {
  const { employeeId, year, departmentId, leaveTypeId } = params;
  
  const where: Prisma.LeaveBalanceWhereInput = {};
  
  if (employeeId) {
    where.employeeId = employeeId;
  }
  
  if (year) {
    where.year = year;
  }
  
  if (leaveTypeId) {
    where.leaveTypeId = leaveTypeId;
  }
  
  if (departmentId) {
    where.employee = {
      departmentId,
    };
  }
  
  const balances = await db.leaveBalance.findMany({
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
      leaveType: { select: { id: true, name: true, code: true, maxDaysPerYear: true } },
    },
    orderBy: [{ employee: { lastName: "asc" } }, { leaveType: { name: "asc" } }],
  });
  
  return balances as LeaveBalanceWithRelations[];
}

export async function getLeaveBalanceById(id: string): Promise<LeaveBalanceWithRelations | null> {
  const balance = await db.leaveBalance.findUnique({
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
      leaveType: { select: { id: true, name: true, code: true, maxDaysPerYear: true } },
    },
  });
  
  return balance as LeaveBalanceWithRelations | null;
}

export async function updateLeaveBalance(
  id: string,
  data: Partial<LeaveBalanceFormData>
): Promise<LeaveBalance> {
  const currentBalance = await db.leaveBalance.findUnique({
    where: { id },
  });
  
  if (!currentBalance) {
    throw new Error("Leave balance not found");
  }
  
  const entitled = data.entitled ?? currentBalance.entitled;
  const used = data.used ?? currentBalance.used;
  const carriedOver = data.carriedOver ?? currentBalance.carriedOver;
  const remaining = entitled - used + carriedOver;
  
  return db.leaveBalance.update({
    where: { id },
    data: {
      entitled,
      used,
      carriedOver,
      remaining,
    },
  });
}

export async function createLeaveBalance(data: LeaveBalanceFormData): Promise<LeaveBalance> {
  const remaining = data.entitled - data.used + data.carriedOver;
  
  return db.leaveBalance.create({
    data: {
      employeeId: data.employeeId,
      leaveTypeId: data.leaveTypeId,
      year: data.year,
      entitled: data.entitled,
      used: data.used,
      carriedOver: data.carriedOver,
      remaining,
    },
  });
}

// =============================================================================
// DATABASE OPERATIONS - ABSENCE RECORDS
// =============================================================================

export async function getAbsenceRecords(params: {
  employeeId?: string;
  departmentId?: string;
  startDate?: Date;
  endDate?: Date;
}): Promise<AbsenceRecordWithRelations[]> {
  const { employeeId, departmentId, startDate, endDate } = params;
  
  const where: Prisma.AbsenceRecordWhereInput = {};
  
  if (employeeId) {
    where.employeeId = employeeId;
  }
  
  if (departmentId) {
    where.employee = {
      departmentId,
    };
  }
  
  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = startDate;
    if (endDate) where.date.lte = endDate;
  }
  
  const records = await db.absenceRecord.findMany({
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
      leaveType: { select: { id: true, name: true, code: true } },
    },
    orderBy: [{ date: "desc" }],
  });
  
  return records as AbsenceRecordWithRelations[];
}

export async function createAbsenceRecord(data: AbsenceRecordFormData): Promise<AbsenceRecord> {
  return db.absenceRecord.create({
    data: {
      employeeId: data.employeeId,
      leaveTypeId: data.leaveTypeId || null,
      date: data.date,
      days: data.days,
      reason: data.reason || null,
      isJustified: data.isJustified,
      notes: data.notes || null,
    },
  });
}

export async function deleteAbsenceRecord(id: string): Promise<AbsenceRecord> {
  return db.absenceRecord.delete({
    where: { id },
  });
}

// =============================================================================
// REFERENCE DATA HELPERS
// =============================================================================

export async function getLeaveTypes() {
  return db.leaveType.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true, isPaid: true, maxDaysPerYear: true, carryOver: true },
  });
}

export async function getLeaveTypeById(id: string) {
  return db.leaveType.findUnique({
    where: { id },
  });
}

export async function getEmployeesForLeave() {
  return db.employee.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    select: {
      id: true,
      firstName: true,
      lastName: true,
      employeeCode: true,
      department: { select: { id: true, name: true } },
    },
  });
}

export async function getDepartments() {
  return db.department.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });
}

/**
 * Get or create leave balance for an employee for a specific year
 */
export async function getOrCreateLeaveBalance(
  employeeId: string,
  leaveTypeId: string,
  year: number
): Promise<LeaveBalance> {
  const existing = await db.leaveBalance.findUnique({
    where: {
      employeeId_leaveTypeId_year: {
        employeeId,
        leaveTypeId,
        year,
      },
    },
  });
  
  if (existing) return existing;
  
  // Get leave type to determine default entitlement
  const leaveType = await db.leaveType.findUnique({
    where: { id: leaveTypeId },
  });
  
  const entitled = leaveType?.maxDaysPerYear || 0;
  
  return db.leaveBalance.create({
    data: {
      employeeId,
      leaveTypeId,
      year,
      entitled,
      used: 0,
      remaining: entitled,
      carriedOver: 0,
    },
  });
}

/**
 * Initialize leave balances for all employees for a new year
 */
export async function initializeYearBalances(
  year: number,
  carryOver: boolean = true
): Promise<{ created: number; skipped: number }> {
  const [employees, leaveTypes] = await Promise.all([
    db.employee.findMany({ where: { status: "ACTIVE" } }),
    db.leaveType.findMany({ where: { isActive: true, carryOver } }),
  ]);
  
  let created = 0;
  let skipped = 0;
  
  for (const employee of employees) {
    for (const leaveType of leaveTypes) {
      const existing = await db.leaveBalance.findUnique({
        where: {
          employeeId_leaveTypeId_year: {
            employeeId: employee.id,
            leaveTypeId: leaveType.id,
            year,
          },
        },
      });
      
      if (existing) {
        skipped++;
        continue;
      }
      
      // Get previous year's balance for carry over
      let carriedOverDays = 0;
      if (carryOver) {
        const prevBalance = await db.leaveBalance.findUnique({
          where: {
            employeeId_leaveTypeId_year: {
              employeeId: employee.id,
              leaveTypeId: leaveType.id,
              year: year - 1,
            },
          },
        });
        
        if (prevBalance && prevBalance.remaining > 0) {
          carriedOverDays = prevBalance.remaining;
        }
      }
      
      const entitled = leaveType.maxDaysPerYear || 0;
      
      await db.leaveBalance.create({
        data: {
          employeeId: employee.id,
          leaveTypeId: leaveType.id,
          year,
          entitled,
          used: 0,
          remaining: entitled + carriedOverDays,
          carriedOver: carriedOverDays,
        },
      });
      
      created++;
    }
  }
  
  return { created, skipped };
}

/**
 * Get leave summary for an employee
 */
export async function getEmployeeLeaveSummary(employeeId: string, year: number) {
  const [balances, pendingRequests, recentRequests] = await Promise.all([
    db.leaveBalance.findMany({
      where: { employeeId, year },
      include: {
        leaveType: { select: { id: true, name: true, code: true, isPaid: true } },
      },
    }),
    db.leaveRequest.count({
      where: { employeeId, status: "PENDING" },
    }),
    db.leaveRequest.findMany({
      where: { employeeId },
      include: {
        leaveType: { select: { id: true, name: true, code: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);
  
  return {
    balances,
    pendingRequests,
    recentRequests,
  };
}
