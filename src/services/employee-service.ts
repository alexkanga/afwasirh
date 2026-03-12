import { z } from "zod";
import { db } from "@/lib/db";
import type { Employee, EmployeeStatus, Gender, EmploymentCategory, Prisma } from "@prisma/client";

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

export const employeeFormSchema = z.object({
  // Personal Info
  employeeCode: z.string().min(1, "Employee code is required"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  personalEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  dateOfBirth: z.date().optional().nullable(),
  nationality: z.string().optional().or(z.literal("")),
  photoUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  
  // Professional Info
  countryId: z.string().optional().or(z.literal("")),
  siteId: z.string().optional().or(z.literal("")),
  directorateId: z.string().optional().or(z.literal("")),
  departmentId: z.string().optional().or(z.literal("")),
  serviceId: z.string().optional().or(z.literal("")),
  positionId: z.string().optional().or(z.literal("")),
  gradeId: z.string().optional().or(z.literal("")),
  managerId: z.string().optional().or(z.literal("")),
  
  // Employment Details
  employmentCategory: z.enum(["PERMANENT", "TEMPORARY", "CONSULTANT", "INTERN", "VOLUNTEER"]),
  hireDate: z.date(),
  terminationDate: z.date().optional().nullable(),
  status: z.enum(["ACTIVE", "TERMINATED", "SUSPENDED", "ON_LEAVE", "PROBATION"]),
  
  // Flags
  isInternationalStaff: z.boolean().default(false),
  isTechnicalStaff: z.boolean().default(false),
  isLeadershipRole: z.boolean().default(false),
  isCriticalRole: z.boolean().default(false),
  isStaffRepresentative: z.boolean().default(false),
  
  // Additional Info
  workingLanguage: z.string().optional().or(z.literal("")),
  disabilityStatus: z.string().optional().or(z.literal("")),
  emergencyContact: z.string().optional().or(z.literal("")),
  emergencyPhone: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export type EmployeeFormData = z.infer<typeof employeeFormSchema>;

// =============================================================================
// TYPES
// =============================================================================

export interface EmployeeWithRelations extends Employee {
  country?: { id: string; name: string; code: string } | null;
  site?: { id: string; name: string; code: string } | null;
  directorate?: { id: string; name: string; code: string } | null;
  department?: { id: string; name: string; code: string } | null;
  service?: { id: string; name: string; code: string } | null;
  position?: { id: string; title: string; code: string } | null;
  grade?: { id: string; name: string; code: string; level: number } | null;
  manager?: { id: string; firstName: string; lastName: string; employeeCode: string } | null;
}

export interface EmployeeListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: EmployeeStatus;
  departmentId?: string;
  siteId?: string;
  gender?: Gender;
  employmentCategory?: EmploymentCategory;
}

export interface EmployeeListResult {
  employees: EmployeeWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getStatusColor(status: EmployeeStatus): string {
  switch (status) {
    case "ACTIVE":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "TERMINATED":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    case "SUSPENDED":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
    case "ON_LEAVE":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "PROBATION":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  }
}

export function getStatusLabel(status: EmployeeStatus): string {
  switch (status) {
    case "ACTIVE":
      return "Active";
    case "TERMINATED":
      return "Terminated";
    case "SUSPENDED":
      return "Suspended";
    case "ON_LEAVE":
      return "On Leave";
    case "PROBATION":
      return "Probation";
    default:
      return status;
  }
}

export function getGenderLabel(gender: Gender): string {
  switch (gender) {
    case "MALE":
      return "Male";
    case "FEMALE":
      return "Female";
    case "OTHER":
      return "Other";
    default:
      return gender;
  }
}

export function getEmploymentCategoryLabel(category: EmploymentCategory): string {
  switch (category) {
    case "PERMANENT":
      return "Permanent";
    case "TEMPORARY":
      return "Temporary";
    case "CONSULTANT":
      return "Consultant";
    case "INTERN":
      return "Intern";
    case "VOLUNTEER":
      return "Volunteer";
    default:
      return category;
  }
}

// =============================================================================
// DATABASE OPERATIONS
// =============================================================================

export async function getEmployees(params: EmployeeListParams): Promise<EmployeeListResult> {
  const { page = 1, pageSize = 10, search, status, departmentId, siteId, gender, employmentCategory } = params;
  
  const where: Prisma.EmployeeWhereInput = {};
  
  // Search filter
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { employeeCode: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }
  
  // Status filter
  if (status) {
    where.status = status;
  }
  
  // Department filter
  if (departmentId) {
    where.departmentId = departmentId;
  }
  
  // Site filter
  if (siteId) {
    where.siteId = siteId;
  }
  
  // Gender filter
  if (gender) {
    where.gender = gender;
  }
  
  // Employment category filter
  if (employmentCategory) {
    where.employmentCategory = employmentCategory;
  }
  
  const [total, employees] = await Promise.all([
    db.employee.count({ where }),
    db.employee.findMany({
      where,
      include: {
        country: { select: { id: true, name: true, code: true } },
        site: { select: { id: true, name: true, code: true } },
        directorate: { select: { id: true, name: true, code: true } },
        department: { select: { id: true, name: true, code: true } },
        service: { select: { id: true, name: true, code: true } },
        position: { select: { id: true, title: true, code: true } },
        grade: { select: { id: true, name: true, code: true, level: true } },
        manager: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
      orderBy: [
        { lastName: "asc" },
        { firstName: "asc" },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  
  return {
    employees,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getEmployeeById(id: string): Promise<EmployeeWithRelations | null> {
  return db.employee.findUnique({
    where: { id },
    include: {
      country: { select: { id: true, name: true, code: true } },
      site: { select: { id: true, name: true, code: true } },
      directorate: { select: { id: true, name: true, code: true } },
      department: { select: { id: true, name: true, code: true } },
      service: { select: { id: true, name: true, code: true } },
      position: { select: { id: true, title: true, code: true } },
      grade: { select: { id: true, name: true, code: true, level: true } },
      manager: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
    },
  });
}

export async function getEmployeeByCode(employeeCode: string): Promise<Employee | null> {
  return db.employee.findUnique({
    where: { employeeCode },
  });
}

export async function getEmployeeByEmail(email: string): Promise<Employee | null> {
  return db.employee.findUnique({
    where: { email },
  });
}

export async function createEmployee(data: EmployeeFormData): Promise<Employee> {
  const {
    countryId,
    siteId,
    directorateId,
    departmentId,
    serviceId,
    positionId,
    gradeId,
    managerId,
    personalEmail,
    phone,
    dateOfBirth,
    nationality,
    photoUrl,
    terminationDate,
    workingLanguage,
    disabilityStatus,
    emergencyContact,
    emergencyPhone,
    notes,
    ...rest
  } = data;

  return db.employee.create({
    data: {
      ...rest,
      personalEmail: personalEmail || null,
      phone: phone || null,
      dateOfBirth: dateOfBirth || null,
      nationality: nationality || null,
      photoUrl: photoUrl || null,
      countryId: countryId || null,
      siteId: siteId || null,
      directorateId: directorateId || null,
      departmentId: departmentId || null,
      serviceId: serviceId || null,
      positionId: positionId || null,
      gradeId: gradeId || null,
      managerId: managerId || null,
      terminationDate: terminationDate || null,
      workingLanguage: workingLanguage || null,
      disabilityStatus: disabilityStatus || null,
      emergencyContact: emergencyContact || null,
      emergencyPhone: emergencyPhone || null,
      notes: notes || null,
    },
  });
}

export async function updateEmployee(id: string, data: Partial<EmployeeFormData>): Promise<Employee> {
  const {
    countryId,
    siteId,
    directorateId,
    departmentId,
    serviceId,
    positionId,
    gradeId,
    managerId,
    personalEmail,
    phone,
    dateOfBirth,
    nationality,
    photoUrl,
    terminationDate,
    workingLanguage,
    disabilityStatus,
    emergencyContact,
    emergencyPhone,
    notes,
    ...rest
  } = data;

  return db.employee.update({
    where: { id },
    data: {
      ...rest,
      personalEmail: personalEmail || null,
      phone: phone || null,
      dateOfBirth: dateOfBirth || null,
      nationality: nationality || null,
      photoUrl: photoUrl || null,
      countryId: countryId || null,
      siteId: siteId || null,
      directorateId: directorateId || null,
      departmentId: departmentId || null,
      serviceId: serviceId || null,
      positionId: positionId || null,
      gradeId: gradeId || null,
      managerId: managerId || null,
      terminationDate: terminationDate || null,
      workingLanguage: workingLanguage || null,
      disabilityStatus: disabilityStatus || null,
      emergencyContact: emergencyContact || null,
      emergencyPhone: emergencyPhone || null,
      notes: notes || null,
    },
  });
}

export async function deleteEmployee(id: string): Promise<Employee> {
  // Soft delete by setting status to TERMINATED
  return db.employee.update({
    where: { id },
    data: {
      status: "TERMINATED",
      terminationDate: new Date(),
    },
  });
}

// =============================================================================
// REFERENCE DATA HELPERS
// =============================================================================

export async function getCountries() {
  return db.country.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });
}

export async function getSites() {
  return db.site.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true, countryId: true },
  });
}

export async function getDirectorates() {
  return db.directorate.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });
}

export async function getDepartments() {
  return db.department.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true, directorateId: true },
  });
}

export async function getServices() {
  return db.service.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true, departmentId: true },
  });
}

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
    select: { id: true, name: true, code: true, level: true },
  });
}

export async function getManagers(excludeId?: string) {
  const where: Prisma.EmployeeWhereInput = {
    status: "ACTIVE",
    isLeadershipRole: true,
  };
  
  if (excludeId) {
    where.id = { not: excludeId };
  }
  
  return db.employee.findMany({
    where,
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    select: { id: true, firstName: true, lastName: true, employeeCode: true },
  });
}

export async function getAllReferenceData() {
  const [countries, sites, directorates, departments, services, positions, grades] = await Promise.all([
    getCountries(),
    getSites(),
    getDirectorates(),
    getDepartments(),
    getServices(),
    getPositions(),
    getGrades(),
  ]);
  
  return { countries, sites, directorates, departments, services, positions, grades };
}
