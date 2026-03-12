import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { IncidentStatus } from "@prisma/client";
import { getIncidentStatusColor, getIncidentStatusLabel } from "@/services/hse-service";

interface IncidentStatusBadgeProps {
  status: IncidentStatus;
  className?: string;
}

export function IncidentStatusBadge({ status, className }: IncidentStatusBadgeProps) {
  return (
    <Badge variant="outline" className={cn(getIncidentStatusColor(status), className)}>
      {getIncidentStatusLabel(status)}
    </Badge>
  );
}
