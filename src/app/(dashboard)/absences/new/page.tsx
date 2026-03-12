"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LeaveRequestForm } from "@/components/leave/leave-request-form";
import { useToast } from "@/hooks/use-toast";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
  department?: { id: string; name: string } | null;
}

interface LeaveType {
  id: string;
  name: string;
  code: string;
  isPaid: boolean;
  maxDaysPerYear: number | null;
}

interface UserData {
  employee: Employee | null;
  employees: Employee[];
  leaveTypes: LeaveType[];
  canRequestForOthers: boolean;
}

export default function NewLeaveRequestPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [data, setData] = React.useState<UserData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  // Fetch initial data
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // Get current user's employee record and leave types
        const [balancesRes, sessionRes] = await Promise.all([
          fetch("/api/leave/balances"),
          fetch("/api/auth/session"),
        ]);

        const balancesData = balancesRes.ok ? await balancesRes.json() : null;
        const sessionData = sessionRes.ok ? await sessionRes.json() : null;

        // Determine if user can request for others (HR)
        const canRequestForOthers = 
          sessionData?.user?.role === "HR_ADMIN" || 
          sessionData?.user?.role === "SUPER_ADMIN" ||
          sessionData?.user?.role === "HR_OFFICER";

        setData({
          employee: balancesData?.employees?.find((e: Employee) => e.id === sessionData?.user?.id) || null,
          employees: balancesData?.employees || [],
          leaveTypes: balancesData?.leaveTypes || [],
          canRequestForOthers,
        });
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({
          title: "Error",
          description: "Failed to load form data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [toast]);

  const handleSuccess = () => {
    toast({
      title: "Success",
      description: "Leave request submitted successfully",
    });
    router.push("/absences");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-24" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/absences">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New Leave Request</h1>
          <p className="text-muted-foreground">
            Submit a new leave request
          </p>
        </div>
      </div>

      {/* Form Card */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Leave Request Details</CardTitle>
          <CardDescription>
            {data?.canRequestForOthers
              ? "Submit a leave request for yourself or another employee"
              : "Fill in the details below to submit your leave request"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LeaveRequestForm
            employees={data?.employees}
            leaveTypes={data?.leaveTypes || []}
            currentEmployeeId={data?.employee?.id}
            canRequestForOthers={data?.canRequestForOthers}
            onSuccess={handleSuccess}
            onCancel={() => router.push("/absences")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
