"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ContractForm } from "@/components/contracts/contract-form";
import type { ContractFormData, ContractWithRelations } from "@/services/contract-service";
import { useToast } from "@/hooks/use-toast";

interface ReferenceData {
  contractTypes: {
    id: string;
    code: string;
    name: string;
    description?: string | null;
  }[];
  employees: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
    email: string;
    department?: { id: string; name: string } | null;
  }[];
}

export default function EditContractPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [contract, setContract] = React.useState<ContractWithRelations | null>(null);
  const [referenceData, setReferenceData] = React.useState<ReferenceData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const contractId = params.id as string;

  // Fetch contract and reference data
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [contractRes, refDataRes] = await Promise.all([
          fetch(`/api/contracts/${contractId}`),
          fetch("/api/contracts/reference-data"),
        ]);

        if (!contractRes.ok) throw new Error("Failed to fetch contract");
        if (!refDataRes.ok) throw new Error("Failed to fetch reference data");

        const contractData = await contractRes.json();
        const refData = await refDataRes.json();

        setContract(contractData);
        setReferenceData(refData);
      } catch {
        toast({
          title: "Error",
          description: "Failed to load data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [contractId, toast]);

  // Handle form submission
  const handleSubmit = async (data: ContractFormData) => {
    const response = await fetch(`/api/contracts/${contractId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to update contract");
    }

    return response.json();
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-48" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (!contract || !referenceData) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <p className="text-muted-foreground">
          {!contract ? "Contract not found" : "Failed to load reference data"}
        </p>
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/contracts/${contractId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Contract
          </Link>
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Contract</h1>
        <p className="text-muted-foreground">
          Update contract details for {contract.employee.firstName} {contract.employee.lastName}
        </p>
      </div>

      {/* Contract Form */}
      <ContractForm
        initialData={contract}
        contractTypes={referenceData.contractTypes}
        employees={referenceData.employees}
        onSubmit={handleSubmit}
        isEditing={true}
      />
    </div>
  );
}
