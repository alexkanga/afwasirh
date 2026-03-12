import { db } from "@/lib/db";
import { z } from "zod";
import type { Prisma } from "@prisma/client";

// Zod schemas
export const projectSchema = z.object({
  code: z.string().min(1, "Code is required"),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  budget: z.number().optional(),
  currency: z.string().default("EUR"),
  isActive: z.boolean().default(true),
});

export const projectAssignmentSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  projectId: z.string().min(1, "Project is required"),
  role: z.string().optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  allocation: z.number().min(0).max(100).default(100),
  isFunded: z.boolean().default(false),
  fundingSource: z.string().optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type ProjectAssignmentInput = z.infer<typeof projectAssignmentSchema>;

// Types
export type ProjectWithAssignments = Prisma.ProjectGetPayload<{
  include: {
    assignments: {
      include: {
        employee: {
          select: {
            id: true;
            employeeCode: true;
            firstName: true;
            lastName: true;
            email: true;
            position: { select: { title: true } };
          };
        };
      };
    };
  };
}>;

// Project CRUD
export async function getProjects(includeInactive = false) {
  return db.project.findMany({
    where: includeInactive ? {} : { isActive: true },
    include: {
      _count: {
        select: { assignments: true },
      },
    },
    orderBy: { name: "asc" },
  });
}

export async function getProject(id: string) {
  return db.project.findUnique({
    where: { id },
    include: {
      assignments: {
        include: {
          employee: {
            select: {
              id: true,
              employeeCode: true,
              firstName: true,
              lastName: true,
              email: true,
              position: { select: { title: true } },
            },
          },
        },
      },
    },
  });
}

export async function createProject(data: ProjectInput) {
  return db.project.create({
    data: {
      code: data.code,
      name: data.name,
      description: data.description,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      budget: data.budget,
      currency: data.currency,
      isActive: data.isActive,
    },
  });
}

export async function updateProject(id: string, data: Partial<ProjectInput>) {
  return db.project.update({
    where: { id },
    data: {
      ...(data.code && { code: data.code }),
      ...(data.name && { name: data.name }),
      description: data.description,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      budget: data.budget,
      ...(data.currency && { currency: data.currency }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
  });
}

export async function deleteProject(id: string) {
  return db.project.delete({ where: { id } });
}

// Project Assignments
export async function getProjectAssignments(projectId?: string) {
  return db.employeeProjectAssignment.findMany({
    where: projectId ? { projectId } : {},
    include: {
      employee: {
        select: {
          id: true,
          employeeCode: true,
          firstName: true,
          lastName: true,
          email: true,
          position: { select: { title: true } },
          department: { select: { name: true } },
        },
      },
      project: {
        select: {
          id: true,
          code: true,
          name: true,
          budget: true,
          currency: true,
        },
      },
    },
    orderBy: { startDate: "desc" },
  });
}

export async function createAssignment(data: ProjectAssignmentInput) {
  // Check for existing assignment
  const existing = await db.employeeProjectAssignment.findUnique({
    where: {
      employeeId_projectId: {
        employeeId: data.employeeId,
        projectId: data.projectId,
      },
    },
  });

  if (existing) {
    throw new Error("Employee is already assigned to this project");
  }

  return db.employeeProjectAssignment.create({
    data: {
      employeeId: data.employeeId,
      projectId: data.projectId,
      role: data.role,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      allocation: data.allocation,
      isFunded: data.isFunded,
      fundingSource: data.fundingSource,
    },
  });
}

export async function updateAssignment(
  id: string,
  data: Partial<ProjectAssignmentInput>
) {
  return db.employeeProjectAssignment.update({
    where: { id },
    data: {
      role: data.role,
      endDate: data.endDate ? new Date(data.endDate) : null,
      allocation: data.allocation,
      isFunded: data.isFunded,
      fundingSource: data.fundingSource,
    },
  });
}

export async function deleteAssignment(id: string) {
  return db.employeeProjectAssignment.delete({ where: { id } });
}

// Statistics
export async function getProjectStats() {
  const [totalProjects, activeProjects, totalAssignments, fundedAssignments] =
    await Promise.all([
      db.project.count(),
      db.project.count({ where: { isActive: true } }),
      db.employeeProjectAssignment.count(),
      db.employeeProjectAssignment.count({ where: { isFunded: true } }),
    ]);

  const totalBudget = await db.project.aggregate({
    _sum: { budget: true },
    where: { isActive: true },
  });

  return {
    totalProjects,
    activeProjects,
    totalAssignments,
    fundedAssignments,
    totalBudget: totalBudget._sum.budget || 0,
  };
}

export async function getProjectAssignmentsByProject() {
  const projects = await db.project.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { assignments: true },
      },
    },
    orderBy: { name: "asc" },
  });

  return projects.map((p) => ({
    name: p.name,
    count: p._count.assignments,
  }));
}

export async function getFundingSourceStats() {
  const assignments = await db.employeeProjectAssignment.findMany({
    where: { isFunded: true, fundingSource: { not: null } },
    select: { fundingSource: true },
  });

  const bySource: Record<string, number> = {};
  for (const a of assignments) {
    if (a.fundingSource) {
      bySource[a.fundingSource] = (bySource[a.fundingSource] || 0) + 1;
    }
  }

  return Object.entries(bySource).map(([name, value]) => ({ name, value }));
}
