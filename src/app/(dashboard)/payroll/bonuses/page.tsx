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
  Pencil,
  Trash2,
  Gift,
  CalendarIcon,
} from "lucide-react"
import { format } from "date-fns"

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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { toast } from "sonner"

import { BonusForm } from "@/components/payroll/bonus-form"
import { CurrencyBadge } from "@/components/payroll/currency-badge"
import { 
  formatCurrency, 
  getBonusTypeLabel,
  BONUS_TYPES,
  type BonusWithRelations,
  type BonusFormData,
} from "@/services/payroll-service"

export default function BonusesPage() {
  const [bonuses, setBonuses] = React.useState<BonusWithRelations[]>([])
  const [total, setTotal] = React.useState(0)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  const [loading, setLoading] = React.useState(true)
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  
  // Filters
  const [typeFilter, setTypeFilter] = React.useState<string>("all")
  const [dateFrom, setDateFrom] = React.useState<Date | undefined>()
  const [dateTo, setDateTo] = React.useState<Date | undefined>()
  
  // Reference data
  const [employees, setEmployees] = React.useState<any[]>([])
  
  // Dialogs
  const [showForm, setShowForm] = React.useState(false)
  const [editingBonus, setEditingBonus] = React.useState<BonusWithRelations | null>(null)
  const [deletingBonus, setDeletingBonus] = React.useState<BonusWithRelations | null>(null)

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.set("page", page.toString())
      params.set("pageSize", pageSize.toString())
      if (typeFilter !== "all") params.set("type", typeFilter)
      if (dateFrom) params.set("dateFrom", dateFrom.toISOString())
      if (dateTo) params.set("dateTo", dateTo.toISOString())

      const response = await fetch(`/api/payroll/bonuses?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setBonuses(data.bonuses || [])
        setTotal(data.total || 0)
      }
    } catch (error) {
      console.error("Error fetching bonuses:", error)
      toast.error("Failed to load bonuses")
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, typeFilter, dateFrom, dateTo])

  const fetchReferenceData = React.useCallback(async () => {
    try {
      const response = await fetch("/api/payroll/salaries?referenceData=true")
      if (response.ok) {
        const data = await response.json()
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
      if (typeFilter !== "all") params.set("type", typeFilter)

      const response = await fetch(`/api/payroll/bonuses?${params.toString()}`)
      if (response.ok) {
        const csv = await response.text()
        const blob = new Blob([csv], { type: "text/csv" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = "bonuses.csv"
        a.click()
        window.URL.revokeObjectURL(url)
        toast.success("Export completed")
      }
    } catch (error) {
      console.error("Error exporting:", error)
      toast.error("Failed to export data")
    }
  }

  const handleCreateBonus = async (data: BonusFormData) => {
    try {
      const response = await fetch("/api/payroll/bonuses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create bonus")
      }

      toast.success("Bonus created successfully")
      setShowForm(false)
      fetchData()
    } catch (error: any) {
      toast.error(error.message || "Failed to create bonus")
    }
  }

  const handleDeleteBonus = async () => {
    if (!deletingBonus) return

    try {
      const response = await fetch(`/api/payroll/bonuses/${deletingBonus.id}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Failed to delete bonus")

      toast.success("Bonus deleted successfully")
      setDeletingBonus(null)
      fetchData()
    } catch (error) {
      toast.error("Failed to delete bonus")
    }
  }

  // Calculate stats
  const totalAmount = bonuses.reduce((sum, b) => sum + b.amount, 0)
  const uniqueEmployees = new Set(bonuses.map(b => b.employeeId)).size

  const columns: ColumnDef<BonusWithRelations>[] = [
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
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => (
        <Badge variant="outline">{getBonusTypeLabel(row.original.type)}</Badge>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <span className="font-semibold text-green-600">
          {formatCurrency(row.original.amount, row.original.currency)}
        </span>
      ),
    },
    {
      accessorKey: "currency",
      header: "Currency",
      cell: ({ row }) => <CurrencyBadge currency={row.original.currency} />,
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => (
        <span>{new Date(row.original.date).toLocaleDateString()}</span>
      ),
    },
    {
      accessorKey: "reason",
      header: "Reason",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground max-w-[200px] truncate block">
          {row.original.reason || "-"}
        </span>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const bonus = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditingBonus(bonus)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setDeletingBonus(bonus)}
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
    data: bonuses,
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
        title="Bonus Payments"
        description="Manage employee bonuses and incentive payments"
      >
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Bonus
          </Button>
        </div>
      </PageHeader>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Bonuses</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-6 w-24" /> : (
              <div className="text-2xl font-bold text-green-600">{formatCurrency(totalAmount)}</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Record Count</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-6 w-16" /> : <div className="text-2xl font-bold">{total}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Employees Rewarded</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-6 w-16" /> : <div className="text-2xl font-bold">{uniqueEmployees}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Bonus</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-6 w-24" /> : (
              <div className="text-2xl font-bold">
                {formatCurrency(total > 0 ? totalAmount / bonuses.length : 0)}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-4">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Bonus Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {BONUS_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, "PPP") : "From Date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateFrom}
                    onSelect={setDateFrom}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, "PPP") : "To Date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={dateTo}
                    onSelect={setDateTo}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <Button 
              variant="outline" 
              onClick={() => {
                setTypeFilter("all")
                setDateFrom(undefined)
                setDateTo(undefined)
              }}
            >
              Clear Filters
            </Button>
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
                      <div className="flex flex-col items-center gap-2">
                        <Gift className="h-8 w-8 text-muted-foreground" />
                        <span>No bonus records found.</span>
                      </div>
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
      <Dialog open={showForm || !!editingBonus} onOpenChange={(open) => {
        if (!open) {
          setShowForm(false)
          setEditingBonus(null)
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingBonus ? "Edit Bonus" : "Add Bonus Payment"}
            </DialogTitle>
            <DialogDescription>
              {editingBonus 
                ? "Update the bonus details below."
                : "Enter the bonus details for the employee."
              }
            </DialogDescription>
          </DialogHeader>
          <BonusForm
            employees={employees}
            defaultValues={editingBonus ? {
              employeeId: editingBonus.employeeId,
              type: editingBonus.type,
              amount: editingBonus.amount,
              currency: editingBonus.currency,
              date: new Date(editingBonus.date),
              reason: editingBonus.reason || "",
            } : undefined}
            onSubmit={async (data) => {
              if (editingBonus) {
                try {
                  const response = await fetch(`/api/payroll/bonuses/${editingBonus.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                  })
                  if (!response.ok) throw new Error("Failed to update")
                  toast.success("Bonus updated successfully")
                  setEditingBonus(null)
                  fetchData()
                } catch (error) {
                  toast.error("Failed to update bonus")
                }
              } else {
                await handleCreateBonus(data)
              }
            }}
            onCancel={() => {
              setShowForm(false)
              setEditingBonus(null)
            }}
            isEditing={!!editingBonus}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingBonus} onOpenChange={(open) => !open && setDeletingBonus(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Bonus</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this bonus record? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteBonus} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
