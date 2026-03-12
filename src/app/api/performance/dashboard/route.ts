import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import {
  getPerformanceStatistics,
  getPerformanceReferenceData,
} from "@/services/performance-service";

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
    const cycleId = searchParams.get("cycleId") || undefined;

    const [statistics, referenceData] = await Promise.all([
      getPerformanceStatistics(cycleId),
      getPerformanceReferenceData(),
    ]);

    return NextResponse.json({
      statistics,
      referenceData,
    });
  } catch (error) {
    console.error("Error fetching performance dashboard:", error);
    return NextResponse.json(
      { error: "Failed to fetch performance dashboard data" },
      { status: 500 }
    );
  }
}
