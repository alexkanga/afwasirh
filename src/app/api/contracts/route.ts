import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getContracts,
  createContract,
  getAllContractReferenceData,
  contractFormSchema,
  type ContractStatus,
} from "@/services/contract-service";
import { db } from "@/lib/db";

// GET /api/contracts - List contracts with pagination and filters
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check permission
    if (!hasPermission(session.user.role as any, PERMISSIONS.CONTRACT_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") as ContractStatus | undefined;
    const contractTypeId = searchParams.get("contractTypeId") || undefined;
    const employeeId = searchParams.get("employeeId") || undefined;
    const expiringWithinDays = searchParams.get("expiringWithinDays")
      ? parseInt(searchParams.get("expiringWithinDays")!)
      : undefined;

    // Parse date range for end date filter
    let endDateFrom: Date | undefined;
    let endDateTo: Date | undefined;
    const endDateFromStr = searchParams.get("endDateFrom");
    const endDateToStr = searchParams.get("endDateTo");
    if (endDateFromStr) endDateFrom = new Date(endDateFromStr);
    if (endDateToStr) endDateTo = new Date(endDateToStr);

    const result = await getContracts({
      page,
      pageSize,
      search,
      status,
      contractTypeId,
      employeeId,
      expiringWithinDays,
      endDateFrom,
      endDateTo,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching contracts:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/contracts - Create new contract
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check permission - only HR_ADMIN and HR_OFFICER can create
    if (!hasPermission(session.user.role as any, PERMISSIONS.CONTRACT_CREATE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();

    // Parse dates from strings
    const parsedBody = {
      ...body,
      startDate: body.startDate ? new Date(body.startDate) : undefined,
      endDate: body.endDate ? new Date(body.endDate) : null,
      probationEndDate: body.probationEndDate ? new Date(body.probationEndDate) : null,
    };

    // Validate input
    const validatedData = contractFormSchema.parse(parsedBody);

    // Create contract
    const contract = await createContract(validatedData);

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE",
        entityType: "contract",
        entityId: contract.id,
        employeeId: contract.employeeId,
        newValues: JSON.stringify(contract),
      },
    });

    return NextResponse.json(contract, { status: 201 });
  } catch (error) {
    console.error("Error creating contract:", error);
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
