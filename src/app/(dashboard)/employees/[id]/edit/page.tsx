"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertCircle, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmployeeForm } from "@/components/employees/employee-form";
import { useToast } from "@/hooks/use-toast";
import type { EmployeeFormData, EmployeeWithRelations } from "@/services/employee-service";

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

export default function EditEmployeePage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();

  const [employee, setEmployee] = React.useState<EmployeeWithRelations | null>(null);
  const [referenceData, setReferenceData] = React.useState<ReferenceData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);

  const employeeId = params?.id as string;

  // Fetch employee and reference data
  React.useEffect(() => {
    async function fetchData() {
      if (!employeeId) return;

      setIsLoading(true);
      try {
        const [employeeResponse, referenceResponse] = await Promise.all([
          fetch(`/api/employees/${employeeId}`),
          fetch("/api/employees/reference-data"),
        ]);

        if (!employeeResponse.ok) {
          if (employeeResponse.status === 404) {
            setNotFound(true);
            return;
          }
          throw new Error("Failed to fetch employee");
        }

        if (!referenceResponse.ok) {
          throw new Error("Failed to fetch reference data");
        }

        const [employeeData, referenceDataResult] = await Promise.all([
          employeeResponse.json(),
          referenceResponse.json(),
        ]);

        // Filter out the current employee from managers list
        const filteredManagers = (referenceDataResult.managers || []).filter(
          (mgr: { id: string }) => mgr.id !== employeeId
        );

        setEmployee(employeeData);
        setReferenceData({
          ...referenceDataResult,
          managers: filteredManagers,
        });
      } catch {
        toast({
          title: "Error",
          description: "Failed to load employee data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [employeeId, toast]);

  // Handle form submission
  const handleSubmit = async (data: EmployeeFormData) => {
    const response = await fetch(`/api/employees/${employeeId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to update employee");
    }

    return response.json();
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" disabled>
            <ArrowLeft className="h-4 w-4" />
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

  // Not found state
  if (notFound || !employee) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px]">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <h2 className="mt-4 text-xl font-semibold">Employee not found</h2>
        <p className="text-muted-foreground">
          The employee you&apos;re trying to edit doesn&apos;t exist.
        </p>
        <Button className="mt-4" asChild>
          <Link href="/employees">Back to Employees</Link>
        </Button>
      </div>
    );
  }

  const fullName = `${employee.firstName} ${employee.lastName}`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/employees/${employeeId}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Edit Employee</h1>
          <p className="text-muted-foreground">
            {fullName} ({employee.employeeCode})
          </p>
        </div>
      </div>

      {/* Employee Form */}
      {referenceData && (
        <EmployeeForm
          initialData={employee}
          referenceData={referenceData}
          onSubmit={handleSubmit}
          isEditing={true}
        />
      )}
    </div>
  );
}
