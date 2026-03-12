import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getProjectStats } from "@/services/project-service";

export interface ProjectStats {
  totalProjects: number;
  activeProjects: number;
  totalAssignments: number;
  fundedAssignments: number;
  totalBudget: number;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const stats = await getProjectStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("Error fetching project stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch project stats" },
      { status: 500 }
    );
  }
}
