"use client";

import * as React from "react";
import { format } from "date-fns";
import {
  ArrowUpDown,
  ChevronDown,
  MoreHorizontal,
  Edit,
  TrendingUp,
  AlertCircle,
  CalendarDays,
} from "lucide-react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { BalanceCard, BalanceCardSkeleton } from "@/components/leave/balance-card";
import type { LeaveBalanceWithRelations } from "@/services/leave-service";

// Types
interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
}

interface LeaveType {
  id: string;
  name: string;
  code: string;
}

interface Department {
  id: string;
  name: string;
  code: string;
}

interface BalanceData {
  balances: LeaveBalanceWithRelations[];
  leaveTypes: LeaveType[];
  departments: Department[];
  employees: Employee[];
}

export default function LeaveBalancesPage() {
  const { toast } = useToast();

  // State
  const [data, setData] = React.useState<BalanceData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  // Filter state
  const [year, setYear] = React.useState(new Date().getFullYear());
  const [departmentFilter, setDepartmentFilter] = React.useState("");
  const [leaveTypeFilter, setLeaveTypeFilter] = React.useState("");

  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [selectedBalance, setSelectedBalance] = React.useState<LeaveBalanceWithRelations | null>(null);
  const [editForm, setEditForm] = React.useState({
    entitled: 0,
    used: 0,
    carriedOver: 0,
  });
  const [isSaving, setIsSaving] = React.useState(false);

  // Fetch data
  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("year", year.toString());
      if (departmentFilter) params.set("departmentId", departmentFilter);
      if (leaveTypeFilter) params.set("leaveTypeId", leaveTypeFilter);

      const response = await fetch(`/api/leave/balances?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch balances");
      const result = await response.json();
      setData(result);
    } catch {
      toast({
        title: "Error",
        description: "Failed to fetch leave balances",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [year, departmentFilter, leaveTypeFilter, toast]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open edit dialog
  const openEditDialog = (balance: LeaveBalanceWithRelations) => {
    setSelectedBalance(balance);
    setEditForm({
      entitled: balance.entitled,
      used: balance.used,
      carriedOver: balance.carriedOver,
    });
    setEditDialogOpen(true);
  };

  // Save balance
  const handleSave = async () => {
    if (!selectedBalance) return;

    setIsSaving(true);
    try {
      const response = await fetch(`/api/leave/balances/${selectedBalance.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update balance");
      }

      toast({
        title: "Success",
        description: "Leave balance updated successfully",
      });
      setEditDialogOpen(false);
      fetchData();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update balance",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset filters
  const handleReset = () => {
    setDepartmentFilter("");
    setLeaveTypeFilter("");
  };

  // Calculate stats
  const totalEntitled = data?.balances.reduce((sum, b) => sum + b.entitled, 0) || 0;
  const totalUsed = data?.balances.reduce((sum, b) => sum + b.used, 0) || 0;
  const totalRemaining = data?.balances.reduce((sum, b) => sum + b.remaining, 0) || 0;
  const lowBalances = data?.balances.filter((b) => b.remaining <= 5 && b.remaining > 0).length || 0;
  const exhaustedBalances = data?.balances.filter((b) => b.remaining <= 0).length || 0;

  // Columns definition
  const columns: ColumnDef<LeaveBalanceWithRelations>[] = [
    {
      id: "employee",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4"
        >
          Employee
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const employee = row.original.employee;
        const fullName = `${employee.firstName} ${employee.lastName}`;
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {employee.firstName.charAt(0)}
                {employee.lastName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{fullName}</p>
              <p className="text-xs text-muted-foreground">{employee.employeeCode}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "leaveType",
      header: "Leave Type",
      cell: ({ row }) => {
        const leaveType = row.original.leaveType;
        return <Badge variant="outline">{leaveType.name}</Badge>;
      },
    },
    {
      accessorKey: "entitled",
      header: "Entitled",
      cell: ({ row }) => (
        <span className="font-mono">{row.getValue("entitled")}</span>
      ),
    },
    {
      accessorKey: "used",
      header: "Used",
      cell: ({ row }) => (
        <span className="font-mono text-orange-600">{row.getValue("used")}</span>
      ),
    },
    {
      accessorKey: "carriedOver",
      header: "Carried Over",
      cell: ({ row }) => (
        <span className="font-mono text-blue-600">
          {row.getValue("carriedOver") > 0 ? `+${row.getValue("carriedOver")}` : 0}
        </span>
      ),
    },
    {
      accessorKey: "remaining",
      header: "Remaining",
      cell: ({ row }) => {
        const remaining = row.getValue("remaining") as number;
        const colorClass = remaining <= 0
          ? "text-red-600 bg-red-50"
          : remaining <= 5
            ? "text-amber-600 bg-amber-50"
            : "text-green-600 bg-green-50";
        return (
          <Badge className={`font-mono ${colorClass}`}>
            {remaining}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const balance = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => openEditDialog(balance)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Balance
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: data?.balances || [],
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  if (isLoading && !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Leave Balances</h1>
        <p className="text-muted-foreground">
          View and manage employee leave balances for {year}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Entitled</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEntitled} days</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Used</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{totalUsed} days</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Remaining</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{totalRemaining} days</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Balance</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{lowBalances}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Exhausted</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{exhaustedBalances}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="flex flex-wrap gap-2">
              <Select
                value={year.toString()}
                onValueChange={(value) => setYear(parseInt(value))}
              >
                <SelectTrigger className="h-9 w-[120px]">
                  <SelectValue placeholder="Year" />
                </SelectTrigger>
                <SelectContent>
                  {[2024, 2025, 2026].map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={departmentFilter}
                onValueChange={setDepartmentFilter}
              >
                <SelectTrigger className="h-9 w-[160px]">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Departments</SelectItem>
                  {data?.departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={leaveTypeFilter}
                onValueChange={setLeaveTypeFilter}
              >
                <SelectTrigger className="h-9 w-[160px]">
                  <SelectValue placeholder="Leave Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  {data?.leaveTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {(departmentFilter || leaveTypeFilter) && (
                <Button variant="ghost" size="sm" onClick={handleReset} className="h-9">
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <div className="rounded-md border">
        <div className="flex items-center justify-between p-4">
          <p className="text-sm text-muted-foreground">
            {data ? `${data.balances.length} balance records` : "Loading..."}
          </p>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                Columns <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No leave balances found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Leave Balance</DialogTitle>
            <DialogDescription>
              Update the leave balance for {selectedBalance?.employee?.firstName} {selectedBalance?.employee?.lastName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="entitled">Entitled Days</Label>
                <Input
                  id="entitled"
                  type="number"
                  min="0"
                  step="0.5"
                  value={editForm.entitled}
                  onChange={(e) => setEditForm({ ...editForm, entitled: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label htmlFor="used">Used Days</Label>
                <Input
                  id="used"
                  type="number"
                  min="0"
                  step="0.5"
                  value={editForm.used}
                  onChange={(e) => setEditForm({ ...editForm, used: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="carriedOver">Carried Over Days</Label>
              <Input
                id="carriedOver"
                type="number"
                min="0"
                step="0.5"
                value={editForm.carriedOver}
                onChange={(e) => setEditForm({ ...editForm, carriedOver: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div className="rounded-md bg-muted p-3">
              <p className="text-sm">
                <span className="font-medium">Calculated Remaining: </span>
                <span className="font-mono text-lg">
                  {editForm.entitled - editForm.used + editForm.carriedOver} days
                </span>
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
