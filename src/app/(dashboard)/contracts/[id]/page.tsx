"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Clock,
  DollarSign,
  Edit,
  FileText,
  User,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Hourglass,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ContractStatusBadge } from "@/components/contracts/contract-status-badge";
import type { ContractWithRelations } from "@/services/contract-service";
import { isContractExpiring, getDaysUntilExpiry, currencyOptions } from "@/services/contract-service";
import { useToast } from "@/hooks/use-toast";

export default function ContractDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [contract, setContract] = React.useState<ContractWithRelations | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const contractId = params.id as string;

  // Fetch contract
  React.useEffect(() => {
    const fetchContract = async () => {
      try {
        const response = await fetch(`/api/contracts/${contractId}`);
        if (!response.ok) throw new Error("Failed to fetch contract");
        const data = await response.json();
        setContract(data);
      } catch {
        toast({
          title: "Error",
          description: "Failed to load contract",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchContract();
  }, [contractId, toast]);

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-24" />
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <p className="text-muted-foreground">Contract not found</p>
        <Button variant="outline" onClick={() => router.push("/contracts")}>
          Go to Contracts
        </Button>
      </div>
    );
  }

  const isExpiring = isContractExpiring(contract.endDate, 30);
  const daysUntil = getDaysUntilExpiry(contract.endDate);
  const currencyLabel = currencyOptions.find((c) => c.value === contract.currency)?.label || contract.currency;

  // Get status icon
  const getStatusIcon = () => {
    switch (contract.status) {
      case "ACTIVE":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "EXPIRED":
        return <XCircle className="h-5 w-5 text-gray-500" />;
      case "TERMINATED":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "RENEWED":
        return <RefreshCw className="h-5 w-5 text-blue-500" />;
      case "PENDING":
        return <Hourglass className="h-5 w-5 text-yellow-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/contracts">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Contracts
            </Link>
          </Button>
        </div>
        <Button asChild>
          <Link href={`/contracts/${contract.id}/edit`}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Contract
          </Link>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        {getStatusIcon()}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {contract.contractType.name}
          </h1>
          <p className="text-muted-foreground">
            Contract for {contract.employee.firstName} {contract.employee.lastName}
          </p>
        </div>
      </div>

      {/* Alert for expiring contracts */}
      {isExpiring && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20">
          <CardContent className="flex items-center gap-4 pt-6">
            <AlertTriangle className="h-8 w-8 text-amber-500" />
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-400">
                Contract Expiring Soon
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-500">
                This contract expires in {daysUntil} days ({contract.endDate ? format(new Date(contract.endDate), "PPP") : "N/A"})
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Contract Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Employee Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Employee
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Link
                    href={`/employees/${contract.employee.id}`}
                    className="font-medium hover:underline text-lg"
                  >
                    {contract.employee.firstName} {contract.employee.lastName}
                  </Link>
                  <div className="grid gap-2 mt-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Code:</span> {contract.employee.employeeCode}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Email:</span> {contract.employee.email}
                    </div>
                    {contract.employee.department && (
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Department:</span> {contract.employee.department.name}
                      </div>
                    )}
                    {contract.employee.position && (
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Position:</span> {contract.employee.position.title}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contract Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Contract Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Contract Type</p>
                <p className="font-medium">{contract.contractType.name}</p>
                <p className="text-xs text-muted-foreground">Code: {contract.contractType.code}</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Status</p>
                <ContractStatusBadge status={contract.status} />
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Start Date</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">{format(new Date(contract.startDate), "PPP")}</p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">End Date</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">
                    {contract.endDate ? format(new Date(contract.endDate), "PPP") : "Indefinite"}
                  </p>
                </div>
              </div>

              {contract.probationEndDate && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Probation End Date</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">{format(new Date(contract.probationEndDate), "PPP")}</p>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Renewable</p>
                <Badge variant={contract.isRenewable ? "default" : "secondary"}>
                  {contract.isRenewable ? "Yes" : "No"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Work Hours & Compensation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Work Hours & Compensation
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Weekly Hours</p>
                <p className="font-medium text-2xl">{contract.weeklyHours}h</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">FTE (Full-Time Equivalent)</p>
                <p className="font-medium text-2xl font-mono">{contract.fte.toFixed(2)}</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Daily Work Hours</p>
                <p className="font-medium">{contract.workHours}h</p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Base Salary</p>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium text-2xl">
                    {contract.baseSalary.toLocaleString()} {contract.currency}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">{currencyLabel}</p>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {contract.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{contract.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Quick Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/employees/${contract.employee.id}`}>
                  <User className="mr-2 h-4 w-4" />
                  View Employee Profile
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/contracts/${contract.id}/edit`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Contract
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contract Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2" />
                  <div>
                    <p className="font-medium">Contract Started</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(contract.startDate), "PPP")}
                    </p>
                  </div>
                </div>

                {contract.probationEndDate && (
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2" />
                    <div>
                      <p className="font-medium">Probation Ends</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(contract.probationEndDate), "PPP")}
                      </p>
                    </div>
                  </div>
                )}

                {contract.endDate && (
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${isExpiring ? "bg-amber-500" : "bg-gray-300"}`} />
                    <div>
                      <p className="font-medium">Contract Ends</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(contract.endDate), "PPP")}
                      </p>
                      {daysUntil !== null && (
                        <p className="text-xs text-muted-foreground">
                          ({daysUntil > 0 ? `${daysUntil} days remaining` : "Expired"})
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Record Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created</span>
                <span>{format(new Date(contract.createdAt), "PP")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Updated</span>
                <span>{format(new Date(contract.updatedAt), "PP")}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
