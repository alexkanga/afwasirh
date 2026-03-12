"use client";

import * as React from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import {
  ArrowLeft,
  Edit,
  FileText,
  Calendar,
  TrendingUp,
  Folder,
  Mail,
  Phone,
  MapPin,
  User,
  Building,
  Briefcase,
  GraduationCap,
  Globe,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/employees/status-badge";
import { useToast } from "@/hooks/use-toast";
import type { EmployeeWithRelations } from "@/services/employee-service";
import {
  getGenderLabel,
  getEmploymentCategoryLabel,
} from "@/services/employee-service";

// Info Item Component
function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon?: React.ElementType;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      {Icon && <Icon className="h-4 w-4 text-muted-foreground mt-0.5" />}
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-medium">{value || "-"}</p>
      </div>
    </div>
  );
}

// Section Card Component
function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

export default function EmployeeDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [employee, setEmployee] = React.useState<EmployeeWithRelations | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const employeeId = params?.id as string;

  // Fetch employee data
  React.useEffect(() => {
    async function fetchEmployee() {
      if (!employeeId) return;
      
      setIsLoading(true);
      try {
        const response = await fetch(`/api/employees/${employeeId}`);
        if (!response.ok) {
          if (response.status === 404) {
            router.push("/employees");
            return;
          }
          throw new Error("Failed to fetch employee");
        }
        const data = await response.json();
        setEmployee(data);
      } catch {
        toast({
          title: "Error",
          description: "Failed to load employee details",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchEmployee();
  }, [employeeId, router, toast]);

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" disabled>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-[400px]" />
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-[200px]" />
            <Skeleton className="h-[200px]" />
          </div>
        </div>
      </div>
    );
  }

  // Not found state
  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px]">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <h2 className="mt-4 text-xl font-semibold">Employee not found</h2>
        <p className="text-muted-foreground">
          The employee you&apos;re looking for doesn&apos;t exist.
        </p>
        <Button className="mt-4" asChild>
          <Link href="/employees">Back to Employees</Link>
        </Button>
      </div>
    );
  }

  const fullName = `${employee.firstName} ${employee.lastName}`;
  const initials = `${employee.firstName.charAt(0)}${employee.lastName.charAt(0)}`;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/employees">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{fullName}</h1>
            <p className="text-muted-foreground">{employee.employeeCode}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/employees/${employee.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Profile Card */}
        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <Avatar className="h-24 w-24 text-2xl">
                  <AvatarImage src={employee.photoUrl || undefined} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <h2 className="mt-4 text-xl font-semibold">{fullName}</h2>
                <p className="text-sm text-muted-foreground">
                  {employee.position?.title || "No Position"}
                </p>
                <StatusBadge status={employee.status} className="mt-2" />
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                <InfoItem
                  icon={Mail}
                  label="Email"
                  value={employee.email}
                />
                <InfoItem
                  icon={Phone}
                  label="Phone"
                  value={employee.phone}
                />
                <InfoItem
                  icon={Building}
                  label="Department"
                  value={employee.department?.name}
                />
                <InfoItem
                  icon={MapPin}
                  label="Site"
                  value={employee.site?.name}
                />
                <InfoItem
                  icon={User}
                  label="Manager"
                  value={
                    employee.manager
                      ? `${employee.manager.firstName} ${employee.manager.lastName}`
                      : null
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/employees/${employee.id}/contracts`}>
                  <FileText className="mr-2 h-4 w-4" />
                  View Contracts
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/employees/${employee.id}/leave`}>
                  <Calendar className="mr-2 h-4 w-4" />
                  View Leave
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/employees/${employee.id}/performance`}>
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View Performance
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/employees/${employee.id}/documents`}>
                  <Folder className="mr-2 h-4 w-4" />
                  View Documents
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Details Tabs */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="contracts">Contracts</TabsTrigger>
              <TabsTrigger value="leave">Leave</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Personal Information */}
              <SectionCard title="Personal Information">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <InfoItem label="First Name" value={employee.firstName} />
                  <InfoItem label="Last Name" value={employee.lastName} />
                  <InfoItem label="Gender" value={getGenderLabel(employee.gender)} />
                  <InfoItem
                    label="Date of Birth"
                    value={
                      employee.dateOfBirth
                        ? format(new Date(employee.dateOfBirth), "PPP")
                        : null
                    }
                  />
                  <InfoItem label="Nationality" value={employee.nationality} />
                  <InfoItem label="Personal Email" value={employee.personalEmail} />
                </div>
              </SectionCard>

              {/* Professional Information */}
              <SectionCard title="Professional Information">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <InfoItem label="Country" value={employee.country?.name} />
                  <InfoItem label="Site" value={employee.site?.name} />
                  <InfoItem label="Directorate" value={employee.directorate?.name} />
                  <InfoItem label="Department" value={employee.department?.name} />
                  <InfoItem label="Service" value={employee.service?.name} />
                  <InfoItem label="Position" value={employee.position?.title} />
                  <InfoItem label="Grade" value={employee.grade?.name} />
                  <InfoItem
                    label="Manager"
                    value={
                      employee.manager
                        ? `${employee.manager.firstName} ${employee.manager.lastName}`
                        : null
                    }
                  />
                </div>
              </SectionCard>

              {/* Employment Details */}
              <SectionCard title="Employment Details">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <InfoItem
                    label="Employment Category"
                    value={getEmploymentCategoryLabel(employee.employmentCategory)}
                  />
                  <InfoItem
                    label="Hire Date"
                    value={format(new Date(employee.hireDate), "PPP")}
                  />
                  <InfoItem
                    label="Termination Date"
                    value={
                      employee.terminationDate
                        ? format(new Date(employee.terminationDate), "PPP")
                        : null
                    }
                  />
                  <InfoItem
                    label="Status"
                    value={<StatusBadge status={employee.status} />}
                  />
                </div>
              </SectionCard>

              {/* Employee Flags */}
              <SectionCard title="Employee Flags">
                <div className="flex flex-wrap gap-2">
                  {employee.isInternationalStaff && (
                    <Badge variant="secondary">
                      <Globe className="mr-1 h-3 w-3" />
                      International Staff
                    </Badge>
                  )}
                  {employee.isTechnicalStaff && (
                    <Badge variant="secondary">
                      <Briefcase className="mr-1 h-3 w-3" />
                      Technical Staff
                    </Badge>
                  )}
                  {employee.isLeadershipRole && (
                    <Badge variant="secondary">
                      <GraduationCap className="mr-1 h-3 w-3" />
                      Leadership Role
                    </Badge>
                  )}
                  {employee.isCriticalRole && (
                    <Badge variant="secondary">
                      <AlertCircle className="mr-1 h-3 w-3" />
                      Critical Role
                    </Badge>
                  )}
                  {!employee.isInternationalStaff &&
                    !employee.isTechnicalStaff &&
                    !employee.isLeadershipRole &&
                    !employee.isCriticalRole && (
                      <span className="text-sm text-muted-foreground">
                        No special flags
                      </span>
                    )}
                </div>
              </SectionCard>

              {/* Additional Information */}
              <SectionCard title="Additional Information">
                <div className="grid gap-4 sm:grid-cols-2">
                  <InfoItem label="Working Language" value={employee.workingLanguage} />
                  <InfoItem label="Disability Status" value={employee.disabilityStatus} />
                  <InfoItem label="Emergency Contact" value={employee.emergencyContact} />
                  <InfoItem label="Emergency Phone" value={employee.emergencyPhone} />
                  <div className="sm:col-span-2">
                    <p className="text-sm text-muted-foreground">Notes</p>
                    <p className="font-medium">{employee.notes || "-"}</p>
                  </div>
                </div>
              </SectionCard>
            </TabsContent>

            {/* Contracts Tab */}
            <TabsContent value="contracts">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">Contract Management</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Contract details will be available in the Contract Management module.
                    </p>
                    <Button className="mt-4" variant="outline" asChild>
                      <Link href="/contracts">Go to Contracts</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Leave Tab */}
            <TabsContent value="leave">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">Leave Management</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Leave details will be available in the Leave Management module.
                    </p>
                    <Button className="mt-4" variant="outline" asChild>
                      <Link href="/absences">Go to Leave</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <TrendingUp className="h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">Employee History</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      View employee&apos;s career history, promotions, and mobility records.
                    </p>
                    <div className="mt-4 text-xs text-muted-foreground">
                      <p>Created: {format(new Date(employee.createdAt), "PPP")}</p>
                      <p>Last Updated: {format(new Date(employee.updatedAt), "PPP")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
