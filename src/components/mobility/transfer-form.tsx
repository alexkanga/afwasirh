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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  transferFormSchema,
  type TransferFormData,
  type MobilityReferenceData,
  getMobilityTypeLabel,
} from "@/services/mobility-service";

interface TransferFormProps {
  initialData?: Partial<TransferFormData>;
  referenceData?: MobilityReferenceData;
  onSubmit: (data: TransferFormData) => Promise<void>;
  onCancel?: () => void;
  isEditing?: boolean;
}

export function TransferForm({
  initialData,
  referenceData: propReferenceData,
  onSubmit,
  onCancel,
  isEditing = false,
}: TransferFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [referenceData, setReferenceData] = useState<MobilityReferenceData | null>(
    propReferenceData || null
  );
  const [loadingRefData, setLoadingRefData] = useState(!propReferenceData);

  const form = useForm<TransferFormData>({
    resolver: zodResolver(transferFormSchema),
    defaultValues: {
      employeeId: initialData?.employeeId || "",
      type: initialData?.type || "TRANSFER",
      previousSiteId: initialData?.previousSiteId || "",
      newSiteId: initialData?.newSiteId || "",
      previousDepartmentId: initialData?.previousDepartmentId || "",
      newDepartmentId: initialData?.newDepartmentId || "",
      previousServiceId: initialData?.previousServiceId || "",
      newServiceId: initialData?.newServiceId || "",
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

  // Auto-fill previous site/department/service when employee is selected
  const selectedEmployeeId = form.watch("employeeId");
  useEffect(() => {
    if (selectedEmployeeId && referenceData) {
      const employee = referenceData.employees.find(
        (e) => e.id === selectedEmployeeId
      );
      if (employee) {
        if (employee.siteId) {
          form.setValue("previousSiteId", employee.siteId);
        }
        if (employee.departmentId) {
          form.setValue("previousDepartmentId", employee.departmentId);
        }
        if (employee.serviceId) {
          form.setValue("previousServiceId", employee.serviceId);
        }
      }
    }
  }, [selectedEmployeeId, referenceData, form]);

  const handleSubmit = async (data: TransferFormData) => {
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

        {/* Mobility Type */}
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Type</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="TRANSFER">Transfer</SelectItem>
                  <SelectItem value="PROMOTION">Promotion</SelectItem>
                  <SelectItem value="DEMOTION">Demotion</SelectItem>
                  <SelectItem value="LATERAL">Lateral Move</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Site Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="previousSiteId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Previous Site</FormLabel>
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
                    {referenceData?.sites.map((site) => (
                      <SelectItem key={site.id} value={site.id}>
                        {site.name} ({site.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Auto-filled from employee record</FormDescription>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="newSiteId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Site</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select new site" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {referenceData?.sites.map((site) => (
                      <SelectItem key={site.id} value={site.id}>
                        {site.name} ({site.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Department Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="previousDepartmentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Previous Department</FormLabel>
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
                    {referenceData?.departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name} ({dept.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Auto-filled from employee record</FormDescription>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="newDepartmentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Department *</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select new department" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {referenceData?.departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name} ({dept.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Service Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="previousServiceId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Previous Service</FormLabel>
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
                    {referenceData?.services.map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name} ({service.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>Auto-filled from employee record</FormDescription>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="newServiceId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New Service</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select new service" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {referenceData?.services.map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name} ({service.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                  placeholder="Enter reason for transfer"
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
            {isEditing ? "Update Transfer" : "Create Transfer"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
