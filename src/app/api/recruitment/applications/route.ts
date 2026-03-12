import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { 
  getApplications, 
  createApplication,
  getPipelineStageData,
  type ApplicationFormData 
} from "@/services/recruitment-service";
import type { ApplicationStatus } from "@prisma/client";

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
    const pageSize = parseInt(searchParams.get("pageSize") || "50");
    const jobOpeningId = searchParams.get("jobOpeningId") || undefined;
    const status = searchParams.get("status") as ApplicationStatus | undefined;
    const search = searchParams.get("search") || undefined;
    const includePipeline = searchParams.get("includePipeline") === "true";

    const [result, pipeline] = await Promise.all([
      getApplications({
        page,
        pageSize,
        jobOpeningId,
        status,
        search,
      }),
      includePipeline ? getPipelineStageData() : null,
    ]);

    return NextResponse.json({
      ...result,
      pipeline,
    });
  } catch (error) {
    console.error("Error fetching applications:", error);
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

    const data: ApplicationFormData = await request.json();
    const application = await createApplication(data);

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error("Error creating application:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
