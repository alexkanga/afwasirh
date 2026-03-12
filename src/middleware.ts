import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import type { UserRole } from "@prisma/client";
import { hasRole, canAccess } from "@/lib/permissions";
import { PERMISSIONS } from "@/lib/permissions";

// =============================================================================
// ROUTE CONFIGURATION
// =============================================================================

interface RouteRule {
  path: string;
  roles?: UserRole[];
  permissions?: (typeof PERMISSIONS)[keyof typeof PERMISSIONS][];
}

// Define protected routes and their access rules
const protectedRoutes: RouteRule[] = [
  // HR Admin routes
  {
    path: "/dashboard/employees",
    roles: ["SUPER_ADMIN", "HR_ADMIN", "HR_OFFICER"],
  },
  {
    path: "/dashboard/contracts",
    roles: ["SUPER_ADMIN", "HR_ADMIN", "HR_OFFICER"],
  },
  {
    path: "/dashboard/recruitment",
    roles: ["SUPER_ADMIN", "HR_ADMIN", "HR_OFFICER"],
  },

  // Finance routes
  {
    path: "/dashboard/payroll",
    roles: ["SUPER_ADMIN", "HR_ADMIN", "FINANCE"],
  },
  {
    path: "/dashboard/salaries",
    roles: ["SUPER_ADMIN", "HR_ADMIN", "FINANCE"],
  },

  // HSE routes
  {
    path: "/dashboard/hse",
    roles: ["SUPER_ADMIN", "HSE_ADMIN"],
  },
  {
    path: "/dashboard/safety",
    roles: ["SUPER_ADMIN", "HSE_ADMIN"],
  },

  // Settings routes (admin only)
  {
    path: "/dashboard/settings",
    roles: ["SUPER_ADMIN", "HR_ADMIN"],
  },

  // Admin routes
  {
    path: "/dashboard/admin",
    roles: ["SUPER_ADMIN"],
  },

  // Performance routes
  {
    path: "/dashboard/performance",
    roles: ["SUPER_ADMIN", "HR_ADMIN", "HR_OFFICER", "MANAGER"],
  },

  // Training routes
  {
    path: "/dashboard/training",
    roles: ["SUPER_ADMIN", "HR_ADMIN", "HR_OFFICER"],
  },
];

// Routes that are public (no authentication required)
const publicRoutes = [
  "/login",
  "/unauthorized",
  "/api/auth",
];

// =============================================================================
// MIDDLEWARE
// =============================================================================

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    // Allow public routes
    if (publicRoutes.some((route) => pathname.startsWith(route))) {
      return NextResponse.next();
    }

    // Allow root path
    if (pathname === "/") {
      return NextResponse.next();
    }

    // Allow API routes (they have their own auth)
    if (pathname.startsWith("/api/")) {
      return NextResponse.next();
    }

    // Check if user is authenticated
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const userRole = token.role as UserRole;

    // Check protected routes
    const matchedRoute = protectedRoutes.find((route) =>
      pathname.startsWith(route.path)
    );

    if (matchedRoute) {
      // Check role-based access
      if (matchedRoute.roles && !hasRole(userRole, matchedRoute.roles)) {
        const unauthorizedUrl = new URL("/unauthorized", req.url);
        return NextResponse.redirect(unauthorizedUrl);
      }

      // Check permission-based access
      if (matchedRoute.permissions) {
        if (!canAccess(userRole, matchedRoute.permissions)) {
          const unauthorizedUrl = new URL("/unauthorized", req.url);
          return NextResponse.redirect(unauthorizedUrl);
        }
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Allow public routes
        if (publicRoutes.some((route) => pathname.startsWith(route))) {
          return true;
        }

        // Allow root path
        if (pathname === "/") {
          return true;
        }

        // Allow API routes
        if (pathname.startsWith("/api/")) {
          return true;
        }

        // Require authentication for all other routes
        return !!token;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

// =============================================================================
// MIDDLEWARE CONFIG
// =============================================================================

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
};
