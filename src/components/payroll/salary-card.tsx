"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { CurrencyBadge } from "./currency-badge"
import { formatCurrency, getMonthName } from "@/services/payroll-service"
import type { SalaryRecordWithRelations } from "@/services/payroll-service"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Eye, Pencil, Trash2 } from "lucide-react"

interface SalaryCardProps {
  record: SalaryRecordWithRelations
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
}

export function SalaryCard({ record, onView, onEdit, onDelete }: SalaryCardProps) {
  const employee = record.employee
  const initials = `${employee.firstName[0]}${employee.lastName[0]}`.toUpperCase()

  // Check if salary is within grade range
  const isWithinRange = employee.grade?.minSalary && employee.grade?.maxSalary
    ? record.grossSalary >= employee.grade.minSalary && record.grossSalary <= employee.grade.maxSalary
    : null

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-base">
                {employee.firstName} {employee.lastName}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{employee.employeeCode}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CurrencyBadge currency={record.currency} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onView && (
                  <DropdownMenuItem onClick={onView}>
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                  </DropdownMenuItem>
                )}
                {onEdit && (
                  <DropdownMenuItem onClick={onEdit}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem onClick={onDelete} className="text-red-600">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Period</span>
          <span className="font-medium">{getMonthName(record.month)} {record.year}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Department</span>
          <span>{employee.department?.name || "N/A"}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Position</span>
          <span>{employee.position?.title || "N/A"}</span>
        </div>

        <div className="border-t pt-3 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Base Salary</span>
            <span>{formatCurrency(record.baseSalary, record.currency)}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Gross Salary</span>
            <span className="font-semibold">{formatCurrency(record.grossSalary, record.currency)}</span>
          </div>
          {record.netSalary && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Net Salary</span>
              <span className="font-semibold text-green-600">{formatCurrency(record.netSalary, record.currency)}</span>
            </div>
          )}
        </div>

        {isWithinRange !== null && (
          <div className="pt-2">
            <Badge variant={isWithinRange ? "default" : "destructive"} className="text-xs">
              {isWithinRange ? "Within Grade Range" : "Outside Grade Range"}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function SalaryCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 w-32 bg-muted animate-pulse rounded" />
              <div className="h-3 w-20 bg-muted animate-pulse rounded" />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="h-3 w-20 bg-muted animate-pulse rounded" />
            <div className="h-3 w-24 bg-muted animate-pulse rounded" />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
