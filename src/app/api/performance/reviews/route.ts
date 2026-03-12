import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import {
  getReviews,
  createReview,
  reviewFormSchema,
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
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const employeeId = searchParams.get("employeeId") || undefined;
    const cycleId = searchParams.get("cycleId") || undefined;
    const status = searchParams.get("status") || undefined;
    const rating = searchParams.get("rating") as any || undefined;
    const departmentId = searchParams.get("departmentId") || undefined;
    const reviewerId = searchParams.get("reviewerId") || undefined;
    const managerId = searchParams.get("managerId") || undefined;

    const result = await getReviews({
      page,
      pageSize,
      employeeId,
      cycleId,
      status,
      rating,
      departmentId,
      reviewerId,
      managerId,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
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

    if (!hasPermission(session.user.role as any, "performance:create")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = reviewFormSchema.parse({
      ...body,
      reviewDate: body.reviewDate ? new Date(body.reviewDate) : undefined,
    });

    const review = await createReview(validatedData);

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("Error creating review:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    );
  }
}
