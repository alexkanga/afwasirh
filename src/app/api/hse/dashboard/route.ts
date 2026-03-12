import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getHSEStatistics,
  getIncidentTrend,
  getIncidentTypeDistribution,
  getSeverityDistribution,
  getRecentIncidents,
  getHSEReferenceData,
} from "@/services/hse-service";

// GET /api/hse/dashboard - Get HSE dashboard data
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
    const periodStart = searchParams.get("periodStart")
      ? new Date(searchParams.get("periodStart")!)
      : undefined;
    const periodEnd = searchParams.get("periodEnd")
      ? new Date(searchParams.get("periodEnd")!)
      : undefined;

    const [
      statistics,
      incidentTrend,
      typeDistribution,
      severityDistribution,
      recentIncidents,
      referenceData,
    ] = await Promise.all([
      getHSEStatistics(periodStart, periodEnd),
      getIncidentTrend(12),
      getIncidentTypeDistribution(periodStart, periodEnd),
      getSeverityDistribution(periodStart, periodEnd),
      getRecentIncidents(5),
      getHSEReferenceData(),
    ]);

    return NextResponse.json({
      statistics,
      incidentTrend,
      typeDistribution,
      severityDistribution,
      recentIncidents,
      referenceData,
    });
  } catch (error) {
    console.error("Error fetching HSE dashboard data:", error);
    return NextResponse.json(
      { error: "Failed to fetch HSE dashboard data" },
      { status: 500 }
    );
  }
}
