import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { 
  getTrainingStats,
  getTrainingByDepartment,
  getTrainingByCategory,
  getUpcomingSessions
} from "@/services/training-service";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!hasPermission(session.user.role as any, PERMISSIONS.TRAINING_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const year = parseInt(searchParams.get("year") || new Date().getFullYear().toString());

    const [stats, byDepartment, byCategory, upcomingSessions] = await Promise.all([
      getTrainingStats(year),
      getTrainingByDepartment(),
      getTrainingByCategory(),
      getUpcomingSessions(10),
    ]);

    return NextResponse.json({
      stats,
      byDepartment,
      byCategory,
      upcomingSessions,
    });
  } catch (error) {
    console.error("Error fetching training stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch training statistics" },
      { status: 500 }
    );
  }
}
