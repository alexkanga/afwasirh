import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getPreventionActions,
  createPreventionAction,
  preventionActionFormSchema,
} from "@/services/hse-service";

// GET /api/hse/prevention-actions - List prevention actions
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
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const status = searchParams.get("status") || undefined;
    const category = searchParams.get("category") || undefined;

    const result = await getPreventionActions({
      page,
      pageSize,
      status,
      category,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching prevention actions:", error);
    return NextResponse.json(
      { error: "Failed to fetch prevention actions" },
      { status: 500 }
    );
  }
}

// POST /api/hse/prevention-actions - Create prevention action
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = session.user.role as string;
    
    if (!hasPermission(userRole as any, PERMISSIONS.HSE_CREATE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    
    const formData = {
      ...body,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
    };
    
    const validatedData = preventionActionFormSchema.parse(formData);
    
    const action = await createPreventionAction(validatedData);
    
    return NextResponse.json(action, { status: 201 });
  } catch (error) {
    console.error("Error creating prevention action:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create prevention action" },
      { status: 500 }
    );
  }
}
