import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { getSalaryStructure, getEmployeeSalaryComparison } from "@/services/payroll-service";

// GET /api/payroll/structure - Get salary structure by grade
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check permission
    if (!hasPermission(session.user.role as any, PERMISSIONS.PAYROLL_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const employeeId = searchParams.get("employeeId") || undefined;

    // If employeeId is provided, return comparison data for that employee
    if (employeeId) {
      const comparison = await getEmployeeSalaryComparison(employeeId);
      if (!comparison) {
        return NextResponse.json({ error: "Employee not found" }, { status: 404 });
      }
      return NextResponse.json(comparison);
    }

    // Otherwise return full salary structure
    const structure = await getSalaryStructure();

    return NextResponse.json(structure);
  } catch (error) {
    console.error("Error fetching salary structure:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
