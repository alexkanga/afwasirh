"use client"

import * as React from "react"
import { 
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  ColumnFiltersState,
  getFilteredRowModel,
} from "@tanstack/react-table"
import { 
  Download, 
  Plus, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  FileSpreadsheet,
} from "lucide-react"

import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"

import { SalaryForm } from "@/components/payroll/salary-form"
import { CurrencyBadge } from "@/components/payroll/currency-badge"
import { 
  formatCurrency, 
  getMonthName, 
  type SalaryRecordWithRelations,
  type SalaryRecordFormData,
} from "@/services/payroll-service"

export default function SalaryRecordsPage() {
  const [records, setRecords] = React.useState<SalaryRecordWithRelations[]>([])
  const [total, setTotal] = React.useState(0)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [loading, setLoading] = React.useState(true)
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  
  // Filters
  const [search, setSearch] = React.useState("")
  const [monthFilter, setMonthFilter] = React.useState<string>("all")
  const [yearFilter, setYearFilter] = React.useState<string>(new Date().getFullYear().toString())
  const [departmentFilter, setDepartmentFilter] = React.useState<string>("all")
  
  // Reference data
  const [departments, setDepartments] = React.useState<{ id: string; name: string }[]>([])
  const [employees, setEmployees] = React.useState<any[]>([])
  
  // Dialogs
  const [showForm, setShowForm] = React.useState(false)
  const [editingRecord, setEditingRecord] = React.useState<SalaryRecordWithRelations | null>(null)
  const [deletingRecord, setDeletingRecord] = React.useState<SalaryRecordWithRelations | null>(null)

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.set("page", page.toString())
      params.set("pageSize", pageSize.toString())
      if (search) params.set("search", search)
      if (monthFilter !== "all") params.set("month", monthFilter)
      if (yearFilter) params.set("year", yearFilter)
      if (departmentFilter !== "all") params.set("departmentId", departmentFilter)

      const response = await fetch(`/api/payroll/salaries?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setRecords(data.records || [])
        setTotal(data.total || 0)
      }
    } catch (error) {
      console.error("Error fetching salary records:", error)
      toast.error("Failed to load salary records")
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search, monthFilter, yearFilter, departmentFilter])

  const fetchReferenceData = React.useCallback(async () => {
    try {
      const response = await fetch("/api/payroll/salaries?referenceData=true")
      if (response.ok) {
        const data = await response.json()
        setDepartments(data.departments || [])
        setEmployees(data.employees || [])
      }
    } catch (error) {
      console.error("Error fetching reference data:", error)
    }
  }, [])

  React.useEffect(() => {
    fetchData()
  }, [fetchData])

  React.useEffect(() => {
    fetchReferenceData()
  }, [fetchReferenceData])

  const totalPages = Math.ceil(total / pageSize)

  const handleExportCSV = async () => {
    try {
      const params = new URLSearchParams()
      params.set("export", "csv")
      if (monthFilter !== "all") params.set("month", monthFilter)
      if (yearFilter) params.set("year", yearFilter)
      if (departmentFilter !== "all") params.set("departmentId", departmentFilter)

      const response = await fetch(`/api/payroll/salaries?${params.toString()}`)
      if (response.ok) {
        const csv = await response.text()
        const blob = new Blob([csv], { type: "text/csv" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `salaries-${yearFilter}-${monthFilter}.csv`
        a.click()
        window.URL.revokeObjectURL(url)
        toast.success("Export completed")
      }
    } catch (error) {
      console.error("Error exporting:", error)
      toast.error("Failed to export data")
    }
  }

  const handleCreateRecord = async (data: SalaryRecordFormData) => {
    try {
      const response = await fetch("/api/payroll/salaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create record")
      }

      toast.success("Salary record created successfully")
      setShowForm(false)
      fetchData()
    } catch (error: any) {
      toast.error(error.message || "Failed to create record")
    }
  }

  const handleDeleteRecord = async () => {
    if (!deletingRecord) return

    try {
      const response = await fetch(`/api/payroll/salaries/${deletingRecord.id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete record")

      toast.success("Salary record deleted successfully")
      setDeletingRecord(null)
      fetchData()
    } catch (error) {
      toast.error("Failed to delete record")
    }
  }

  // Generate month options
  const monthOptions = [
    { value: "all", label: "All Months" },
    ...Array.from({ length: 12 }, (_, i) => ({
      value: (i + 1).toString(),
      label: getMonthName(i + 1),
    })),
  ]

  // Generate year options
  const currentYear = new Date().getFullYear()
  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i)

  const columns: ColumnDef<SalaryRecordWithRelations>[] = [
    {
      accessorKey: "employee",
      header: "Employee",
      cell: ({ row }) => {
        const employee = row.original.employee
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {employee.firstName[0]}{employee.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{employee.firstName} {employee.lastName}</p>
              <p className="text-xs text-muted-foreground">{employee.employeeCode}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "employee.department",
      header: "Department",
      cell: ({ row }) => row.original.employee.department?.name || "N/A",
    },
    {
      accessorKey: "month",
      header: "Period",
      cell: ({ row }) => (
        <span>{getMonthName(row.original.month)} {row.original.year}</span>
      ),
    },
    {
      accessorKey: "baseSalary",
      header: "Base Salary",
      cell: ({ row }) => (
        <span>{formatCurrency(row.original.baseSalary, row.original.currency)}</span>
      ),
    },
    {
      accessorKey: "grossSalary",
      header: "Gross Salary",
      cell: ({ row }) => (
        <span className="font-semibold">{formatCurrency(row.original.grossSalary, row.original.currency)}</span>
      ),
    },
    {
      accessorKey: "netSalary",
      header: "Net Salary",
      cell: ({ row }) => (
        <span className="text-green-600 font-medium">
          {row.original.netSalary ? formatCurrency(row.original.netSalary, row.original.currency) : "-"}
        </span>
      ),
    },
    {
      accessorKey: "currency",
      header: "Currency",
      cell: ({ row }) => <CurrencyBadge currency={row.original.currency} />,
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const record = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditingRecord(record)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setDeletingRecord(record)}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const table = useReactTable({
    data: records,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
    },
    manualPagination: true,
    pageCount: totalPages,
  })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Salary Records"
        description="Manage employee salary records and payroll data"
      >
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Record
          </Button>
        </div>
      </PageHeader>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-6 w-16" /> : <div className="text-2xl font-bold">{total}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current Period</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getMonthName(new Date().getMonth() + 1)} {currentYear}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search employees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={monthFilter} onValueChange={setMonthFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                {monthOptions.map((m) => (
                  <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={yearFilter} onValueChange={setYearFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                {yearOptions.map((y) => (
                  <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="pt-6">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {columns.map((_, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-4 w-24" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      No salary records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Rows per page:</span>
              <Select
                value={pageSize.toString()}
                onValueChange={(v) => {
                  setPageSize(parseInt(v))
                  setPage(1)
                }}
              >
                <SelectTrigger className="w-16">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[10, 20, 50, 100].map((s) => (
                    <SelectItem key={s} value={s.toString()}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages || 1}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={showForm || !!editingRecord} onOpenChange={(open) => {
        if (!open) {
          setShowForm(false)
          setEditingRecord(null)
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingRecord ? "Edit Salary Record" : "Add Salary Record"}
            </DialogTitle>
            <DialogDescription>
              {editingRecord 
                ? "Update the salary record details below."
                : "Enter the salary details for the employee."
              }
            </DialogDescription>
          </DialogHeader>
          <SalaryForm
            employees={employees}
            defaultValues={editingRecord ? {
              employeeId: editingRecord.employeeId,
              month: editingRecord.month,
              year: editingRecord.year,
              baseSalary: editingRecord.baseSalary,
              grossSalary: editingRecord.grossSalary,
              netSalary: editingRecord.netSalary,
              currency: editingRecord.currency,
              notes: editingRecord.notes || "",
            } : undefined}
            onSubmit={async (data) => {
              if (editingRecord) {
                // Update existing record
                try {
                  const response = await fetch(`/api/payroll/salaries/${editingRecord.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                  })
                  if (!response.ok) throw new Error("Failed to update")
                  toast.success("Record updated successfully")
                  setEditingRecord(null)
                  fetchData()
                } catch (error) {
                  toast.error("Failed to update record")
                }
              } else {
                await handleCreateRecord(data)
              }
            }}
            onCancel={() => {
              setShowForm(false)
              setEditingRecord(null)
            }}
            isEditing={!!editingRecord}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingRecord} onOpenChange={(open) => !open && setDeletingRecord(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Salary Record</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this salary record? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
