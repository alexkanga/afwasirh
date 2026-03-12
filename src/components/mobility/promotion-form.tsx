"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  promotionFormSchema,
  type PromotionFormData,
  type MobilityReferenceData,
} from "@/services/mobility-service";

interface PromotionFormProps {
  initialData?: Partial<PromotionFormData>;
  referenceData?: MobilityReferenceData;
  onSubmit: (data: PromotionFormData) => Promise<void>;
  onCancel?: () => void;
  isEditing?: boolean;
}

export function PromotionForm({
  initialData,
  referenceData: propReferenceData,
  onSubmit,
  onCancel,
  isEditing = false,
}: PromotionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [referenceData, setReferenceData] = useState<MobilityReferenceData | null>(
    propReferenceData || null
  );
  const [loadingRefData, setLoadingRefData] = useState(!propReferenceData);

  const form = useForm<PromotionFormData>({
    resolver: zodResolver(promotionFormSchema),
    defaultValues: {
      employeeId: initialData?.employeeId || "",
      previousPositionId: initialData?.previousPositionId || "",
      newPositionId: initialData?.newPositionId || "",
      previousGradeId: initialData?.previousGradeId || "",
      newGradeId: initialData?.newGradeId || "",
      previousSalary: initialData?.previousSalary || undefined,
      newSalary: initialData?.newSalary || undefined,
      effectiveDate: initialData?.effectiveDate || new Date(),
      reason: initialData?.reason || "",
    },
  });

  // Load reference data if not provided
  useEffect(() => {
    if (!propReferenceData) {
      setLoadingRefData(true);
      fetch("/api/mobility/dashboard")
        .then((res) => res.json())
        .then((data) => {
          setReferenceData(data.referenceData);
        })
        .catch((error) => console.error("Error loading reference data:", error))
        .finally(() => setLoadingRefData(false));
    }
  }, [propReferenceData]);

  // Auto-fill previous position/grade when employee is selected
  const selectedEmployeeId = form.watch("employeeId");
  useEffect(() => {
    if (selectedEmployeeId && referenceData) {
      const employee = referenceData.employees.find(
        (e) => e.id === selectedEmployeeId
      );
      if (employee) {
        if (employee.positionId) {
          form.setValue("previousPositionId", employee.positionId);
        }
        if (employee.gradeId) {
          form.setValue("previousGradeId", employee.gradeId);
        }
      }
    }
  }, [selectedEmployeeId, referenceData, form]);

  const handleSubmit = async (data: PromotionFormData) => {
    setIsLoading(true);
    try {
      await onSubmit(data);
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingRefData) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {/* Employee Selection */}
        <FormField
          control={form.control}
          name="employeeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Employee</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {referenceData?.employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.firstName} {employee.lastName} ({employee.employeeCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Previous Position (Auto-filled) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="previousPositionId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Previous Position</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  value={field.value}
                  disabled
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Auto-filled" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {referenceData?.positions.map((position) => (
                      <SelectItem key={position.id} value={position.id}>
                        {position.title} ({position.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Auto-filled from employee record</FormDescription>
              </FormItem>
            )}
          />

          {/* New Position */}
          <FormField
            control={form.control}
            name="newPositionId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Position *</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select new position" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {referenceData?.positions.map((position) => (
                      <SelectItem key={position.id} value={position.id}>
                        {position.title} ({position.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Previous Grade (Auto-filled) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="previousGradeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Previous Grade</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  value={field.value}
                  disabled
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Auto-filled" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {referenceData?.grades.map((grade) => (
                      <SelectItem key={grade.id} value={grade.id}>
                        {grade.name} (Level {grade.level})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Auto-filled from employee record</FormDescription>
              </FormItem>
            )}
          />

          {/* New Grade */}
          <FormField
            control={form.control}
            name="newGradeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Grade *</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select new grade" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {referenceData?.grades.map((grade) => (
                      <SelectItem key={grade.id} value={grade.id}>
                        {grade.name} (Level {grade.level})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Salary Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="previousSalary"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Previous Salary</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="0.00"
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="newSalary"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Salary *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="0.00"
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Effective Date */}
        <FormField
          control={form.control}
          name="effectiveDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Effective Date *</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Reason */}
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason *</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter reason for promotion"
                  className="min-h-[80px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex items-center justify-end gap-4">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Update Promotion" : "Create Promotion"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
