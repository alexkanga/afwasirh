import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  getEmployeeByEmail,
  getEmployeeByCode,
  employeeFormSchema,
} from "@/services/employee-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

// GET /api/employees/[id] - Get single employee
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    
    // Check if user has permission to read employees
    if (!hasPermission(session.user.role, PERMISSIONS.EMPLOYEE_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const employee = await getEmployeeById(id);
    
    if (!employee) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }
    
    return NextResponse.json(employee);
  } catch (error) {
    console.error("Error fetching employee:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/employees/[id] - Update employee
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    
    // Check if user has permission to update employees
    if (!hasPermission(session.user.role, PERMISSIONS.EMPLOYEE_UPDATE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get existing employee
    const existingEmployee = await getEmployeeById(id);
    if (!existingEmployee) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    const body = await request.json();
    
    // Validate input (partial validation for update)
    const validatedData = employeeFormSchema.partial().parse(body);
    
    // Check for duplicate employee code if being changed
    if (validatedData.employeeCode && validatedData.employeeCode !== existingEmployee.employeeCode) {
      const existingByCode = await getEmployeeByCode(validatedData.employeeCode);
      if (existingByCode) {
        return NextResponse.json(
          { error: "Employee code already exists" },
          { status: 400 }
        );
      }
    }
    
    // Check for duplicate email if being changed
    if (validatedData.email && validatedData.email !== existingEmployee.email) {
      const existingByEmail = await getEmployeeByEmail(validatedData.email);
      if (existingByEmail) {
        return NextResponse.json(
          { error: "Email already exists" },
          { status: 400 }
        );
      }
    }

    // Update employee
    const updatedEmployee = await updateEmployee(id, validatedData);
    
    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "UPDATE",
        entityType: "EMPLOYEE",
        entityId: id,
        oldValues: JSON.stringify(existingEmployee),
        newValues: JSON.stringify(updatedEmployee),
      },
    });
    
    return NextResponse.json(updatedEmployee);
  } catch (error) {
    console.error("Error updating employee:", error);
    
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

// DELETE /api/employees/[id] - Soft delete employee
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    
    // Check if user has permission to delete employees
    if (!hasPermission(session.user.role, PERMISSIONS.EMPLOYEE_DELETE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get existing employee
    const existingEmployee = await getEmployeeById(id);
    if (!existingEmployee) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    // Soft delete (set status to TERMINATED)
    const deletedEmployee = await deleteEmployee(id);
    
    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "DELETE",
        entityType: "EMPLOYEE",
        entityId: id,
        oldValues: JSON.stringify(existingEmployee),
        newValues: JSON.stringify(deletedEmployee),
      },
    });
    
    return NextResponse.json(deletedEmployee);
  } catch (error) {
    console.error("Error deleting employee:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
