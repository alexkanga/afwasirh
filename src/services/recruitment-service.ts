import { z } from "zod";
import { db } from "@/lib/db";
import type { 
  JobOpening, 
  Candidate, 
  Application, 
  RecruitmentStatus, 
  ApplicationStatus,
  Prisma 
} from "@prisma/client";

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const jobOpeningFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().or(z.literal("")),
  requirements: z.string().optional().or(z.literal("")),
  location: z.string().optional().or(z.literal("")),
  salaryRange: z.string().optional().or(z.literal("")),
  openDate: z.date(),
  closeDate: z.date().optional().nullable(),
  status: z.enum(["OPEN", "IN_PROGRESS", "CLOSED", "CANCELLED"]),
  positionId: z.string().optional().or(z.literal("")),
});

export type JobOpeningFormData = z.infer<typeof jobOpeningFormSchema>;

export const candidateFormSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional().or(z.literal("")),
  resumeUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  linkedInUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  source: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export type CandidateFormData = z.infer<typeof candidateFormSchema>;

export const applicationFormSchema = z.object({
  candidateId: z.string().min(1, "Candidate is required"),
  jobOpeningId: z.string().min(1, "Job opening is required"),
  sourceId: z.string().optional().or(z.literal("")),
  status: z.enum(["APPLIED", "SCREENING", "INTERVIEW", "OFFERED", "HIRED", "REJECTED", "WITHDRAWN"]),
  notes: z.string().optional().or(z.literal("")),
});

export type ApplicationFormData = z.infer<typeof applicationFormSchema>;

// =============================================================================
// TYPES
// =============================================================================

export interface JobOpeningWithRelations extends JobOpening {
  position?: { id: string; title: string; code: string } | null;
  _count?: { applications: number };
}

export interface CandidateWithRelations extends Candidate {
  _count?: { applications: number };
}

export interface ApplicationWithRelations extends Application {
  candidate: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    resumeUrl: string | null;
    linkedInUrl: string | null;
  };
  jobOpening: {
    id: string;
    title: string;
    location: string | null;
    salaryRange: string | null;
  };
  source?: { id: string; name: string; code: string } | null;
}

export interface JobOpeningListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: RecruitmentStatus;
}

