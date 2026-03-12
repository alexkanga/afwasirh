"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmployeeForm } from "@/components/employees/employee-form";
import type { EmployeeFormData } from "@/services/employee-service";

interface ReferenceData {
  countries: { id: string; name: string; code: string }[];
  sites: { id: string; name: string; code: string; countryId: string }[];
  directorates: { id: string; name: string; code: string }[];
  departments: { id: string; name: string; code: string; directorateId: string }[];
  services: { id: string; name: string; code: string; departmentId: string }[];
  positions: { id: string; title: string; code: string; gradeId: string }[];
  grades: { id: string; name: string; code: string; level: number }[];
  managers: { id: string; firstName: string; lastName: string; employeeCode: string }[];
}

export default function NewEmployeePage() {
  const router = useRouter();
  const [referenceData, setReferenceData] = React.useState<ReferenceData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  // Fetch reference data
  React.useEffect(() => {
    async function fetchReferenceData() {
      try {
        const response = await fetch("/api/employees/reference-data");
        if (!response.ok) throw new Error("Failed to fetch reference data");
        const data = await response.json();
        setReferenceData(data);
      } catch {
        // Handle error silently
      } finally {
        setIsLoading(false);
      }
    }

    fetchReferenceData();
  }, []);

  // Handle form submission
  const handleSubmit = async (data: EmployeeFormData) => {
    const response = await fetch("/api/employees", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create employee");
    }

    return response.json();
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/employees">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="mt-2 h-4 w-64" />
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/employees">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Employee</h1>
          <p className="text-muted-foreground">
            Create a new employee record
          </p>
        </div>
      </div>

      {/* Employee Form */}
      {referenceData && (
        <EmployeeForm
          referenceData={referenceData}
          onSubmit={handleSubmit}
          isEditing={false}
        />
      )}
    </div>
  );
}
