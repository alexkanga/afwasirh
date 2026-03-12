import { z } from "zod";
import { db } from "@/lib/db";
import type {
  PerformanceCycle,
  PerformanceReview,
  Goal,
  PerformanceRating,
  GoalStatus,
  Prisma,
} from "@prisma/client";

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const cycleFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  year: z.number().int().min(2020).max(2100),
  startDate: z.date(),
  endDate: z.date(),
  status: z.enum(["OPEN", "CLOSED"]).default("OPEN"),
}).refine((data) => data.endDate >= data.startDate, {
  message: "End date must be after start date",
  path: ["endDate"],
});

export const reviewFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  cycleId: z.string().min(1, "Cycle is required"),
  reviewerId: z.string().optional().or(z.literal("")),
  reviewDate: z.date().optional(),
  selfAssessment: z.string().optional().or(z.literal("")),
  managerAssessment: z.string().optional().or(z.literal("")),
  rating: z.enum(["EXCELLENT", "GOOD", "SATISFACTORY", "NEEDS_IMPROVEMENT", "UNSATISFACTORY"]).optional(),
  strengths: z.string().optional().or(z.literal("")),
  improvements: z.string().optional().or(z.literal("")),
  status: z.enum(["PENDING", "SELF_ASSESSMENT", "MANAGER_REVIEW", "COMPLETED", "CANCELLED"]).default("PENDING"),
});

export const goalFormSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  reviewId: z.string().optional().or(z.literal("")),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().or(z.literal("")),
  targetDate: z.date().optional().nullable(),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "EXCEEDED"]).default("NOT_STARTED"),
  progress: z.number().int().min(0).max(100).default(0),
  comments: z.string().optional().or(z.literal("")),
});

export type CycleFormData = z.infer<typeof cycleFormSchema>;
export type ReviewFormData = z.infer<typeof reviewFormSchema>;
export type GoalFormData = z.infer<typeof goalFormSchema>;

// =============================================================================
// TYPES
// =============================================================================

export interface CycleWithRelations extends PerformanceCycle {
  _count?: { reviews: number };
}

export interface ReviewWithRelations extends PerformanceReview {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    department?: { id: string; name: string } | null;
    position?: { id: string; title: string } | null;
  };
  cycle: { id: string; name: string; year: number };
  reviewer?: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;
  goals?: Goal[];
}

export interface GoalWithRelations extends Goal {
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  };
  review?: {
    id: string;
    cycle: { id: string; name: string; year: number };
  } | null;
}

export interface CycleListParams {
  page?: number;
  pageSize?: number;
  year?: number;
  status?: string;
}

export interface ReviewListParams {
  page?: number;
  pageSize?: number;
  employeeId?: string;
  cycleId?: string;
  status?: string;
  rating?: PerformanceRating;
  departmentId?: string;
  reviewerId?: string;
  managerId?: string; // For team reviews
}

export interface GoalListParams {
  page?: number;
  pageSize?: number;
  employeeId?: string;
  reviewId?: string;
  status?: GoalStatus;
}

