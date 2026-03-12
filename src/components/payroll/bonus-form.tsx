"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { bonusFormSchema, type BonusFormData, currencyOptions, BONUS_TYPES } from "@/services/payroll-service"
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
import { Check, ChevronsUpDown, CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"

interface EmployeeForSelect {
  id: string
  firstName: string
  lastName: string
  employeeCode: string
  department?: { name: string } | null
}

interface BonusFormProps {
  employees: EmployeeForSelect[]
  defaultValues?: Partial<BonusFormData>
  onSubmit: (data: BonusFormData) => Promise<void>
  onCancel?: () => void
  isEditing?: boolean
}

export function BonusForm({ employees, defaultValues, onSubmit, onCancel, isEditing = false }: BonusFormProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [employeeOpen, setEmployeeOpen] = React.useState(false)
  const [dateOpen, setDateOpen] = React.useState(false)

  const form = useForm<BonusFormData>({
    resolver: zodResolver(bonusFormSchema),
    defaultValues: {
      employeeId: defaultValues?.employeeId || "",
      type: defaultValues?.type || "",
      amount: defaultValues?.amount || 0,
      currency: defaultValues?.currency || "EUR",
      date: defaultValues?.date || new Date(),
      reason: defaultValues?.reason || "",
    },
  })

  const handleSubmit = async (data: BonusFormData) => {
    setIsSubmitting(true)
    try {
      await onSubmit(data)
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedEmployee = employees.find(e => e.id === form.watch("employeeId"))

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

      {/* Bonus Type */}
      <div className="space-y-2">
        <Label>Bonus Type *</Label>
        <Select
          value={form.watch("type")}
          onValueChange={(value) => form.setValue("type", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select bonus type" />
          </SelectTrigger>
          <SelectContent>
            {BONUS_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {form.formState.errors.type && (
          <p className="text-sm text-red-500">{form.formState.errors.type.message}</p>
        )}
      </div>

      {/* Amount and Currency */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 space-y-2">
          <Label>Amount *</Label>
          <Input
            type="number"
            step="0.01"
            placeholder="Enter amount"
            {...form.register("amount", { valueAsNumber: true })}
          />
          {form.formState.errors.amount && (
            <p className="text-sm text-red-500">{form.formState.errors.amount.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label>Currency *</Label>
          <Select
            value={form.watch("currency")}
            onValueChange={(value) => form.setValue("currency", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {currencyOptions.slice(0, 6).map((currency) => (
                <SelectItem key={currency.value} value={currency.value}>
                  {currency.value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Date */}
      <div className="space-y-2">
        <Label>Payment Date *</Label>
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

      {/* Reason */}
      <div className="space-y-2">
        <Label>Reason</Label>
        <Textarea
          placeholder="Reason for bonus..."
          {...form.register("reason")}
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
          {isSubmitting ? "Saving..." : isEditing ? "Update Bonus" : "Add Bonus"}
        </Button>
      </div>
    </form>
  )
}
