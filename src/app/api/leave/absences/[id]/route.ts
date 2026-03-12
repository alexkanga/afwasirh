import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteAbsenceRecord } from "@/services/leave-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

// DELETE /api/leave/absences/[id] - Delete absence record
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const canDelete = hasPermission(session.user.role, PERMISSIONS.LEAVE_DELETE);

    if (!canDelete) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Delete the absence record
    const absence = await deleteAbsenceRecord(params.id);
    
    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "DELETE",
        entityType: "ABSENCE_RECORD",
        entityId: params.id,
        oldValues: JSON.stringify(absence),
      },
    });
    
    return NextResponse.json(absence);
  } catch (error) {
    console.error("Error deleting absence record:", error);
    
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
