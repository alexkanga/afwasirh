"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { salaryRecordFormSchema, type SalaryRecordFormData, currencyOptions, getMonthName } from "@/services/payroll-service"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Employee } from "@prisma/client"

interface EmployeeForSelect {
  id: string
  firstName: string
  lastName: string
  employeeCode: string
  department?: { name: string } | null
}

interface SalaryFormProps {
  employees: EmployeeForSelect[]
  defaultValues?: Partial<SalaryRecordFormData>
  onSubmit: (data: SalaryRecordFormData) => Promise<void>
  onCancel?: () => void
  isEditing?: boolean
}

export function SalaryForm({ employees, defaultValues, onSubmit, onCancel, isEditing = false }: SalaryFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [employeeOpen, setEmployeeOpen] = React.useState(false)

  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const form = useForm<SalaryRecordFormData>({
    resolver: zodResolver(salaryRecordFormSchema),
    defaultValues: {
      employeeId: defaultValues?.employeeId || "",
      month: defaultValues?.month || currentMonth,
      year: defaultValues?.year || currentYear,
      baseSalary: defaultValues?.baseSalary || 0,
      grossSalary: defaultValues?.grossSalary || 0,
      netSalary: defaultValues?.netSalary || null,
      currency: defaultValues?.currency || "EUR",
      notes: defaultValues?.notes || "",
    },
  })

  const handleSubmit = async (data: SalaryRecordFormData) => {
    setIsSubmitting(true)
    try {
      await onSubmit(data)
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedEmployee = employees.find(e => e.id === form.watch("employeeId"))

  // Generate month options
  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: (i + 1).toString(),
    label: getMonthName(i + 1),
  }))

  // Generate year options (current year - 5 to current year + 1)
  const yearOptions = Array.from({ length: 7 }, (_, i) => currentYear - 5 + i)

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      {/* Employee Selector */}
      <div className="space-y-2">
        <Label>Employee *</Label>
        <Popover open={employeeOpen} onOpenChange={setEmployeeOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={employeeOpen}
              className="w-full justify-between"
            >
              {selectedEmployee
                ? `${selectedEmployee.firstName} ${selectedEmployee.lastName} (${selectedEmployee.employeeCode})`
                : "Select employee..."}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            <Command>
              <CommandInput placeholder="Search employee..." />
              <CommandList>
                <CommandEmpty>No employee found.</CommandEmpty>
                <CommandGroup>
                  {employees.map((employee) => (
                    <CommandItem
                      key={employee.id}
                      value={`${employee.firstName} ${employee.lastName} ${employee.employeeCode}`}
                      onSelect={() => {
                        form.setValue("employeeId", employee.id)
                        setEmployeeOpen(false)
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          form.watch("employeeId") === employee.id ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex flex-col">
                        <span>{employee.firstName} {employee.lastName}</span>
                        <span className="text-xs text-muted-foreground">
                          {employee.employeeCode} • {employee.department?.name || "No Department"}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        {form.formState.errors.employeeId && (
          <p className="text-sm text-red-500">{form.formState.errors.employeeId.message}</p>
        )}
      </div>

      {/* Period Selection */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Month *</Label>
          <Select
            value={form.watch("month").toString()}
            onValueChange={(value) => form.setValue("month", parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select month" />
            </SelectTrigger>
            <SelectContent>
              {monthOptions.map((month) => (
                <SelectItem key={month.value} value={month.value}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Year *</Label>
          <Select
            value={form.watch("year").toString()}
            onValueChange={(value) => form.setValue("year", parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              {yearOptions.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Currency */}
      <div className="space-y-2">
        <Label>Currency *</Label>
        <Select
          value={form.watch("currency")}
          onValueChange={(value) => form.setValue("currency", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select currency" />
          </SelectTrigger>
          <SelectContent>
            {currencyOptions.map((currency) => (
              <SelectItem key={currency.value} value={currency.value}>
                {currency.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Salary Amounts */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Base Salary *</Label>
          <Input
            type="number"
            step="0.01"
            placeholder="Enter base salary"
            {...form.register("baseSalary", { valueAsNumber: true })}
          />
          {form.formState.errors.baseSalary && (
            <p className="text-sm text-red-500">{form.formState.errors.baseSalary.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Gross Salary *</Label>
          <Input
            type="number"
            step="0.01"
            placeholder="Enter gross salary"
            {...form.register("grossSalary", { valueAsNumber: true })}
          />
          {form.formState.errors.grossSalary && (
            <p className="text-sm text-red-500">{form.formState.errors.grossSalary.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Net Salary</Label>
          <Input
            type="number"
            step="0.01"
            placeholder="Enter net salary (optional)"
            {...form.register("netSalary", { valueAsNumber: true })}
          />
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label>Notes</Label>
        <Textarea
          placeholder="Additional notes..."
          {...form.register("notes")}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Update Record" : "Create Record"}
        </Button>
      </div>
    </form>
  )
}
