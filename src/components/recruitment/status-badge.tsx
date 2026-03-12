import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RecruitmentStatus, ApplicationStatus } from "@prisma/client";
import { 
  getRecruitmentStatusColor, 
  getRecruitmentStatusLabel,
  getApplicationStatusColor,
  getApplicationStatusLabel 
} from "@/services/recruitment-service";

interface JobStatusBadgeProps {
  status: RecruitmentStatus;
  className?: string;
}

export function JobStatusBadge({ status, className }: JobStatusBadgeProps) {
  return (
    <Badge variant="secondary" className={cn(getRecruitmentStatusColor(status), className)}>
      {getRecruitmentStatusLabel(status)}
    </Badge>
  );
}

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus;
  className?: string;
}

export function ApplicationStatusBadge({ status, className }: ApplicationStatusBadgeProps) {
  return (
    <Badge variant="secondary" className={cn(getApplicationStatusColor(status), className)}>
      {getApplicationStatusLabel(status)}
    </Badge>
  );
}
