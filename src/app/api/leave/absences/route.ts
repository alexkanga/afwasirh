import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  getAbsenceRecords,
  createAbsenceRecord,
  getLeaveTypes,
  getDepartments,
  getEmployeesForLeave,
} from "@/services/leave-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

// GET /api/leave/absences - List absence records
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const canRead = hasPermission(session.user.role, PERMISSIONS.LEAVE_READ);

    if (!canRead) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    
    const params = {
      employeeId: searchParams.get("employeeId") || undefined,
      departmentId: searchParams.get("departmentId") || undefined,
      startDate: searchParams.get("startDate") ? new Date(searchParams.get("startDate")!) : undefined,
      endDate: searchParams.get("endDate") ? new Date(searchParams.get("endDate")!) : undefined,
    };

    const [absences, leaveTypes, departments, employees] = await Promise.all([
      getAbsenceRecords(params),
      getLeaveTypes(),
      getDepartments(),
      getEmployeesForLeave(),
    ]);
    
    return NextResponse.json({ 
      absences, 
      leaveTypes, 
      departments,
      employees,
    });
  } catch (error) {
    console.error("Error fetching absence records:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/leave/absences - Create absence record
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const canCreate = hasPermission(session.user.role, PERMISSIONS.LEAVE_CREATE);

    if (!canCreate) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    
    // Validate required fields
    if (!body.employeeId || !body.date) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Convert date
    body.date = new Date(body.date);

    // Create absence record
    const absence = await createAbsenceRecord(body);
    
    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE",
        entityType: "ABSENCE_RECORD",
        entityId: absence.id,
        newValues: JSON.stringify(absence),
      },
    });
    
    return NextResponse.json(absence, { status: 201 });
  } catch (error) {
    console.error("Error creating absence record:", error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
