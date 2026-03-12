import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getOvertimeRecords,
  createOvertimeRecord,
  overtimeToCSV,
  overtimeFormSchema,
} from "@/services/payroll-service";
import { db } from "@/lib/db";

// GET /api/payroll/overtime - List overtime records with pagination and filters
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
    const employeeId = searchParams.get("employeeId") || undefined;
    const isApproved = searchParams.get("isApproved") 
      ? searchParams.get("isApproved") === "true" 
      : undefined;
    const exportCSV = searchParams.get("export") === "csv";

    // Parse date range
    let dateFrom: Date | undefined;
    let dateTo: Date | undefined;
    const dateFromStr = searchParams.get("dateFrom");
    const dateToStr = searchParams.get("dateTo");
    if (dateFromStr) dateFrom = new Date(dateFromStr);
    if (dateToStr) dateTo = new Date(dateToStr);

    const result = await getOvertimeRecords({
      page,
      pageSize,
      search,
      employeeId,
      isApproved,
      dateFrom,
      dateTo,
    });

    // Export to CSV
    if (exportCSV && hasPermission(session.user.role as any, PERMISSIONS.PAYROLL_EXPORT)) {
      const csv = overtimeToCSV(result.records);
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="overtime.csv"`,
        },
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching overtime records:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/payroll/overtime - Create new overtime record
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

    // Parse date from string
    const parsedBody = {
      ...body,
      date: body.date ? new Date(body.date) : new Date(),
    };

    // Validate input
    const validatedData = overtimeFormSchema.parse(parsedBody);

    // Create overtime record
    const overtimeRecord = await createOvertimeRecord(validatedData);

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE",
        entityType: "overtime_record",
        entityId: overtimeRecord.id,
        employeeId: overtimeRecord.employeeId,
        newValues: JSON.stringify(overtimeRecord),
      },
    });

    return NextResponse.json(overtimeRecord, { status: 201 });
  } catch (error) {
    console.error("Error creating overtime record:", error);
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
