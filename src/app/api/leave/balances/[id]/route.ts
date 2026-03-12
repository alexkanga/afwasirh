import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateLeaveBalance, getLeaveBalanceById } from "@/services/leave-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

// GET /api/leave/balances/[id] - Get single leave balance
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const balance = await getLeaveBalanceById(params.id);
    
    if (!balance) {
      return NextResponse.json(
        { error: "Leave balance not found" },
        { status: 404 }
      );
    }

    // Check if user can view this balance
    const canRead = hasPermission(session.user.role, PERMISSIONS.LEAVE_READ);
    const userEmployee = await db.employee.findFirst({
      where: { userId: session.user.id },
    });

    if (!canRead && userEmployee?.id !== balance.employeeId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(balance);
  } catch (error) {
    console.error("Error fetching leave balance:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/leave/balances/[id] - Update leave balance
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const canUpdate = hasPermission(session.user.role, PERMISSIONS.LEAVE_UPDATE);

    if (!canUpdate) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    
    // Get the current balance for audit
    const currentBalance = await getLeaveBalanceById(params.id);
    
    // Update the balance
    const updatedBalance = await updateLeaveBalance(params.id, {
      entitled: body.entitled,
      used: body.used,
      carriedOver: body.carriedOver,
    });
    
    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "UPDATE",
        entityType: "LEAVE_BALANCE",
        entityId: params.id,
        oldValues: JSON.stringify(currentBalance),
        newValues: JSON.stringify(updatedBalance),
      },
    });
    
    return NextResponse.json(updatedBalance);
  } catch (error) {
    console.error("Error updating leave balance:", error);
    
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
