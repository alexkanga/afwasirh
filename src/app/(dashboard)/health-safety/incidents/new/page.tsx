"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { IncidentForm } from "@/components/hse/incident-form";
import { useToast } from "@/hooks/use-toast";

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

export default function NewIncidentPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [referenceData, setReferenceData] = React.useState<ReferenceData | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchReferenceData = async () => {
      try {
        const response = await fetch("/api/hse/dashboard");
        if (!response.ok) throw new Error("Failed to fetch reference data");
        const data = await response.json();
        setReferenceData(data.referenceData);
      } catch (error) {
        console.error("Error fetching reference data:", error);
        toast({
          title: "Error",
          description: "Failed to load form data",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchReferenceData();
  }, [toast]);

  const handleSubmit = async (data: any) => {
    const response = await fetch("/api/hse/incidents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create incident");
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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Report New Incident</h1>
          <p className="text-muted-foreground">
            Create a new safety incident report
          </p>
        </div>
      </div>

      {referenceData && (
        <IncidentForm
          referenceData={referenceData}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
