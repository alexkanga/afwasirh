"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Calendar,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { TransferForm } from "@/components/mobility/transfer-form";
import {
  type MobilityWithRelations,
  type TransferListResult,
  type MobilityReferenceData,
  getMobilityTypeLabel,
  getMobilityTypeColor,
} from "@/services/mobility-service";

export default function TransfersPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<TransferListResult | null>(null);
  const [referenceData, setReferenceData] = useState<MobilityReferenceData | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        params.set("page", page.toString());
        params.set("pageSize", "10");
        if (typeFilter !== "all") {
          params.set("type", typeFilter);
        }
        if (departmentFilter !== "all") {
          params.set("departmentId", departmentFilter);
        }

        const [transfersRes, refRes] = await Promise.all([
          fetch(`/api/mobility/transfers?${params.toString()}`),
          fetch("/api/mobility/dashboard"),
        ]);

        const transfersData = await transfersRes.json();
        const refData = await refRes.json();

        setData(transfersData);
        setReferenceData(refData.referenceData);
      } catch (error) {
        console.error("Error fetching transfers:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [page, typeFilter, departmentFilter]);

  const handleCreateTransfer = async (formData: any) => {
    try {
      const response = await fetch("/api/mobility/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to create transfer");

      toast({
        title: "Success",
        description: "Transfer created successfully",
      });
      setShowForm(false);
      // Refresh data
      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("pageSize", "10");
      const res = await fetch(`/api/mobility/transfers?${params.toString()}`);
      setData(await res.json());
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create transfer",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTransfer = async () => {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/mobility/transfers/${deleteId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete transfer");

      toast({
        title: "Success",
        description: "Transfer deleted successfully",
      });
      setDeleteId(null);
      // Refresh data
      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("pageSize", "10");
      const res = await fetch(`/api/mobility/transfers?${params.toString()}`);
      setData(await res.json());
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete transfer",
        variant: "destructive",
      });
    }
  };

  const filteredTransfers = data?.transfers.filter((transfer) => {
    const employee = transfer.employee;
    const searchLower = search.toLowerCase();
    return (
      employee.firstName.toLowerCase().includes(searchLower) ||
      employee.lastName.toLowerCase().includes(searchLower) ||
      employee.employeeCode.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transfers & Mobility</h1>
          <p className="text-muted-foreground">
            Manage employee transfers, lateral moves, and other mobility actions
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Transfer
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by employee name or code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="TRANSFER">Transfer</SelectItem>
                <SelectItem value="PROMOTION">Promotion</SelectItem>
                <SelectItem value="DEMOTION">Demotion</SelectItem>
                <SelectItem value="LATERAL">Lateral Move</SelectItem>
              </SelectContent>
            </Select>
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {referenceData?.departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transfers Table */}
      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
          ) : filteredTransfers && filteredTransfers.length > 0 ? (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Site Change</TableHead>
                    <TableHead>Department Change</TableHead>
                    <TableHead>Effective Date</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransfers.map((transfer) => (
                    <TableRow key={transfer.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {transfer.employee.firstName} {transfer.employee.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {transfer.employee.employeeCode}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getMobilityTypeColor(transfer.type)}>
                          {getMobilityTypeLabel(transfer.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {transfer.previousSite || transfer.newSite ? (
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">
                              {transfer.previousSite?.name || "N/A"}
                            </span>
                            <ArrowRight className="h-4 w-4 text-blue-500" />
                            <span className="font-medium">
                              {transfer.newSite?.name || "N/A"}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">No change</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {transfer.previousDepartment || transfer.newDepartment ? (
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground">
                              {transfer.previousDepartment?.name || "N/A"}
                            </span>
                            <ArrowRight className="h-4 w-4 text-blue-500" />
                            <span className="font-medium">
                              {transfer.newDepartment?.name || "N/A"}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">No change</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {format(new Date(transfer.effectiveDate), "MMM d, yyyy")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => setDeleteId(transfer.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {data && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {((page - 1) * 10) + 1} to {Math.min(page * 10, data.total)} of {data.total} records
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm">
                      Page {page} of {data.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page + 1)}
                      disabled={page >= data.totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No transfers found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Transfer Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Transfer</DialogTitle>
            <DialogDescription>
              Record a new employee transfer or mobility action
            </DialogDescription>
          </DialogHeader>
          <TransferForm
            referenceData={referenceData || undefined}
            onSubmit={handleCreateTransfer}
            onCancel={() => setShowForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Transfer</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this transfer record? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteTransfer}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
