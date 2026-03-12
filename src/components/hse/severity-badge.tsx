import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { IncidentSeverity } from "@prisma/client";
import { getSeverityColor, getSeverityLabel } from "@/services/hse-service";

interface SeverityBadgeProps {
  severity: IncidentSeverity;
  className?: string;
}

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  return (
    <Badge variant="outline" className={cn(getSeverityColor(severity), className)}>
      {getSeverityLabel(severity)}
    </Badge>
  );
}
