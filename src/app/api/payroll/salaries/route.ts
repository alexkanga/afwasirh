import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getSalaryRecords,
  createSalaryRecord,
  getPayrollReferenceData,
  salaryRecordsToCSV,
  salaryRecordFormSchema,
} from "@/services/payroll-service";
import { db } from "@/lib/db";

// GET /api/payroll/salaries - List salary records with pagination and filters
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
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search") || undefined;
    const month = searchParams.get("month") ? parseInt(searchParams.get("month")!) : undefined;
    const year = searchParams.get("year") ? parseInt(searchParams.get("year")!) : undefined;
    const departmentId = searchParams.get("departmentId") || undefined;
    const employeeId = searchParams.get("employeeId") || undefined;
    const exportCSV = searchParams.get("export") === "csv";

    // Handle reference data request
    if (searchParams.get("referenceData") === "true") {
      const refData = await getPayrollReferenceData();
      return NextResponse.json(refData);
    }

    const result = await getSalaryRecords({
      page,
      pageSize,
      search,
      month,
      year,
      departmentId,
      employeeId,
    });

    // Export to CSV
    if (exportCSV && hasPermission(session.user.role as any, PERMISSIONS.PAYROLL_EXPORT)) {
      const csv = salaryRecordsToCSV(result.records);
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="salaries-${year || "all"}-${month || "all"}.csv"`,
        },
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching salary records:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/payroll/salaries - Create new salary record
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check permission
    if (!hasPermission(session.user.role as any, PERMISSIONS.PAYROLL_CREATE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();

    // Validate input
    const validatedData = salaryRecordFormSchema.parse(body);

    // Create salary record
    const salaryRecord = await createSalaryRecord(validatedData);

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE",
        entityType: "salary_record",
        entityId: salaryRecord.id,
        employeeId: salaryRecord.employeeId,
        newValues: JSON.stringify(salaryRecord),
      },
    });

    return NextResponse.json(salaryRecord, { status: 201 });
  } catch (error) {
    console.error("Error creating salary record:", error);
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
