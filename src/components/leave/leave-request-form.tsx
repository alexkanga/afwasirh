"use client";

import * as React from "react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { leaveRequestSchema, type LeaveRequestFormData, calculateWorkingDays } from "@/services/leave-service";
import { useToast } from "@/hooks/use-toast";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
  department?: { id: string; name: string } | null;
}

interface LeaveType {
  id: string;
  name: string;
  code: string;
  isPaid: boolean;
  maxDaysPerYear: number | null;
}

interface LeaveBalance {
  id: string;
  leaveTypeId: string;
  year: number;
  entitled: number;
  used: number;
  remaining: number;
  carriedOver: number;
}

interface LeaveRequestFormProps {
  employees?: Employee[];
  leaveTypes: LeaveType[];
  currentEmployeeId?: string;
  canRequestForOthers?: boolean;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function LeaveRequestForm({
  employees,
  leaveTypes,
  currentEmployeeId,
  canRequestForOthers = false,
  onSuccess,
  onCancel,
}: LeaveRequestFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [selectedBalance, setSelectedBalance] = React.useState<LeaveBalance | null>(null);
  const [isLoadingBalance, setIsLoadingBalance] = React.useState(false);
  const [calculatedDays, setCalculatedDays] = React.useState<number | null>(null);

  const form = useForm<LeaveRequestFormData>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: {
      employeeId: currentEmployeeId || "",
      leaveTypeId: "",
      startDate: undefined,
      endDate: undefined,
      reason: "",
    },
  });

  const watchEmployeeId = form.watch("employeeId");
  const watchLeaveTypeId = form.watch("leaveTypeId");
  const watchStartDate = form.watch("startDate");
  const watchEndDate = form.watch("endDate");

  // Calculate days when dates change
  React.useEffect(() => {
    if (watchStartDate && watchEndDate) {
      const days = calculateWorkingDays(watchStartDate, watchEndDate);
      setCalculatedDays(days);
    } else {
      setCalculatedDays(null);
    }
  }, [watchStartDate, watchEndDate]);

  // Fetch balance when employee and leave type are selected
  React.useEffect(() => {
    const fetchBalance = async () => {
      if (!watchEmployeeId || !watchLeaveTypeId) {
        setSelectedBalance(null);
        return;
      }

      setIsLoadingBalance(true);
      try {
        const year = watchStartDate?.getFullYear() || new Date().getFullYear();
        const response = await fetch(
          `/api/leave/balances?employeeId=${watchEmployeeId}&leaveTypeId=${watchLeaveTypeId}&year=${year}`
        );
        if (response.ok) {
          const data = await response.json();
          if (data.balances && data.balances.length > 0) {
            setSelectedBalance(data.balances[0]);
          } else {
            setSelectedBalance(null);
          }
        }
      } catch {
        // Silently fail
      } finally {
        setIsLoadingBalance(false);
      }
    };

    fetchBalance();
  }, [watchEmployeeId, watchLeaveTypeId, watchStartDate]);

  const onSubmit = async (data: LeaveRequestFormData) => {
    // Validate balance before submitting
    if (selectedBalance && calculatedDays) {
      if (calculatedDays > selectedBalance.remaining) {
        toast({
          title: "Insufficient Balance",
          description: `You only have ${selectedBalance.remaining} days remaining. Requested: ${calculatedDays} days.`,
          variant: "destructive",
        });
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/leave/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          days: calculatedDays,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create leave request");
      }

      toast({
        title: "Success",
        description: "Leave request submitted successfully",
      });

      form.reset();
      onSuccess?.();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit leave request",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedLeaveType = leaveTypes.find((lt) => lt.id === watchLeaveTypeId);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Employee Selector (only if can request for others) */}
        {canRequestForOthers && employees && (
          <FormField
            control={form.control}
            name="employeeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Employee</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {employees.map((employee) => (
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
        )}

        {/* Leave Type */}
        <FormField
          control={form.control}
          name="leaveTypeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Leave Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {leaveTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      <div className="flex items-center gap-2">
                        {type.name}
                        {type.isPaid ? (
                          <Badge variant="outline" className="text-xs">Paid</Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs">Unpaid</Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedLeaveType?.maxDaysPerYear && (
                <FormDescription>
                  Maximum {selectedLeaveType.maxDaysPerYear} days per year
                </FormDescription>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Balance Display */}
        {watchLeaveTypeId && watchEmployeeId && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingBalance ? (
                <div className="space-y-2">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ) : selectedBalance ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold">{selectedBalance.entitled}</p>
                      <p className="text-xs text-muted-foreground">Entitled</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-orange-600">{selectedBalance.used}</p>
                      <p className="text-xs text-muted-foreground">Used</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-emerald-600">{selectedBalance.remaining}</p>
                      <p className="text-xs text-muted-foreground">Remaining</p>
                    </div>
                  </div>
                  {selectedBalance.carriedOver > 0 && (
                    <p className="text-xs text-muted-foreground text-center">
                      +{selectedBalance.carriedOver} days carried over
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No balance found for this leave type. Please contact HR.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Date Range */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Start Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>End Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date < new Date(new Date().setHours(0, 0, 0, 0)) ||
                        (watchStartDate && date < watchStartDate)
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Calculated Days */}
        {calculatedDays !== null && (
          <Card className="bg-muted/50">
            <CardContent className="py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Calculated Working Days:</span>
                <span className="text-lg font-bold">{calculatedDays} days</span>
              </div>
              {selectedBalance && calculatedDays > selectedBalance.remaining && (
                <p className="text-xs text-red-600 mt-1">
                  Warning: This exceeds your remaining balance ({selectedBalance.remaining} days)
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Reason */}
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter reason for leave request..."
                  className="resize-none"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex justify-end gap-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Request
          </Button>
        </div>
      </form>
    </Form>
  );
}
