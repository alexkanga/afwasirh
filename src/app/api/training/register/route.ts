import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { registerEmployeeForSession, getSessionById } from "@/services/training-service";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!hasPermission(session.user.role as any, PERMISSIONS.TRAINING_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { employeeId, sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    // If no employeeId provided, use the current user's employee ID
    let targetEmployeeId = employeeId;
    
    if (!targetEmployeeId) {
      // Get the current user's employee ID
      const user = await db.user.findUnique({
        where: { id: session.user.id },
        select: { employeeId: true },
      });
      
      if (!user?.employeeId) {
        return NextResponse.json(
          { error: "No employee profile found for current user" },
          { status: 400 }
        );
      }
      
      targetEmployeeId = user.employeeId;
    }

    // Check if session has available spots
    const sessionData = await getSessionById(sessionId);
    if (!sessionData) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    if (sessionData.maxAttendees && sessionData._count && sessionData._count.attendances >= sessionData.maxAttendees) {
      return NextResponse.json(
        { error: "Session is full" },
        { status: 400 }
      );
    }

    // Register the employee
    const attendance = await registerEmployeeForSession(targetEmployeeId, sessionId);

    return NextResponse.json(attendance, { status: 201 });
  } catch (error) {
    console.error("Error registering for session:", error);
    
    if (error instanceof Error && error.message === "Employee is already registered for this session") {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Failed to register for session" },
      { status: 500 }
    );
  }
}
