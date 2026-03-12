import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { 
  getCandidates, 
  createCandidate,
  getCandidateByEmail,
  type CandidateFormData 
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

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search") || undefined;

    const result = await getCandidates({
      page,
      pageSize,
      search,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching candidates:", error);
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

    const data: CandidateFormData = await request.json();

    // Check if candidate with this email already exists
    const existingCandidate = await getCandidateByEmail(data.email);
    if (existingCandidate) {
      return NextResponse.json(
        { error: "A candidate with this email already exists" },
        { status: 400 }
      );
    }

    const candidate = await createCandidate(data);

    return NextResponse.json(candidate, { status: 201 });
  } catch (error) {
    console.error("Error creating candidate:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
