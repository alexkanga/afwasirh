import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { 
  getJobOpenings, 
  createJobOpening, 
  type JobOpeningFormData 
} from "@/services/recruitment-service";
import type { RecruitmentStatus } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, "RECRUITMENT_READ")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") as RecruitmentStatus | undefined;

    const result = await getJobOpenings({
      page,
      pageSize,
      search,
      status: status || undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching job openings:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!hasPermission(session.user.role, "RECRUITMENT_CREATE")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data: JobOpeningFormData = await request.json();
    const jobOpening = await createJobOpening(data);

    return NextResponse.json(jobOpening, { status: 201 });
  } catch (error) {
    console.error("Error creating job opening:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
