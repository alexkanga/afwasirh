import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { rejectLeaveRequest, getLeaveRequestById } from "@/services/leave-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

// PUT /api/leave/requests/[id]/reject - Reject a leave request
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

    // Check if user can reject this request
    // HR_ADMIN and SUPER_ADMIN can reject any request
    // Managers can only reject for their subordinates
    if (session.user.role !== "HR_ADMIN" && session.user.role !== "SUPER_ADMIN") {
      if (!approverEmployee || leaveRequest.employee.managerId !== approverEmployee.id) {
        return NextResponse.json(
          { error: "You can only reject requests for your subordinates" },
          { status: 403 }
        );
      }
    }

    // Get rejection reason from request body
    const body = await request.json();
    const rejectionReason = body.rejectionReason || "No reason provided";

    // Reject the request
    const updatedRequest = await rejectLeaveRequest(params.id, rejectionReason);
    
    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "REJECT",
        entityType: "LEAVE_REQUEST",
        entityId: params.id,
        newValues: JSON.stringify(updatedRequest),
      },
    });
    
    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error("Error rejecting leave request:", error);
    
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
