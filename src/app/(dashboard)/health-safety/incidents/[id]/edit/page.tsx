"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { IncidentForm } from "@/components/hse/incident-form";
import { useToast } from "@/hooks/use-toast";
import type { IncidentWithRelations } from "@/services/hse-service";

interface ReferenceData {
  incidentTypes: {
    id: string;
    code: string;
    name: string;
    category: string | null;
  }[];
  employees: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  }[];
}

export default function EditIncidentPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [incident, setIncident] = React.useState<IncidentWithRelations | null>(null);
  const [referenceData, setReferenceData] = React.useState<ReferenceData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch incident and reference data in parallel
        const [incidentRes, refRes] = await Promise.all([
          fetch(`/api/hse/incidents/${params.id}`),
          fetch("/api/hse/dashboard"),
        ]);

        if (!incidentRes.ok) throw new Error("Failed to fetch incident");
        if (!refRes.ok) throw new Error("Failed to fetch reference data");

        const incidentData = await incidentRes.json();
        const refData = await refRes.json();

        setIncident(incidentData);
        setReferenceData(refData.referenceData);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({
          title: "Error",
          description: "Failed to load incident data",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchData();
    }
  }, [params.id, toast]);

  const handleSubmit = async (data: any) => {
    const response = await fetch(`/api/hse/incidents/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to update incident");
    }

    return response.json();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!incident || !referenceData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <h2 className="text-xl font-semibold mb-2">Incident Not Found</h2>
        <Button onClick={() => router.push("/health-safety/incidents")}>
          Back to Incidents
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Edit Incident</h1>
          <p className="text-muted-foreground">
            Update incident details and resolution
          </p>
        </div>
      </div>

      <IncidentForm
        initialData={incident}
        referenceData={referenceData}
        onSubmit={handleSubmit}
        isEditing
      />
    </div>
  );
}