export interface JobOpeningListResult {
  jobOpenings: JobOpeningWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CandidateListParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface CandidateListResult {
  candidates: CandidateWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApplicationListParams {
  page?: number;
  pageSize?: number;
  jobOpeningId?: string;
  status?: ApplicationStatus;
  search?: string;
}

export interface ApplicationListResult {
  applications: ApplicationWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface RecruitmentStatistics {
  openPositions: number;
  candidatesInPipeline: number;
  avgTimeToHire: number;
  hiredThisMonth: number;
  totalApplications: number;
  hiredTotal: number;
  rejectedTotal: number;
}

export interface PipelineStageData {
  stage: string;
  count: number;
  label: string;
  color: string;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getRecruitmentStatusColor(status: RecruitmentStatus): string {
  switch (status) {
    case "OPEN":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "CLOSED":
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    case "CANCELLED":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getRecruitmentStatusLabel(status: RecruitmentStatus): string {
  switch (status) {
    case "OPEN":
      return "Open";
    case "IN_PROGRESS":
      return "In Progress";
    case "CLOSED":
      return "Closed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}

export function getApplicationStatusColor(status: ApplicationStatus): string {
  switch (status) {
    case "APPLIED":
      return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300";
    case "SCREENING":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300";
    case "INTERVIEW":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "OFFERED":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
    case "HIRED":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "REJECTED":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    case "WITHDRAWN":
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getApplicationStatusLabel(status: ApplicationStatus): string {
  switch (status) {
    case "APPLIED":
      return "Applied";
    case "SCREENING":
      return "Screening";
    case "INTERVIEW":
      return "Interview";
    case "OFFERED":
      return "Offered";
    case "HIRED":
      return "Hired";
    case "REJECTED":
      return "Rejected";
    case "WITHDRAWN":
      return "Withdrawn";
    default:
      return status;
  }
}

// =============================================================================
// STATISTICS FUNCTIONS
// =============================================================================

export async function getRecruitmentStatistics(): Promise<RecruitmentStatistics> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  // Open positions count
  const openPositions = await db.jobOpening.count({
    where: {
      status: { in: ["OPEN", "IN_PROGRESS"] },
    },
  });
  
  // Candidates in pipeline (not hired, rejected, or withdrawn)
  const candidatesInPipeline = await db.application.count({
    where: {
      status: { in: ["APPLIED", "SCREENING", "INTERVIEW", "OFFERED"] },
    },
  });
  
  // Hired this month
  const hiredThisMonth = await db.application.count({
    where: {
      status: "HIRED",
      updatedAt: {
        gte: startOfMonth,
      },
    },
  });
  
  // Calculate average time to hire (days between appliedAt and updatedAt for HIRED applications)
  const hiredApplications = await db.application.findMany({
    where: {
      status: "HIRED",
    },
    select: {
      appliedAt: true,
      updatedAt: true,
    },
  });
  
  let avgTimeToHire = 0;
  if (hiredApplications.length > 0) {
    const totalDays = hiredApplications.reduce((sum, app) => {
      const days = Math.floor(
        (app.updatedAt.getTime() - app.appliedAt.getTime()) / (1000 * 60 * 60 * 24)
      );
      return sum + days;
    }, 0);
    avgTimeToHire = Math.round(totalDays / hiredApplications.length);
  }
  
  // Total counts
  const totalApplications = await db.application.count();
  const hiredTotal = await db.application.count({ where: { status: "HIRED" } });
  const rejectedTotal = await db.application.count({ where: { status: "REJECTED" } });
  
  return {
    openPositions,
    candidatesInPipeline,
    avgTimeToHire,
    hiredThisMonth,
    totalApplications,
    hiredTotal,
    rejectedTotal,
  };
}

export async function getPipelineStageData(): Promise<PipelineStageData[]> {
  const stages: ApplicationStatus[] = ["APPLIED", "SCREENING", "INTERVIEW", "OFFERED", "HIRED", "REJECTED"];
  
  const stageCounts = await Promise.all(
    stages.map(async (stage) => {
      const count = await db.application.count({
        where: { status: stage },
      });
      return {
        stage,
        count,
        label: getApplicationStatusLabel(stage),
        color: getApplicationStatusColor(stage),
      };
    })
  );
  
  return stageCounts;
}

// =============================================================================
// JOB OPENING OPERATIONS
// =============================================================================

export async function getJobOpenings(params: JobOpeningListParams): Promise<JobOpeningListResult> {
  const { page = 1, pageSize = 10, search, status } = params;
  
  const where: Prisma.JobOpeningWhereInput = {};
  
  // Search filter
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { location: { contains: search, mode: "insensitive" } },
    ];
  }
  
  // Status filter
  if (status) {
    where.status = status;
  }
  
  const [total, jobOpenings] = await Promise.all([
    db.jobOpening.count({ where }),
    db.jobOpening.findMany({
      where,
      include: {
        position: { select: { id: true, title: true, code: true } },
        _count: { select: { applications: true } },
      },
      orderBy: [
        { openDate: "desc" },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    jobOpenings,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getJobOpeningById(id: string): Promise<JobOpeningWithRelations | null> {
  return db.jobOpening.findUnique({
    where: { id },
    include: {
      position: { select: { id: true, title: true, code: true } },
      _count: { select: { applications: true } },
    },
  });
}

export async function createJobOpening(data: JobOpeningFormData): Promise<JobOpening> {
  const { positionId, closeDate, description, requirements, location, salaryRange, ...rest } = data;
  
  return db.jobOpening.create({
    data: {
      ...rest,
      description: description || null,
      requirements: requirements || null,
      location: location || null,
      salaryRange: salaryRange || null,
      closeDate: closeDate || null,
      positionId: positionId || null,
    },
  });
}

export async function updateJobOpening(id: string, data: Partial<JobOpeningFormData>): Promise<JobOpening> {
  const { positionId, closeDate, description, requirements, location, salaryRange, ...rest } = data;
  
  return db.jobOpening.update({
    where: { id },
    data: {
      ...rest,
      description: description || null,
      requirements: requirements || null,
      location: location || null,
      salaryRange: salaryRange || null,
      closeDate: closeDate || null,
      positionId: positionId || null,
    },
  });
}

export async function deleteJobOpening(id: string): Promise<JobOpening> {
  return db.jobOpening.delete({
    where: { id },
  });
}

// =============================================================================
// CANDIDATE OPERATIONS
// =============================================================================

export async function getCandidates(params: CandidateListParams): Promise<CandidateListResult> {
  const { page = 1, pageSize = 10, search } = params;
  
  const where: Prisma.CandidateWhereInput = {};
  
  // Search filter
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }
  
  const [total, candidates] = await Promise.all([
    db.candidate.count({ where }),
    db.candidate.findMany({
      where,
      include: {
        _count: { select: { applications: true } },
      },
      orderBy: [
        { createdAt: "desc" },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    candidates,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getCandidateById(id: string): Promise<CandidateWithRelations | null> {
  return db.candidate.findUnique({
    where: { id },
    include: {
      _count: { select: { applications: true } },
    },
  });
}

export async function getCandidateByEmail(email: string): Promise<Candidate | null> {
  return db.candidate.findUnique({
    where: { email },
  });
}

export async function createCandidate(data: CandidateFormData): Promise<Candidate> {
  const { phone, resumeUrl, linkedInUrl, source, notes, ...rest } = data;
  
  return db.candidate.create({
    data: {
      ...rest,
      phone: phone || null,
      resumeUrl: resumeUrl || null,
      linkedInUrl: linkedInUrl || null,
      source: source || null,
      notes: notes || null,
    },
  });
}

export async function updateCandidate(id: string, data: Partial<CandidateFormData>): Promise<Candidate> {
  const { phone, resumeUrl, linkedInUrl, source, notes, ...rest } = data;
  
  return db.candidate.update({
    where: { id },
    data: {
      ...rest,
      phone: phone || null,
      resumeUrl: resumeUrl || null,
      linkedInUrl: linkedInUrl || null,
      source: source || null,
      notes: notes || null,
    },
  });
}

export async function deleteCandidate(id: string): Promise<Candidate> {
  return db.candidate.delete({
    where: { id },
  });
}

// =============================================================================
// APPLICATION OPERATIONS
// =============================================================================

export async function getApplications(params: ApplicationListParams): Promise<ApplicationListResult> {
  const { page = 1, pageSize = 10, jobOpeningId, status, search } = params;
  
  const where: Prisma.ApplicationWhereInput = {};
  
  // Job opening filter
  if (jobOpeningId) {
    where.jobOpeningId = jobOpeningId;
  }
  
  // Status filter
  if (status) {
    where.status = status;
  }
  
  // Search filter (candidate name or email)
  if (search) {
    where.OR = [
      { candidate: { firstName: { contains: search, mode: "insensitive" } } },
      { candidate: { lastName: { contains: search, mode: "insensitive" } } },
      { candidate: { email: { contains: search, mode: "insensitive" } } },
    ];
  }
  
  const [total, applications] = await Promise.all([
    db.application.count({ where }),
    db.application.findMany({
      where,
      include: {
        candidate: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            resumeUrl: true,
            linkedInUrl: true,
          },
        },
        jobOpening: {
          select: {
            id: true,
            title: true,
            location: true,
            salaryRange: true,
          },
        },
        source: { select: { id: true, name: true, code: true } },
      },
      orderBy: [
        { appliedAt: "desc" },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    applications,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getApplicationById(id: string): Promise<ApplicationWithRelations | null> {
  return db.application.findUnique({
    where: { id },
    include: {
      candidate: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          resumeUrl: true,
          linkedInUrl: true,
        },
      },
      jobOpening: {
        select: {
          id: true,
          title: true,
          location: true,
          salaryRange: true,
        },
      },
      source: { select: { id: true, name: true, code: true } },
    },
  });
}

export async function createApplication(data: ApplicationFormData): Promise<Application> {
  const { sourceId, notes, ...rest } = data;
  
  return db.application.create({
    data: {
      ...rest,
      sourceId: sourceId || null,
      notes: notes || null,
    },
  });
}

export async function updateApplicationStatus(
  id: string, 
  status: ApplicationStatus,
  notes?: string
): Promise<Application> {
  return db.application.update({
    where: { id },
    data: {
      status,
      notes: notes || undefined,
    },
  });
}

export async function getApplicationsByCandidate(candidateId: string): Promise<ApplicationWithRelations[]> {
  return db.application.findMany({
    where: { candidateId },
    include: {
      candidate: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          resumeUrl: true,
          linkedInUrl: true,
        },
      },
      jobOpening: {
        select: {
          id: true,
          title: true,
          location: true,
          salaryRange: true,
        },
      },
      source: { select: { id: true, name: true, code: true } },
    },
    orderBy: { appliedAt: "desc" },
  });
}

export async function getApplicationsByJobOpening(jobOpeningId: string): Promise<ApplicationWithRelations[]> {
  return db.application.findMany({
    where: { jobOpeningId },
    include: {
      candidate: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          resumeUrl: true,
          linkedInUrl: true,
        },
      },
      jobOpening: {
        select: {
          id: true,
          title: true,
          location: true,
          salaryRange: true,
        },
      },
      source: { select: { id: true, name: true, code: true } },
    },
    orderBy: { appliedAt: "desc" },
  });
}

// =============================================================================
// REFERENCE DATA HELPERS
// =============================================================================

export async function getPositions() {
  return db.position.findMany({
    where: { isActive: true },
    orderBy: { title: "asc" },
    select: { id: true, title: true, code: true },
  });
}

export async function getRecruitmentSources() {
  return db.recruitmentSource.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });
}

export async function getOpenJobOpenings() {
  return db.jobOpening.findMany({
    where: {
      status: { in: ["OPEN", "IN_PROGRESS"] },
    },
    orderBy: { title: "asc" },
    select: { id: true, title: true, location: true },
  });
}

export async function getAllRecruitmentReferenceData() {
  const [positions, sources, jobOpenings] = await Promise.all([
    getPositions(),
    getRecruitmentSources(),
    getOpenJobOpenings(),
  ]);
  
  return { positions, sources, jobOpenings };
}

// =============================================================================
// RECENT DATA HELPERS
// =============================================================================

export async function getRecentJobOpenings(limit: number = 5): Promise<JobOpeningWithRelations[]> {
  return db.jobOpening.findMany({
    take: limit,
    orderBy: { openDate: "desc" },
    include: {
      position: { select: { id: true, title: true, code: true } },
      _count: { select: { applications: true } },
    },
  });
}
