import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { LeaveRequestStatus } from "@prisma/client";
import { getLeaveStatusColor, getLeaveStatusLabel } from "@/services/leave-service";

interface LeaveStatusBadgeProps {
  status: LeaveRequestStatus;
  className?: string;
}

export function LeaveStatusBadge({ status, className }: LeaveStatusBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "font-medium",
        getLeaveStatusColor(status),
        className
      )}
    >
      {getLeaveStatusLabel(status)}
    </Badge>
  );
}
