import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { getEmployeeTrainingHistory } from "@/services/training-service";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!hasPermission(session.user.role as any, PERMISSIONS.TRAINING_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get the current user's employee ID
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { employeeId: true },
    });

    if (!user?.employeeId) {
      return NextResponse.json({
        attendance: [],
        upcoming: [],
        available: [],
      });
    }

    const data = await getEmployeeTrainingHistory(user.employeeId);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching employee training data:", error);
    return NextResponse.json(
      { error: "Failed to fetch training data" },
      { status: 500 }
    );
  }
}
