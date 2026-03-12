import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import {
  getIncidents,
  createIncident,
  getHSEReferenceData,
  incidentFormSchema,
} from "@/services/hse-service";
import type { IncidentStatus, IncidentSeverity } from "@prisma/client";

// GET /api/hse/incidents - List incidents
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = session.user.role as string;
    
    // Check if user has permission to read HSE data
    if (!hasPermission(userRole as any, PERMISSIONS.HSE_READ)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") as IncidentStatus | undefined;
    const severity = searchParams.get("severity") as IncidentSeverity | undefined;
    const incidentTypeId = searchParams.get("incidentTypeId") || undefined;
    const siteId = searchParams.get("siteId") || undefined;
    const dateFrom = searchParams.get("dateFrom") 
      ? new Date(searchParams.get("dateFrom")!) 
      : undefined;
    const dateTo = searchParams.get("dateTo") 
      ? new Date(searchParams.get("dateTo")!) 
      : undefined;

    const result = await getIncidents({
      page,
      pageSize,
      search,
      status,
      severity,
      incidentTypeId,
      siteId,
      dateFrom,
      dateTo,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching incidents:", error);
    return NextResponse.json(
      { error: "Failed to fetch incidents" },
      { status: 500 }
    );
  }
}

// POST /api/hse/incidents - Create incident
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = session.user.role as string;
    
    // Check if user has permission to create HSE data
    if (!hasPermission(userRole as any, PERMISSIONS.HSE_CREATE)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    
    // Parse date strings to Date objects
    const formData = {
      ...body,
      date: new Date(body.date),
      resolvedAt: body.resolvedAt ? new Date(body.resolvedAt) : null,
    };
    
    const validatedData = incidentFormSchema.parse(formData);
    
    const incident = await createIncident(validatedData);
    
    // Log the action
    await fetch("/api/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_INCIDENT",
        entityType: "SafetyIncident",
        entityId: incident.id,
        newValues: JSON.stringify(incident),
      }),
    });

    return NextResponse.json(incident, { status: 201 });
  } catch (error) {
    console.error("Error creating incident:", error);
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to create incident" },
      { status: 500 }
    );
  }
}
