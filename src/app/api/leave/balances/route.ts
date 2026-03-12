import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  getLeaveBalances,
  getLeaveTypes,
  getDepartments,
  getEmployeesForLeave,
} from "@/services/leave-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

// GET /api/leave/balances - List leave balances
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const canRead = hasPermission(session.user.role, PERMISSIONS.LEAVE_READ);
    const canSubmitOwn = hasPermission(session.user.role, PERMISSIONS.LEAVE_SUBMIT_OWN);

    if (!canRead && !canSubmitOwn) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const year = parseInt(searchParams.get("year") || new Date().getFullYear().toString());
    
    // Get the employee record for the current user
    const userEmployee = await db.employee.findFirst({
      where: { userId: session.user.id },
    });

    // Regular employees can only see their own balances
    if (!canRead && userEmployee) {
      const balances = await getLeaveBalances({
        employeeId: userEmployee.id,
        year,
      });
      
      const leaveTypes = await getLeaveTypes();
      
      return NextResponse.json({ balances, leaveTypes });
    }

    // HR can see all balances with filters
    const params = {
      year,
      employeeId: searchParams.get("employeeId") || undefined,
      departmentId: searchParams.get("departmentId") || undefined,
      leaveTypeId: searchParams.get("leaveTypeId") || undefined,
    };

    const [balances, leaveTypes, departments, employees] = await Promise.all([
      getLeaveBalances(params),
      getLeaveTypes(),
      getDepartments(),
      getEmployeesForLeave(),
    ]);
    
    return NextResponse.json({ 
      balances, 
      leaveTypes, 
      departments,
      employees,
    });
  } catch (error) {
    console.error("Error fetching leave balances:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