export interface CycleListResult {
  cycles: CycleWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ReviewListResult {
  reviews: ReviewWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GoalListResult {
  goals: GoalWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PerformanceStatistics {
  reviewsCompleted: number;
  pendingReviews: number;
  averageRating: number;
  goalsCompletionRate: number;
  ratingDistribution: { rating: string; count: number }[];
  goalsByStatus: { status: string; count: number }[];
  reviewsByDepartment: { department: string; completed: number; pending: number }[];
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getRatingLabel(rating: PerformanceRating | null): string {
  if (!rating) return "Not Rated";
  switch (rating) {
    case "EXCELLENT":
      return "Excellent";
    case "GOOD":
      return "Good";
    case "SATISFACTORY":
      return "Satisfactory";
    case "NEEDS_IMPROVEMENT":
      return "Needs Improvement";
    case "UNSATISFACTORY":
      return "Unsatisfactory";
    default:
      return rating;
  }
}

export function getRatingColor(rating: PerformanceRating | null): string {
  if (!rating) return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  switch (rating) {
    case "EXCELLENT":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "GOOD":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300";
    case "SATISFACTORY":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300";
    case "NEEDS_IMPROVEMENT":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
    case "UNSATISFACTORY":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getRatingValue(rating: PerformanceRating | null): number {
  if (!rating) return 0;
  switch (rating) {
    case "EXCELLENT":
      return 5;
    case "GOOD":
      return 4;
    case "SATISFACTORY":
      return 3;
    case "NEEDS_IMPROVEMENT":
      return 2;
    case "UNSATISFACTORY":
      return 1;
    default:
      return 0;
  }
}

export function getGoalStatusLabel(status: GoalStatus): string {
  switch (status) {
    case "NOT_STARTED":
      return "Not Started";
    case "IN_PROGRESS":
      return "In Progress";
    case "COMPLETED":
      return "Completed";
    case "EXCEEDED":
      return "Exceeded";
    default:
      return status;
  }
}

export function getGoalStatusColor(status: GoalStatus): string {
  switch (status) {
    case "NOT_STARTED":
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "COMPLETED":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "EXCEEDED":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getReviewStatusLabel(status: string): string {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "SELF_ASSESSMENT":
      return "Self Assessment";
    case "MANAGER_REVIEW":
      return "Manager Review";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}

export function getReviewStatusColor(status: string): string {
  switch (status) {
    case "PENDING":
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    case "SELF_ASSESSMENT":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "MANAGER_REVIEW":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300";
    case "COMPLETED":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "CANCELLED":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

// =============================================================================
// DATABASE OPERATIONS - CYCLES
// =============================================================================

export async function getCycles(params: CycleListParams): Promise<CycleListResult> {
  const { page = 1, pageSize = 10, year, status } = params;

  const where: Prisma.PerformanceCycleWhereInput = {};

  if (year) {
    where.year = year;
  }

  if (status) {
    where.status = status;
  }

  const [total, cycles] = await Promise.all([
    db.performanceCycle.count({ where }),
    db.performanceCycle.findMany({
      where,
      include: {
        _count: { select: { reviews: true } },
      },
      orderBy: [{ year: "desc" }, { startDate: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    cycles: cycles as CycleWithRelations[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getCycleById(id: string): Promise<CycleWithRelations | null> {
  const cycle = await db.performanceCycle.findUnique({
    where: { id },
    include: {
      _count: { select: { reviews: true } },
    },
  });

  return cycle as CycleWithRelations | null;
}

export async function createCycle(data: CycleFormData): Promise<PerformanceCycle> {
  return db.performanceCycle.create({
    data: {
      name: data.name,
      year: data.year,
      startDate: data.startDate,
      endDate: data.endDate,
      status: data.status,
    },
  });
}

export async function updateCycle(id: string, data: Partial<CycleFormData>): Promise<PerformanceCycle> {
  return db.performanceCycle.update({
    where: { id },
    data: {
      name: data.name,
      year: data.year,
      startDate: data.startDate,
      endDate: data.endDate,
      status: data.status,
    },
  });
}

export async function deleteCycle(id: string): Promise<PerformanceCycle> {
  return db.performanceCycle.delete({
    where: { id },
  });
}

export async function getActiveCycles() {
  return db.performanceCycle.findMany({
    where: { status: "OPEN" },
    orderBy: { startDate: "desc" },
  });
}

// =============================================================================
// DATABASE OPERATIONS - REVIEWS
// =============================================================================

export async function getReviews(params: ReviewListParams): Promise<ReviewListResult> {
  const { page = 1, pageSize = 10, employeeId, cycleId, status, rating, departmentId, reviewerId, managerId } = params;

  const where: Prisma.PerformanceReviewWhereInput = {};

  if (employeeId) {
    where.employeeId = employeeId;
  }

  if (cycleId) {
    where.cycleId = cycleId;
  }

  if (status) {
    where.status = status;
  }

  if (rating) {
    where.rating = rating;
  }

  if (departmentId) {
    where.employee = { departmentId };
  }

  if (reviewerId) {
    where.reviewerId = reviewerId;
  }

  // For team reviews (manager's subordinates)
  if (managerId) {
    where.employee = { managerId };
  }

  const [total, reviews] = await Promise.all([
    db.performanceReview.count({ where }),
    db.performanceReview.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeCode: true,
            department: { select: { id: true, name: true } },
            position: { select: { id: true, title: true } },
          },
        },
        cycle: { select: { id: true, name: true, year: true } },
        reviewer: { select: { id: true, firstName: true, lastName: true } },
        goals: true,
      },
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    reviews: reviews as ReviewWithRelations[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getReviewById(id: string): Promise<ReviewWithRelations | null> {
  const review = await db.performanceReview.findUnique({
    where: { id },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
          department: { select: { id: true, name: true } },
          position: { select: { id: true, title: true } },
        },
      },
      cycle: { select: { id: true, name: true, year: true } },
      reviewer: { select: { id: true, firstName: true, lastName: true } },
      goals: true,
    },
  });

  return review as ReviewWithRelations | null;
}

export async function createReview(data: ReviewFormData): Promise<PerformanceReview> {
  return db.performanceReview.create({
    data: {
      employeeId: data.employeeId,
      cycleId: data.cycleId,
      reviewerId: data.reviewerId || null,
      reviewDate: data.reviewDate,
      selfAssessment: data.selfAssessment || null,
      managerAssessment: data.managerAssessment || null,
      rating: data.rating || null,
      strengths: data.strengths || null,
      improvements: data.improvements || null,
      status: data.status,
    },
  });
}

export async function updateReview(id: string, data: Partial<ReviewFormData>): Promise<PerformanceReview> {
  return db.performanceReview.update({
    where: { id },
    data: {
      reviewerId: data.reviewerId,
      reviewDate: data.reviewDate,
      selfAssessment: data.selfAssessment,
      managerAssessment: data.managerAssessment,
      rating: data.rating,
      strengths: data.strengths,
      improvements: data.improvements,
      status: data.status,
    },
  });
}

export async function deleteReview(id: string): Promise<PerformanceReview> {
  return db.performanceReview.delete({
    where: { id },
  });
}

// =============================================================================
// DATABASE OPERATIONS - GOALS
// =============================================================================

export async function getGoals(params: GoalListParams): Promise<GoalListResult> {
  const { page = 1, pageSize = 10, employeeId, reviewId, status } = params;

  const where: Prisma.GoalWhereInput = {};

  if (employeeId) {
    where.employeeId = employeeId;
  }

  if (reviewId) {
    where.reviewId = reviewId;
  }

  if (status) {
    where.status = status;
  }

  const [total, goals] = await Promise.all([
    db.goal.count({ where }),
    db.goal.findMany({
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
        review: {
          select: {
            id: true,
            cycle: { select: { id: true, name: true, year: true } },
          },
        },
      },
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    goals: goals as GoalWithRelations[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getGoalById(id: string): Promise<GoalWithRelations | null> {
  const goal = await db.goal.findUnique({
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
      review: {
        select: {
          id: true,
          cycle: { select: { id: true, name: true, year: true } },
        },
      },
    },
  });

  return goal as GoalWithRelations | null;
}

export async function createGoal(data: GoalFormData): Promise<Goal> {
  return db.goal.create({
    data: {
      employeeId: data.employeeId,
      reviewId: data.reviewId || null,
      title: data.title,
      description: data.description || null,
      targetDate: data.targetDate || null,
      status: data.status,
      progress: data.progress,
      comments: data.comments || null,
    },
  });
}

export async function updateGoal(id: string, data: Partial<GoalFormData>): Promise<Goal> {
  return db.goal.update({
    where: { id },
    data: {
      reviewId: data.reviewId,
      title: data.title,
      description: data.description,
      targetDate: data.targetDate,
      status: data.status,
      progress: data.progress,
      comments: data.comments,
    },
  });
}

export async function deleteGoal(id: string): Promise<Goal> {
  return db.goal.delete({
    where: { id },
  });
}

// =============================================================================
// STATISTICS
// =============================================================================

export async function getPerformanceStatistics(cycleId?: string): Promise<PerformanceStatistics> {
  const where: Prisma.PerformanceReviewWhereInput = cycleId ? { cycleId } : {};

  // Reviews completed
  const reviewsCompleted = await db.performanceReview.count({
    where: { ...where, status: "COMPLETED" },
  });

  // Pending reviews
  const pendingReviews = await db.performanceReview.count({
    where: { ...where, status: { in: ["PENDING", "SELF_ASSESSMENT", "MANAGER_REVIEW"] } },
  });

  // Average rating
  const reviewsWithRating = await db.performanceReview.findMany({
    where: { ...where, rating: { not: null } },
    select: { rating: true },
  });

  let averageRating = 0;
  if (reviewsWithRating.length > 0) {
    const ratingSum = reviewsWithRating.reduce((sum, r) => sum + getRatingValue(r.rating), 0);
    averageRating = ratingSum / reviewsWithRating.length;
  }

  // Goals completion rate
  const totalGoals = await db.goal.count();
  const completedGoals = await db.goal.count({
    where: { status: { in: ["COMPLETED", "EXCEEDED"] } },
  });
  const goalsCompletionRate = totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0;

  // Rating distribution
  const ratingDistributionRaw = await db.performanceReview.groupBy({
    by: ["rating"],
    where: { ...where, rating: { not: null } },
    _count: { id: true },
  });

  const ratingDistribution = ratingDistributionRaw.map((item) => ({
    rating: item.rating || "Not Rated",
    count: item._count.id,
  }));

  // Goals by status
  const goalsByStatusRaw = await db.goal.groupBy({
    by: ["status"],
    _count: { id: true },
  });

  const goalsByStatus = goalsByStatusRaw.map((item) => ({
    status: item.status,
    count: item._count.id,
  }));

  // Reviews by department
  const reviews = await db.performanceReview.findMany({
    where,
    include: {
      employee: {
        select: {
          department: { select: { name: true } },
        },
      },
    },
  });

  const departmentMap = new Map<string, { completed: number; pending: number }>();
  reviews.forEach((r) => {
    const dept = r.employee.department?.name || "Unknown";
    if (!departmentMap.has(dept)) {
      departmentMap.set(dept, { completed: 0, pending: 0 });
    }
    const data = departmentMap.get(dept)!;
    if (r.status === "COMPLETED") {
      data.completed++;
    } else {
      data.pending++;
    }
  });

  const reviewsByDepartment = Array.from(departmentMap.entries()).map(([department, data]) => ({
    department,
    ...data,
  }));

  return {
    reviewsCompleted,
    pendingReviews,
    averageRating,
    goalsCompletionRate,
    ratingDistribution,
    goalsByStatus,
    reviewsByDepartment,
  };
}

// =============================================================================
// REFERENCE DATA HELPERS
// =============================================================================

export async function getEmployeesForPerformance() {
  return db.employee.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    select: {
      id: true,
      firstName: true,
      lastName: true,
      employeeCode: true,
      department: { select: { id: true, name: true } },
      position: { select: { id: true, title: true } },
      managerId: true,
    },
  });
}

export async function getReviewers() {
  return db.employee.findMany({
    where: {
      status: "ACTIVE",
      isLeadershipRole: true,
    },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    select: {
      id: true,
      firstName: true,
      lastName: true,
      employeeCode: true,
    },
  });
}

export async function getPerformanceReferenceData() {
  const [cycles, employees, reviewers, departments] = await Promise.all([
    getActiveCycles(),
    getEmployeesForPerformance(),
    getReviewers(),
    db.department.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
  ]);

  return { cycles, employees, reviewers, departments };
}
