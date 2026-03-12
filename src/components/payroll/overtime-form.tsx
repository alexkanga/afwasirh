"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { overtimeFormSchema, type OvertimeFormData, currencyOptions } from "@/services/payroll-service"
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
import { Calendar } from "@/components/ui/calendar"
import { Check, ChevronsUpDown, CalendarIcon, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"

interface EmployeeForSelect {
  id: string
  firstName: string
  lastName: string
  employeeCode: string
  department?: { name: string } | null
}

interface OvertimeFormProps {
  employees: EmployeeForSelect[]
  defaultValues?: Partial<OvertimeFormData>
  onSubmit: (data: OvertimeFormData) => Promise<void>
  onCancel?: () => void
  isEditing?: boolean
}

const RATE_OPTIONS = [
  { value: "1.0", label: "1.0x (Normal)" },
  { value: "1.25", label: "1.25x" },
  { value: "1.5", label: "1.5x (Standard OT)" },
  { value: "2.0", label: "2.0x (Weekend/Holiday)" },
  { value: "2.5", label: "2.5x" },
  { value: "3.0", label: "3.0x (Holiday)" },
]

export function OvertimeForm({ employees, defaultValues, onSubmit, onCancel, isEditing = false }: OvertimeFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [employeeOpen, setEmployeeOpen] = React.useState(false)
  const [dateOpen, setDateOpen] = React.useState(false)

  const form = useForm<OvertimeFormData>({
    resolver: zodResolver(overtimeFormSchema),
    defaultValues: {
      employeeId: defaultValues?.employeeId || "",
      date: defaultValues?.date || new Date(),
      hours: defaultValues?.hours || 1,
      rate: defaultValues?.rate || 1.5,
      amount: defaultValues?.amount || null,
      currency: defaultValues?.currency || "EUR",
      reason: defaultValues?.reason || "",
    },
  })

  const handleSubmit = async (data: OvertimeFormData) => {
    setIsSubmitting(true)
    try {
      await onSubmit(data)
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedEmployee = employees.find(e => e.id === form.watch("employeeId"))
  const hours = form.watch("hours")
  const rate = form.watch("rate")
  const estimatedAmount = hours && rate ? hours * rate * 10 : 0 // Rough estimate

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

      {/* Date */}
      <div className="space-y-2">
        <Label>Date *</Label>
        <Popover open={dateOpen} onOpenChange={setDateOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !form.watch("date") && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {form.watch("date") ? format(form.watch("date"), "PPP") : "Select date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={form.watch("date")}
              onSelect={(date) => {
                if (date) form.setValue("date", date)
                setDateOpen(false)
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Hours and Rate */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Hours *</Label>
          <div className="relative">
            <Input
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              placeholder="Hours"
              {...form.register("hours", { valueAsNumber: true })}
            />
            <Clock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
          {form.formState.errors.hours && (
            <p className="text-sm text-red-500">{form.formState.errors.hours.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label>Rate *</Label>
          <Select
            value={form.watch("rate").toString()}
            onValueChange={(value) => form.setValue("rate", parseFloat(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select rate" />
            </SelectTrigger>
            <SelectContent>
              {RATE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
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
            {currencyOptions.slice(0, 6).map((currency) => (
              <SelectItem key={currency.value} value={currency.value}>
                {currency.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Amount (optional) */}
      <div className="space-y-2">
        <Label>Amount (Optional - will be calculated if not provided)</Label>
        <Input
          type="number"
          step="0.01"
          placeholder="Leave empty to auto-calculate"
          {...form.register("amount", { valueAsNumber: true })}
        />
        <p className="text-xs text-muted-foreground">
          Estimated: {estimatedAmount.toFixed(2)} {form.watch("currency")}
        </p>
      </div>

      {/* Reason */}
      <div className="space-y-2">
        <Label>Reason *</Label>
        <Textarea
          placeholder="Reason for overtime..."
          {...form.register("reason")}
        />
        {form.formState.errors.reason && (
          <p className="text-sm text-red-500">{form.formState.errors.reason.message}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Update Overtime" : "Submit Overtime"}
        </Button>
      </div>
    </form>
  )
}
