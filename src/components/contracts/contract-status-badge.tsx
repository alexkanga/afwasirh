import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ContractStatus } from "@prisma/client";
import { getContractStatusColor, getContractStatusLabel } from "@/services/contract-service";

interface ContractStatusBadgeProps {
  status: ContractStatus;
  className?: string;
}

export function ContractStatusBadge({ status, className }: ContractStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(getContractStatusColor(status), "font-medium", className)}
    >
      {getContractStatusLabel(status)}
    </Badge>
  );
}
