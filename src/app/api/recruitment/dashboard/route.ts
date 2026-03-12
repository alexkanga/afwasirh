import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { 
  getRecruitmentStatistics,
  getPipelineStageData,
  getRecentJobOpenings
} from "@/services/recruitment-service";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, "RECRUITMENT_READ")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [statistics, pipeline, recentOpenings] = await Promise.all([
      getRecruitmentStatistics(),
      getPipelineStageData(),
      getRecentJobOpenings(5),
    ]);

    return NextResponse.json({
      statistics,
      pipeline,
      recentOpenings,
    });
  } catch (error) {
    console.error("Error fetching recruitment dashboard data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
