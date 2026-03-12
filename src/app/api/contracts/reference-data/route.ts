import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { getAllContractReferenceData } from "@/services/contract-service";

// GET /api/contracts/reference-data - Get all reference data for contract forms
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check permission
    if (!hasPermission(session.user.role as any, PERMISSIONS.CONTRACT_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = await getAllContractReferenceData();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching reference data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
