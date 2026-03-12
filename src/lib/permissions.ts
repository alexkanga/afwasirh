import type { UserRole } from "@prisma/client";

// =============================================================================
// PERMISSION DEFINITIONS
// =============================================================================

export const PERMISSIONS = {
  // Employee Management
  EMPLOYEE_READ: "employee:read",
  EMPLOYEE_CREATE: "employee:create",
  EMPLOYEE_UPDATE: "employee:update",
  EMPLOYEE_DELETE: "employee:delete",
  EMPLOYEE_READ_OWN: "employee:read:own",
  EMPLOYEE_READ_TEAM: "employee:read:team",

  // Contract Management
  CONTRACT_READ: "contract:read",
  CONTRACT_CREATE: "contract:create",
  CONTRACT_UPDATE: "contract:update",
  CONTRACT_DELETE: "contract:delete",

  // Leave & Absence Management
  LEAVE_READ: "leave:read",
  LEAVE_CREATE: "leave:create",
  LEAVE_UPDATE: "leave:update",
  LEAVE_DELETE: "leave:delete",
  LEAVE_APPROVE: "leave:approve",
  LEAVE_SUBMIT_OWN: "leave:submit:own",

  // Payroll & Compensation
  PAYROLL_READ: "payroll:read",
  PAYROLL_CREATE: "payroll:create",
  PAYROLL_UPDATE: "payroll:update",
  PAYROLL_EXPORT: "payroll:export",

  // Health & Safety
  HSE_READ: "hse:read",
  HSE_CREATE: "hse:create",
  HSE_UPDATE: "hse:update",
  HSE_DELETE: "hse:delete",
  HSE_MANAGE: "hse:manage",

  // Training
  TRAINING_READ: "training:read",
  TRAINING_CREATE: "training:create",
  TRAINING_UPDATE: "training:update",
  TRAINING_DELETE: "training:delete",

  // Recruitment
  RECRUITMENT_READ: "recruitment:read",
  RECRUITMENT_CREATE: "recruitment:create",
  RECRUITMENT_UPDATE: "recruitment:update",
  RECRUITMENT_DELETE: "recruitment:delete",

  // Performance
  PERFORMANCE_READ: "performance:read",
  PERFORMANCE_CREATE: "performance:create",
  PERFORMANCE_UPDATE: "performance:update",

  // Reports & Analytics
  REPORTS_READ: "reports:read",
  REPORTS_EXPORT: "reports:export",
  DASHBOARD_READ: "dashboard:read",

  // Settings & Administration
  SETTINGS_READ: "settings:read",
  SETTINGS_UPDATE: "settings:update",
  USERS_MANAGE: "users:manage",
  ROLES_MANAGE: "roles:manage",

  // Audit
  AUDIT_READ: "audit:read",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

// =============================================================================
// ROLE PERMISSIONS MAPPING
// =============================================================================

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: Object.values(PERMISSIONS), // Full access to everything

  HR_ADMIN: [
    // Full access to all HR modules
    PERMISSIONS.EMPLOYEE_READ,
    PERMISSIONS.EMPLOYEE_CREATE,
    PERMISSIONS.EMPLOYEE_UPDATE,
    PERMISSIONS.EMPLOYEE_DELETE,
    PERMISSIONS.EMPLOYEE_READ_OWN,
    PERMISSIONS.EMPLOYEE_READ_TEAM,
    PERMISSIONS.CONTRACT_READ,
    PERMISSIONS.CONTRACT_CREATE,
    PERMISSIONS.CONTRACT_UPDATE,
    PERMISSIONS.CONTRACT_DELETE,
    PERMISSIONS.LEAVE_READ,
    PERMISSIONS.LEAVE_CREATE,
    PERMISSIONS.LEAVE_UPDATE,
    PERMISSIONS.LEAVE_DELETE,
    PERMISSIONS.LEAVE_APPROVE,
    PERMISSIONS.LEAVE_SUBMIT_OWN,
    PERMISSIONS.PAYROLL_READ,
    PERMISSIONS.PAYROLL_CREATE,
    PERMISSIONS.PAYROLL_UPDATE,
    PERMISSIONS.PAYROLL_EXPORT,
    PERMISSIONS.TRAINING_READ,
    PERMISSIONS.TRAINING_CREATE,
    PERMISSIONS.TRAINING_UPDATE,
    PERMISSIONS.TRAINING_DELETE,
    PERMISSIONS.RECRUITMENT_READ,
    PERMISSIONS.RECRUITMENT_CREATE,
    PERMISSIONS.RECRUITMENT_UPDATE,
    PERMISSIONS.RECRUITMENT_DELETE,
    PERMISSIONS.PERFORMANCE_READ,
    PERMISSIONS.PERFORMANCE_CREATE,
    PERMISSIONS.PERFORMANCE_UPDATE,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.SETTINGS_READ,
    PERMISSIONS.SETTINGS_UPDATE,
    PERMISSIONS.USERS_MANAGE,
    PERMISSIONS.AUDIT_READ,
  ],

  HR_OFFICER: [
    // CRUD employees, contracts, absences, training (no sensitive settings)
    PERMISSIONS.EMPLOYEE_READ,
    PERMISSIONS.EMPLOYEE_CREATE,
    PERMISSIONS.EMPLOYEE_UPDATE,
    PERMISSIONS.EMPLOYEE_READ_OWN,
    PERMISSIONS.CONTRACT_READ,
    PERMISSIONS.CONTRACT_CREATE,
    PERMISSIONS.CONTRACT_UPDATE,
    PERMISSIONS.LEAVE_READ,
    PERMISSIONS.LEAVE_CREATE,
    PERMISSIONS.LEAVE_UPDATE,
    PERMISSIONS.LEAVE_APPROVE,
    PERMISSIONS.LEAVE_SUBMIT_OWN,
    PERMISSIONS.TRAINING_READ,
    PERMISSIONS.TRAINING_CREATE,
    PERMISSIONS.TRAINING_UPDATE,
    PERMISSIONS.RECRUITMENT_READ,
    PERMISSIONS.RECRUITMENT_CREATE,
    PERMISSIONS.RECRUITMENT_UPDATE,
    PERMISSIONS.PERFORMANCE_READ,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.DASHBOARD_READ,
  ],

  MANAGER: [
    // Read own team, approve leave requests for team
    PERMISSIONS.EMPLOYEE_READ_OWN,
    PERMISSIONS.EMPLOYEE_READ_TEAM,
    PERMISSIONS.LEAVE_READ,
    PERMISSIONS.LEAVE_APPROVE,
    PERMISSIONS.PERFORMANCE_READ,
    PERMISSIONS.PERFORMANCE_CREATE,
    PERMISSIONS.PERFORMANCE_UPDATE,
    PERMISSIONS.DASHBOARD_READ,
  ],

  FINANCE: [
    // Full access to payroll, salaries, export reports
    PERMISSIONS.EMPLOYEE_READ,
    PERMISSIONS.PAYROLL_READ,
    PERMISSIONS.PAYROLL_CREATE,
    PERMISSIONS.PAYROLL_UPDATE,
    PERMISSIONS.PAYROLL_EXPORT,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.DASHBOARD_READ,
  ],

  HSE_ADMIN: [
    // Full access to health/safety module
    PERMISSIONS.HSE_READ,
    PERMISSIONS.HSE_CREATE,
    PERMISSIONS.HSE_UPDATE,
    PERMISSIONS.HSE_DELETE,
    PERMISSIONS.HSE_MANAGE,
    PERMISSIONS.EMPLOYEE_READ,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.DASHBOARD_READ,
  ],

  EXECUTIVE: [
    // Read-only access to dashboards, reports, and payroll summary
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.EMPLOYEE_READ,
    PERMISSIONS.PERFORMANCE_READ,
    PERMISSIONS.PAYROLL_READ,
  ],

  EMPLOYEE: [
    // Read own profile, submit leave requests
    PERMISSIONS.EMPLOYEE_READ_OWN,
    PERMISSIONS.LEAVE_READ,
    PERMISSIONS.LEAVE_SUBMIT_OWN,
    PERMISSIONS.TRAINING_READ,
  ],
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: UserRole, permission: Permission): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  return permissions.includes(permission);
}

