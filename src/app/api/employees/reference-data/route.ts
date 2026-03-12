import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAllReferenceData, getManagers } from "@/services/employee-service";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";

// GET /api/employees/reference-data - Get all reference data for employee forms
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user has permission to read employees
    if (!hasPermission(session.user.role, PERMISSIONS.EMPLOYEE_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [referenceData, managers] = await Promise.all([
      getAllReferenceData(),
      getManagers(),
    ]);
    
    return NextResponse.json({
      ...referenceData,
      managers,
    });
  } catch (error) {
    console.error("Error fetching reference data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
