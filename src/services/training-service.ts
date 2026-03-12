import { z } from "zod";
import { db } from "@/lib/db";
import type { Training, TrainingSession, TrainingAttendance, TrainingStatus, Prisma } from "@prisma/client";

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const trainingFormSchema = z.object({
  code: z.string().min(1, "Training code is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().or(z.literal("")),
  categoryId: z.string().optional().or(z.literal("")),
  duration: z.number().min(0).optional().nullable(),
  provider: z.string().optional().or(z.literal("")),
  cost: z.number().min(0).optional().nullable(),
  currency: z.string().default("EUR"),
  isMandatory: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const sessionFormSchema = z.object({
  trainingId: z.string().min(1, "Training is required"),
  startDate: z.date(),
  endDate: z.date(),
  location: z.string().optional().or(z.literal("")),
  instructor: z.string().optional().or(z.literal("")),
  maxAttendees: z.number().min(1).optional().nullable(),
  status: z.enum(["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
});

export const attendanceFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  sessionId: z.string().min(1, "Session is required"),
  status: z.string().default("REGISTERED"),
  completed: z.boolean().default(false),
  certificateUrl: z.string().url().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export type TrainingFormData = z.infer<typeof trainingFormSchema>;
export type SessionFormData = z.infer<typeof sessionFormSchema>;
export type AttendanceFormData = z.infer<typeof attendanceFormSchema>;

// =============================================================================
// TYPES
// =============================================================================

export interface TrainingWithRelations extends Training {
  category?: { id: string; name: string; code: string } | null;
  _count?: { sessions: number };
}

export interface SessionWithRelations extends TrainingSession {
  training: { 
    id: string; 
    title: string; 
    code: string; 
    duration?: number | null;
    cost?: number | null;
    currency?: string;
    provider?: string | null;
  };
  _count?: { attendances: number };
}

export interface AttendanceWithRelations extends TrainingAttendance {
  employee: { id: string; firstName: string; lastName: string; employeeCode: string };
  session: { 
    id: string; 
    startDate: Date; 
    endDate: Date;
    location?: string | null;
    instructor?: string | null;
    status: TrainingStatus;
    training: { 
      title: string; 
      code: string; 
      duration?: number | null;
    }; 
  };
}

export interface TrainingListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
  isMandatory?: boolean;
  isActive?: boolean;
}

export interface TrainingListResult {
  trainings: TrainingWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface SessionListParams {
  page?: number;
  pageSize?: number;
  trainingId?: string;
  status?: TrainingStatus;
  startDate?: Date;
  endDate?: Date;
}

export interface SessionListResult {
  sessions: SessionWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getTrainingStatusColor(status: TrainingStatus): string {
  switch (status) {
    case "SCHEDULED":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "IN_PROGRESS":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300";
    case "COMPLETED":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "CANCELLED":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getTrainingStatusLabel(status: TrainingStatus): string {
  switch (status) {
    case "SCHEDULED":
      return "Scheduled";
    case "IN_PROGRESS":
      return "In Progress";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}

export function getAttendanceStatusColor(status: string): string {
  switch (status) {
    case "REGISTERED":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "PRESENT":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "ABSENT":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    case "COMPLETED":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getAttendanceStatusLabel(status: string): string {
  switch (status) {
    case "REGISTERED":
      return "Registered";
    case "PRESENT":
      return "Present";
    case "ABSENT":
      return "Absent";
    case "COMPLETED":
      return "Completed";
    default:
      return status;
  }
}

// =============================================================================
// TRAINING OPERATIONS
// =============================================================================

export async function getTrainings(params: TrainingListParams): Promise<TrainingListResult> {
  const { page = 1, pageSize = 10, search, categoryId, isMandatory, isActive } = params;
  
  const where: Prisma.TrainingWhereInput = {};
  
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { code: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }
  
  if (categoryId) {
    where.categoryId = categoryId;
  }
  
  if (isMandatory !== undefined) {
    where.isMandatory = isMandatory;
  }
  
  if (isActive !== undefined) {
    where.isActive = isActive;
  }
  
  const [total, trainings] = await Promise.all([
    db.training.count({ where }),
    db.training.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, code: true } },
        _count: { select: { sessions: true } },
      },
      orderBy: [
        { title: "asc" },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    trainings,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getTrainingById(id: string): Promise<TrainingWithRelations | null> {
  return db.training.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, code: true } },
      _count: { select: { sessions: true } },
    },
  });
}

export async function getTrainingByCode(code: string): Promise<Training | null> {
  return db.training.findUnique({
    where: { code },
  });
}

export async function createTraining(data: TrainingFormData): Promise<Training> {
  const { categoryId, description, duration, provider, cost, ...rest } = data;
  
  return db.training.create({
    data: {
      ...rest,
      description: description || null,
      categoryId: categoryId || null,
      duration: duration || null,
      provider: provider || null,
      cost: cost || null,
    },
  });
}

export async function updateTraining(id: string, data: Partial<TrainingFormData>): Promise<Training> {
  const { categoryId, description, duration, provider, cost, ...rest } = data;
  
  return db.training.update({
    where: { id },
    data: {
      ...rest,
      description: description || null,
      categoryId: categoryId || null,
      duration: duration || null,
      provider: provider || null,
      cost: cost || null,
    },
  });
}

export async function deleteTraining(id: string): Promise<Training> {
  return db.training.delete({
    where: { id },
  });
}

// =============================================================================
// SESSION OPERATIONS
// =============================================================================

export async function getSessions(params: SessionListParams): Promise<SessionListResult> {
  const { page = 1, pageSize = 10, trainingId, status, startDate, endDate } = params;
  
  const where: Prisma.TrainingSessionWhereInput = {};
  
  if (trainingId) {
    where.trainingId = trainingId;
  }
  
  if (status) {
    where.status = status;
  }
  
  if (startDate && endDate) {
    where.startDate = { gte: startDate };
    where.endDate = { lte: endDate };
  } else if (startDate) {
    where.startDate = { gte: startDate };
  } else if (endDate) {
    where.endDate = { lte: endDate };
  }
  
  const [total, sessions] = await Promise.all([
    db.trainingSession.count({ where }),
    db.trainingSession.findMany({
      where,
      include: {
        training: { select: { id: true, title: true, code: true, duration: true } },
        _count: { select: { attendances: true } },
      },
      orderBy: [
        { startDate: "asc" },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    sessions,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getSessionById(id: string): Promise<SessionWithRelations | null> {
  return db.trainingSession.findUnique({
    where: { id },
    include: {
      training: { select: { id: true, title: true, code: true, duration: true, cost: true, currency: true, provider: true } },
      _count: { select: { attendances: true } },
    },
  });
}

export async function createSession(data: SessionFormData): Promise<TrainingSession> {
  const { location, instructor, maxAttendees, ...rest } = data;
  
  return db.trainingSession.create({
    data: {
      ...rest,
      location: location || null,
      instructor: instructor || null,
      maxAttendees: maxAttendees || null,
    },
  });
}

export async function updateSession(id: string, data: Partial<SessionFormData>): Promise<TrainingSession> {
  const { location, instructor, maxAttendees, ...rest } = data;
  
  return db.trainingSession.update({
    where: { id },
    data: {
      ...rest,
      location: location || null,
      instructor: instructor || null,
      maxAttendees: maxAttendees || null,
    },
  });
}

export async function deleteSession(id: string): Promise<TrainingSession> {
  return db.trainingSession.delete({
    where: { id },
  });
}

// =============================================================================
// ATTENDANCE OPERATIONS
// =============================================================================

export async function getAttendances(sessionId: string): Promise<AttendanceWithRelations[]> {
  return db.trainingAttendance.findMany({
    where: { sessionId },
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      session: {
        select: {
          id: true,
          startDate: true,
          endDate: true,
          training: { select: { title: true } },
        },
      },
    },
    orderBy: [
      { employee: { lastName: "asc" } },
      { employee: { firstName: "asc" } },
    ],
  });
}

export async function getAttendanceById(id: string): Promise<AttendanceWithRelations | null> {
  return db.trainingAttendance.findUnique({
    where: { id },
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      session: {
        select: {
          id: true,
          startDate: true,
          endDate: true,
          training: { select: { title: true } },
        },
      },
    },
  });
}

export async function createAttendance(data: AttendanceFormData): Promise<TrainingAttendance> {
  const { certificateUrl, notes, ...rest } = data;
  
  return db.trainingAttendance.create({
    data: {
      ...rest,
      certificateUrl: certificateUrl || null,
      notes: notes || null,
    },
  });
}

export async function updateAttendance(id: string, data: Partial<AttendanceFormData>): Promise<TrainingAttendance> {
  const { certificateUrl, notes, ...rest } = data;
  
  return db.trainingAttendance.update({
    where: { id },
    data: {
      ...rest,
      certificateUrl: certificateUrl || null,
      notes: notes || null,
    },
  });
}

export async function deleteAttendance(id: string): Promise<TrainingAttendance> {
  return db.trainingAttendance.delete({
    where: { id },
  });
}

export async function registerEmployeeForSession(employeeId: string, sessionId: string): Promise<TrainingAttendance> {
  // Check if already registered
  const existing = await db.trainingAttendance.findUnique({
    where: {
      employeeId_sessionId: { employeeId, sessionId },
    },
  });
  
  if (existing) {
    throw new Error("Employee is already registered for this session");
  }
  
  return db.trainingAttendance.create({
    data: {
      employeeId,
      sessionId,
      status: "REGISTERED",
      completed: false,
    },
  });
}

// =============================================================================
// STATISTICS & DASHBOARD
// =============================================================================

export interface TrainingStats {
  totalBudget: number;
  budgetConsumed: number;
  budgetRemaining: number;
  employeesTrained: number;
  totalTrainingHours: number;
  trainingRate: number;
  upcomingSessions: number;
  completedSessions: number;
  inProgressSessions: number;
  totalTrainings: number;
  mandatoryTrainings: number;
}

export interface TrainingByDepartment {
  departmentId: string;
  departmentName: string;
  totalEmployees: number;
  trainedEmployees: number;
  trainingRate: number;
}

export interface TrainingByCategory {
  categoryId: string;
  categoryName: string;
  trainingCount: number;
  sessionCount: number;
}

export async function getTrainingStats(year: number = new Date().getFullYear()): Promise<TrainingStats> {
  // Get budget for the year
  const budget = await db.trainingBudget.findUnique({
    where: { year },
  });
  
  const totalBudget = budget?.amount || 0;
  const budgetConsumed = budget?.spent || 0;
  
  // Get total active employees
  const totalEmployees = await db.employee.count({
    where: { status: "ACTIVE" },
  });
  
  // Get employees who completed at least one training this year
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);
  
  const trainedEmployeeIds = await db.trainingAttendance.findMany({
    where: {
      completed: true,
      session: {
        startDate: { gte: startOfYear, lte: endOfYear },
      },
    },
    select: { employeeId: true },
    distinct: ["employeeId"],
  });
  
  const employeesTrained = trainedEmployeeIds.length;
  const trainingRate = totalEmployees > 0 ? (employeesTrained / totalEmployees) * 100 : 0;
  
  // Calculate total training hours
  const completedAttendances = await db.trainingAttendance.findMany({
    where: {
      completed: true,
      session: {
        startDate: { gte: startOfYear, lte: endOfYear },
      },
    },
    include: {
      session: {
        include: { training: true },
      },
    },
  });
  
  const totalTrainingHours = completedAttendances.reduce((total, attendance) => {
    const duration = attendance.session.training.duration || 0;
    return total + duration;
  }, 0);
  
  // Count sessions by status
  const [upcoming, completed, inProgress] = await Promise.all([
    db.trainingSession.count({
      where: {
        status: "SCHEDULED",
        startDate: { gte: new Date() },
      },
    }),
    db.trainingSession.count({
      where: {
        status: "COMPLETED",
        endDate: { gte: startOfYear, lte: endOfYear },
      },
    }),
    db.trainingSession.count({
      where: { status: "IN_PROGRESS" },
    }),
  ]);
  
  // Count trainings
  const [totalTrainings, mandatoryTrainings] = await Promise.all([
    db.training.count({ where: { isActive: true } }),
    db.training.count({ where: { isActive: true, isMandatory: true } }),
  ]);
  
  return {
    totalBudget,
    budgetConsumed,
    budgetRemaining: totalBudget - budgetConsumed,
    employeesTrained,
    totalTrainingHours,
    trainingRate,
    upcomingSessions: upcoming,
    completedSessions: completed,
    inProgressSessions: inProgress,
    totalTrainings,
    mandatoryTrainings,
  };
}

export async function getTrainingByDepartment(): Promise<TrainingByDepartment[]> {
  // Get all departments with employee count
  const departments = await db.department.findMany({
    where: { isActive: true },
    include: {
      _count: { select: { employees: { where: { status: "ACTIVE" } } } },
    },
  });
  
  // Get trained employees by department
  const year = new Date().getFullYear();
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);
  
  const result: TrainingByDepartment[] = [];
  
  for (const dept of departments) {
    const totalEmployees = dept._count.employees;
    
    if (totalEmployees === 0) continue;
    
    // Get employees in this department who completed training
    const trainedCount = await db.trainingAttendance.count({
      where: {
        completed: true,
        session: {
          startDate: { gte: startOfYear, lte: endOfYear },
        },
        employee: {
          departmentId: dept.id,
          status: "ACTIVE",
        },
      },
    });
    
    // Get distinct employees trained
    const trainedEmployeeIds = await db.trainingAttendance.findMany({
      where: {
        completed: true,
        session: {
          startDate: { gte: startOfYear, lte: endOfYear },
        },
        employee: {
          departmentId: dept.id,
          status: "ACTIVE",
        },
      },
      select: { employeeId: true },
      distinct: ["employeeId"],
    });
    
    const trainedEmployees = trainedEmployeeIds.length;
    
    result.push({
      departmentId: dept.id,
      departmentName: dept.name,
      totalEmployees,
      trainedEmployees,
      trainingRate: totalEmployees > 0 ? (trainedEmployees / totalEmployees) * 100 : 0,
    });
  }
  
  return result.sort((a, b) => b.trainingRate - a.trainingRate);
}

export async function getTrainingByCategory(): Promise<TrainingByCategory[]> {
  const categories = await db.trainingCategory.findMany({
    where: { isActive: true },
    include: {
      trainings: {
        where: { isActive: true },
        include: {
          _count: { select: { sessions: true } },
        },
      },
    },
  });
  
  return categories.map((cat) => ({
    categoryId: cat.id,
    categoryName: cat.name,
    trainingCount: cat.trainings.length,
    sessionCount: cat.trainings.reduce((total, t) => total + (t._count?.sessions || 0), 0),
  }));
}

export async function getUpcomingSessions(limit: number = 5): Promise<SessionWithRelations[]> {
  return db.trainingSession.findMany({
    where: {
      status: "SCHEDULED",
      startDate: { gte: new Date() },
    },
    include: {
      training: { select: { id: true, title: true, code: true, duration: true } },
      _count: { select: { attendances: true } },
    },
    orderBy: { startDate: "asc" },
    take: limit,
  });
}

// =============================================================================
// REFERENCE DATA
// =============================================================================

export async function getTrainingCategories() {
  return db.trainingCategory.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });
}

export async function getActiveTrainings() {
  return db.training.findMany({
    where: { isActive: true },
    orderBy: { title: "asc" },
    select: { id: true, title: true, code: true, duration: true, cost: true, currency: true },
  });
}

// =============================================================================
// EMPLOYEE TRAINING HISTORY
// =============================================================================

export interface EmployeeTrainingHistory {
  attendance: AttendanceWithRelations[];
  upcoming: AttendanceWithRelations[];
  available: SessionWithRelations[];
}

export async function getEmployeeTrainingHistory(employeeId: string): Promise<EmployeeTrainingHistory> {
  const now = new Date();
  
  // Past trainings (completed or attended)
  const attendance = await db.trainingAttendance.findMany({
    where: {
      employeeId,
      OR: [
        { completed: true },
        { session: { endDate: { lt: now } } },
      ],
    },
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      session: {
        select: {
          id: true,
          startDate: true,
          endDate: true,
          status: true,
          training: { select: { title: true, code: true, duration: true } },
        },
      },
    },
    orderBy: { session: { startDate: "desc" } },
  });
  
  // Upcoming registered sessions
  const upcoming = await db.trainingAttendance.findMany({
    where: {
      employeeId,
      completed: false,
      session: {
        startDate: { gte: now },
        status: "SCHEDULED",
      },
    },
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      session: {
        select: {
          id: true,
          startDate: true,
          endDate: true,
          location: true,
          instructor: true,
          status: true,
          maxAttendees: true,
          training: { select: { title: true, code: true, duration: true } },
          _count: { select: { attendances: true } },
        },
      },
    },
    orderBy: { session: { startDate: "asc" } },
  });
  
  // Available sessions to register
  const registeredSessionIds = await db.trainingAttendance.findMany({
    where: { employeeId },
    select: { sessionId: true },
  });
  
  const available = await db.trainingSession.findMany({
    where: {
      status: "SCHEDULED",
      startDate: { gte: now },
      id: { notIn: registeredSessionIds.map((a) => a.sessionId) },
    },
    include: {
      training: { select: { id: true, title: true, code: true, duration: true } },
      _count: { select: { attendances: true } },
    },
    orderBy: { startDate: "asc" },
    take: 10,
  });
  
  return { attendance, upcoming, available };
}
