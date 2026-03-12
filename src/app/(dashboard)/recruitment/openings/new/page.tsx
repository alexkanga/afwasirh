"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { JobOpeningForm } from "@/components/recruitment/job-opening-form";
import { useToast } from "@/hooks/use-toast";
import type { JobOpeningFormData } from "@/services/recruitment-service";

interface Position {
  id: string;
  code: string;
  title: string;
}

export default function NewJobOpeningPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [positions, setPositions] = React.useState<Position[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchReferenceData() {
      try {
        const response = await fetch("/api/recruitment/reference-data");
        if (response.ok) {
          const data = await response.json();
          setPositions(data.positions || []);
        }
      } catch (error) {
        console.error("Error fetching reference data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchReferenceData();
  }, []);

  const handleSubmit = async (data: JobOpeningFormData) => {
    const response = await fetch("/api/recruitment/openings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create job opening");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <button onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </button>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Job Opening</h1>
          <p className="text-muted-foreground">
            Create a new job opening for your organization
          </p>
        </div>
      </div>

      {/* Form */}
      <JobOpeningForm
        positions={positions}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
