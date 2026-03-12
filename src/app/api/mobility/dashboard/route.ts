import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import {
  getMobilityStatistics,
  getMobilityReferenceData,
} from "@/services/mobility-service";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!hasPermission(session.user.role as any, "performance:read")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const year = searchParams.get("year") ? parseInt(searchParams.get("year")!) : new Date().getFullYear();

    const [statistics, referenceData] = await Promise.all([
      getMobilityStatistics(year),
      getMobilityReferenceData(),
    ]);

    return NextResponse.json({
      statistics,
      referenceData,
    });
  } catch (error) {
    console.error("Error fetching mobility dashboard:", error);
    return NextResponse.json(
      { error: "Failed to fetch mobility dashboard data" },
      { status: 500 }
    );
  }
}
