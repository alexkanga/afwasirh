import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  getEmployees,
  createEmployee,
  getEmployeeByCode,
  getEmployeeByEmail,
  employeeFormSchema,
  type EmployeeListParams,
} from "@/services/employee-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import type { EmployeeStatus, Gender, EmploymentCategory } from "@prisma/client";

// GET /api/employees - List employees with pagination
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has permission to read employees
    if (!hasPermission(session.user.role, PERMISSIONS.EMPLOYEE_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    
    const params: EmployeeListParams = {
      page: parseInt(searchParams.get("page") || "1"),
      pageSize: parseInt(searchParams.get("pageSize") || "10"),
      search: searchParams.get("search") || undefined,
      status: (searchParams.get("status") as EmployeeStatus) || undefined,
      departmentId: searchParams.get("departmentId") || undefined,
      siteId: searchParams.get("siteId") || undefined,
      gender: (searchParams.get("gender") as Gender) || undefined,
      employmentCategory: (searchParams.get("employmentCategory") as EmploymentCategory) || undefined,
    };

    const result = await getEmployees(params);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching employees:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/employees - Create new employee
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has permission to create employees
    if (!hasPermission(session.user.role, PERMISSIONS.EMPLOYEE_CREATE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    
    // Validate input
    const validatedData = employeeFormSchema.parse(body);
    
    // Check if employee code already exists
    const existingByCode = await getEmployeeByCode(validatedData.employeeCode);
    if (existingByCode) {
      return NextResponse.json(
        { error: "Employee code already exists" },
        { status: 400 }
      );
    }
    
    // Check if email already exists
    const existingByEmail = await getEmployeeByEmail(validatedData.email);
    if (existingByEmail) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 400 }
      );
    }

    // Create employee
    const employee = await createEmployee(validatedData);
    
    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE",
        entityType: "EMPLOYEE",
        entityId: employee.id,
        newValues: JSON.stringify(employee),
      },
    });
    
    return NextResponse.json(employee, { status: 201 });
  } catch (error) {
    console.error("Error creating employee:", error);
    
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
