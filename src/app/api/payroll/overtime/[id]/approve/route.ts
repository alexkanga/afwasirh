import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { approveOvertimeRecord, getOvertimeRecordById } from "@/services/payroll-service";
import { db } from "@/lib/db";

// PUT /api/payroll/overtime/[id]/approve - Approve overtime record
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check permission
    if (!hasPermission(session.user.role as any, PERMISSIONS.PAYROLL_UPDATE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    // Check if record exists
    const existingRecord = await getOvertimeRecordById(id);
    if (!existingRecord) {
      return NextResponse.json({ error: "Overtime record not found" }, { status: 404 });
    }

    // Check if already approved
    if (existingRecord.isApproved) {
      return NextResponse.json({ error: "Overtime record is already approved" }, { status: 400 });
    }

    // Approve the overtime record
    const overtimeRecord = await approveOvertimeRecord(id, session.user.id);

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "APPROVE",
        entityType: "overtime_record",
        entityId: overtimeRecord.id,
        employeeId: overtimeRecord.employeeId,
        newValues: JSON.stringify({ isApproved: true, approvedBy: session.user.id }),
      },
    });

    return NextResponse.json(overtimeRecord);
  } catch (error) {
    console.error("Error approving overtime record:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
