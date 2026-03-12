import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getIncidentById,
  updateIncident,
  deleteIncident,
  incidentFormSchema,
} from "@/services/hse-service";

// GET /api/hse/incidents/[id] - Get single incident
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = session.user.role as string;
    
    if (!hasPermission(userRole as any, PERMISSIONS.HSE_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const incident = await getIncidentById(id);
    
    if (!incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    return NextResponse.json(incident);
  } catch (error) {
    console.error("Error fetching incident:", error);
    return NextResponse.json(
      { error: "Failed to fetch incident" },
      { status: 500 }
    );
  }
}

// PUT /api/hse/incidents/[id] - Update incident
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = session.user.role as string;
    
    if (!hasPermission(userRole as any, PERMISSIONS.HSE_UPDATE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    
    // Parse date strings to Date objects
    const formData = {
      ...body,
      date: body.date ? new Date(body.date) : undefined,
      resolvedAt: body.resolvedAt ? new Date(body.resolvedAt) : null,
    };
    
    const validatedData = incidentFormSchema.partial().parse(formData);
    
    const existingIncident = await getIncidentById(id);
    if (!existingIncident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }
    
    const incident = await updateIncident(id, validatedData);
    
    return NextResponse.json(incident);
  } catch (error) {
    console.error("Error updating incident:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to update incident" },
      { status: 500 }
    );
  }
}

// DELETE /api/hse/incidents/[id] - Delete incident
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = session.user.role as string;
    
    if (!hasPermission(userRole as any, PERMISSIONS.HSE_DELETE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    
    const existingIncident = await getIncidentById(id);
    if (!existingIncident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }
    
    await deleteIncident(id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting incident:", error);
    return NextResponse.json(
      { error: "Failed to delete incident" },
      { status: 500 }
    );
  }
}
