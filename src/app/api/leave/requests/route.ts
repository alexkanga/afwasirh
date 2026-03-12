import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  getLeaveRequests,
  createLeaveRequest,
  type LeaveRequestListParams,
} from "@/services/leave-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import type { LeaveRequestStatus } from "@prisma/client";

// GET /api/leave/requests - List leave requests
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    
    // Get the employee record for the current user
    const userEmployee = await db.employee.findFirst({
      where: { userId: session.user.id },
    });

    // Determine what the user can see based on permissions
    const canReadAll = hasPermission(session.user.role, PERMISSIONS.LEAVE_READ);
    const canApprove = hasPermission(session.user.role, PERMISSIONS.LEAVE_APPROVE);
    const canSubmitOwn = hasPermission(session.user.role, PERMISSIONS.LEAVE_SUBMIT_OWN);

    if (!canReadAll && !canSubmitOwn) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const tab = searchParams.get("tab"); // "my", "pending", "all"
    
    const params: LeaveRequestListParams = {
      page: parseInt(searchParams.get("page") || "1"),
      pageSize: parseInt(searchParams.get("pageSize") || "10"),
      status: (searchParams.get("status") as LeaveRequestStatus) || undefined,
      leaveTypeId: searchParams.get("leaveTypeId") || undefined,
      departmentId: searchParams.get("departmentId") || undefined,
    };

    // Handle date filters
    if (searchParams.get("startDate")) {
      params.startDate = new Date(searchParams.get("startDate")!);
    }
    if (searchParams.get("endDate")) {
      params.endDate = new Date(searchParams.get("endDate")!);
    }

    // Apply tab-based filtering
    if (tab === "my" && userEmployee) {
      // User's own requests
      params.employeeId = userEmployee.id;
    } else if (tab === "pending" && canApprove && userEmployee) {
      // Pending approval for manager's subordinates
      params.pendingApprovalFor = userEmployee.id;
      // HR_ADMIN can see all pending
      if (session.user.role === "HR_ADMIN" || session.user.role === "SUPER_ADMIN") {
        delete params.pendingApprovalFor;
        params.status = "PENDING";
      }
    } else if (tab === "all" && canReadAll) {
      // All requests - HR only
      if (searchParams.get("employeeId")) {
        params.employeeId = searchParams.get("employeeId")!;
      }
    } else if (!canReadAll && userEmployee) {
      // Default to own requests for regular employees
      params.employeeId = userEmployee.id;
    }

    const result = await getLeaveRequests(params);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching leave requests:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/leave/requests - Create leave request
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const canSubmitOwn = hasPermission(session.user.role, PERMISSIONS.LEAVE_SUBMIT_OWN);
    const canCreate = hasPermission(session.user.role, PERMISSIONS.LEAVE_CREATE);

    if (!canSubmitOwn && !canCreate) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    
    // Get the employee record for the current user
    const userEmployee = await db.employee.findFirst({
      where: { userId: session.user.id },
    });

    // If user can only submit own requests, force employeeId to their own
    if (!canCreate && userEmployee) {
      body.employeeId = userEmployee.id;
    }

    // Validate required fields
    if (!body.employeeId || !body.leaveTypeId || !body.startDate || !body.endDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Convert dates
    body.startDate = new Date(body.startDate);
    body.endDate = new Date(body.endDate);

    // Create leave request
    const leaveRequest = await createLeaveRequest(body);
    
    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE",
        entityType: "LEAVE_REQUEST",
        entityId: leaveRequest.id,
        newValues: JSON.stringify(leaveRequest),
      },
    });
    
    return NextResponse.json(leaveRequest, { status: 201 });
  } catch (error) {
    console.error("Error creating leave request:", error);
    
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
