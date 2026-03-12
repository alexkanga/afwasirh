import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getHealthRecords,
  createHealthRecord,
  healthRecordFormSchema,
} from "@/services/hse-service";

// GET /api/hse/health-records - List health records
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = session.user.role as string;
    
    if (!hasPermission(userRole as any, PERMISSIONS.HSE_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const employeeId = searchParams.get("employeeId") || undefined;
    const type = searchParams.get("type") || undefined;

    const result = await getHealthRecords({
      page,
      pageSize,
      employeeId,
      type,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching health records:", error);
    return NextResponse.json(
      { error: "Failed to fetch health records" },
      { status: 500 }
    );
  }
}

// POST /api/hse/health-records - Create health record
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = session.user.role as string;
    
    if (!hasPermission(userRole as any, PERMISSIONS.HSE_CREATE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    
    const formData = {
      ...body,
      date: new Date(body.date),
    };
    
    const validatedData = healthRecordFormSchema.parse(formData);
    
    const record = await createHealthRecord(validatedData);
    
    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error("Error creating health record:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create health record" },
      { status: 500 }
    );
  }
}
