import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TrainingStatus } from "@prisma/client";
import { 
  getTrainingStatusColor, 
  getTrainingStatusLabel,
  getAttendanceStatusColor,
  getAttendanceStatusLabel 
} from "@/services/training-service";

interface TrainingStatusBadgeProps {
  status: TrainingStatus;
  className?: string;
}

export function TrainingStatusBadge({ status, className }: TrainingStatusBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "font-medium",
        getTrainingStatusColor(status),
        className
      )}
    >
      {getTrainingStatusLabel(status)}
    </Badge>
  );
}

interface AttendanceStatusBadgeProps {
  status: string;
  className?: string;
}

export function AttendanceStatusBadge({ status, className }: AttendanceStatusBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "font-medium",
        getAttendanceStatusColor(status),
        className
      )}
    >
      {getAttendanceStatusLabel(status)}
    </Badge>
  );
}