/**
 * Check if a user has one of the specified roles
 */
export function hasRole(userRole: UserRole, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(userRole);
}

/**
 * Check if a user can access a specific resource
 * This combines role and permission checks
 */
export function canAccess(
  userRole: UserRole,
  requiredPermissions: Permission[]
): boolean {
  const userPermissions = ROLE_PERMISSIONS[userRole];
  return requiredPermissions.every((permission) =>
    userPermissions.includes(permission)
  );
}

/**
 * Check if user can access any of the specified permissions
 */
export function canAccessAny(
  userRole: UserRole,
  requiredPermissions: Permission[]
): boolean {
  const userPermissions = ROLE_PERMISSIONS[userRole];
  return requiredPermissions.some((permission) =>
    userPermissions.includes(permission)
  );
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

/**
 * Role hierarchy for comparison (higher number = more privileged)
 */
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  SUPER_ADMIN: 100,
  HR_ADMIN: 90,
  HSE_ADMIN: 80,
  FINANCE: 70,
  HR_OFFICER: 60,
  EXECUTIVE: 50,
  MANAGER: 40,
  EMPLOYEE: 10,
};

/**
 * Check if role A has higher or equal privilege than role B
 */
export function isRoleAtLeast(roleA: UserRole, roleB: UserRole): boolean {
  return ROLE_HIERARCHY[roleA] >= ROLE_HIERARCHY[roleB];
}

// =============================================================================
// ROUTE PROTECTION HELPERS
// =============================================================================

export interface RouteConfig {
  path: string;
  permissions?: Permission[];
  roles?: UserRole[];
  requireAuth?: boolean;
}

/**
 * Check if a user can access a route based on the route configuration
 */
export function canAccessRoute(
  userRole: UserRole | null,
  routeConfig: RouteConfig
): boolean {
  // If route doesn't require auth, allow access
  if (!routeConfig.requireAuth) {
    return true;
  }

  // If route requires auth but user is not authenticated
  if (!userRole) {
    return false;
  }

  // If specific roles are required
  if (routeConfig.roles && routeConfig.roles.length > 0) {
    return hasRole(userRole, routeConfig.roles);
  }

  // If specific permissions are required
  if (routeConfig.permissions && routeConfig.permissions.length > 0) {
    return canAccess(userRole, routeConfig.permissions);
  }

  // Default: allow if authenticated
  return true;
}

// =============================================================================
// ROLE DISPLAY HELPERS
// =============================================================================

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Administrator",
  HR_ADMIN: "HR Administrator",
  HR_OFFICER: "HR Officer",
  MANAGER: "Manager",
  FINANCE: "Finance",
  HSE_ADMIN: "HSE Administrator",
  EXECUTIVE: "Executive",
  EMPLOYEE: "Employee",
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  SUPER_ADMIN: "Full system access with all permissions",
  HR_ADMIN: "Full access to all HR modules and settings",
  HR_OFFICER: "CRUD operations on employees, contracts, absences, and training",
  MANAGER: "Access to team information and leave approval",
  FINANCE: "Access to payroll and financial reports",
  HSE_ADMIN: "Full access to health and safety module",
  EXECUTIVE: "Read-only access to dashboards and reports",
  EMPLOYEE: "Access to own profile and leave submission",
};
