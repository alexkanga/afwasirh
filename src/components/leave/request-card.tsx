"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Clock, MessageSquare, User } from "lucide-react";
import { format } from "date-fns";
import { LeaveStatusBadge } from "./status-badge";
import type { LeaveRequestWithRelations } from "@/services/leave-service";

interface RequestCardProps {
  request: LeaveRequestWithRelations;
  showEmployee?: boolean;
  className?: string;
}

export function RequestCard({ request, showEmployee = true, className }: RequestCardProps) {
  const employee = request.employee;
  const fullName = `${employee.firstName} ${employee.lastName}`;
  const initials = `${employee.firstName.charAt(0)}${employee.lastName.charAt(0)}`;

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {showEmployee && (
              <Avatar className="h-10 w-10">
                <AvatarImage src={employee.photoUrl || undefined} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            )}
            <div>
              {showEmployee && (
                <p className="font-medium">{fullName}</p>
              )}
              <div className="flex items-center gap-2">
                <Badge variant="outline">{request.leaveType.name}</Badge>
                <LeaveStatusBadge status={request.status} />
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">
              {request.days} {request.days === 1 ? 'day' : 'days'}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>
            {format(new Date(request.startDate), "MMM d, yyyy")} - {format(new Date(request.endDate), "MMM d, yyyy")}
          </span>
        </div>
        
        {employee.department && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{employee.department.name}</span>
          </div>
        )}
        
        {request.reason && (
          <div className="flex items-start gap-2 text-sm">
            <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <p className="text-muted-foreground line-clamp-2">{request.reason}</p>
          </div>
        )}
        
        {request.status === "APPROVED" && request.approver && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              Approved by {request.approver.firstName} {request.approver.lastName}
              {request.approvedAt && ` on ${format(new Date(request.approvedAt), "MMM d, yyyy")}`}
            </span>
          </div>
        )}
        
        {request.status === "REJECTED" && request.rejectionReason && (
          <div className="rounded-md bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            <p className="font-medium">Rejection Reason:</p>
            <p>{request.rejectionReason}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface RequestCardSkeletonProps {
  className?: string;
}

export function RequestCardSkeleton({ className }: RequestCardSkeletonProps) {
  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-full bg-muted" />
            <div className="space-y-2">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="flex gap-2">
                <div className="h-5 w-16 animate-pulse rounded bg-muted" />
                <div className="h-5 w-16 animate-pulse rounded bg-muted" />
              </div>
            </div>
          </div>
          <div className="h-4 w-12 animate-pulse rounded bg-muted" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="h-4 w-48 animate-pulse rounded bg-muted" />
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
      </CardContent>
    </Card>
  );
}
