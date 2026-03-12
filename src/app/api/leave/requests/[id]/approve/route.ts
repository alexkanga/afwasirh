import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { approveLeaveRequest, getLeaveRequestById } from "@/services/leave-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

// PUT /api/leave/requests/[id]/approve - Approve a leave request
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const canApprove = hasPermission(session.user.role, PERMISSIONS.LEAVE_APPROVE);

    if (!canApprove) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get the leave request
    const leaveRequest = await getLeaveRequestById(params.id);
    
    if (!leaveRequest) {
      return NextResponse.json(
        { error: "Leave request not found" },
        { status: 404 }
      );
    }

    // Get the approver's employee record
    const approverEmployee = await db.employee.findFirst({
      where: { userId: session.user.id },
    });

    // Check if user can approve this request
    // HR_ADMIN and SUPER_ADMIN can approve any request
    // Managers can only approve for their subordinates
    if (session.user.role !== "HR_ADMIN" && session.user.role !== "SUPER_ADMIN") {
      if (!approverEmployee || leaveRequest.employee.managerId !== approverEmployee.id) {
        return NextResponse.json(
          { error: "You can only approve requests for your subordinates" },
          { status: 403 }
        );
      }
    }

    // Get approver ID from session user's employee record
    const approverId = approverEmployee?.id || session.user.id;

    // Approve the request
    const updatedRequest = await approveLeaveRequest(params.id, approverId);
    
    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "APPROVE",
        entityType: "LEAVE_REQUEST",
        entityId: params.id,
        newValues: JSON.stringify(updatedRequest),
      },
    });
    
    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error("Error approving leave request:", error);
    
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
