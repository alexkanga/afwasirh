"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Calendar, Clock, DollarSign, User, AlertTriangle, FileText } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react";
import { ContractStatusBadge } from "./contract-status-badge";
import type { ContractWithRelations } from "@/services/contract-service";
import { isContractExpiring, getDaysUntilExpiry } from "@/services/contract-service";

interface ContractCardProps {
  contract: ContractWithRelations;
  onDelete?: (id: string) => void;
  showEmployee?: boolean;
}

export function ContractCard({ contract, onDelete, showEmployee = true }: ContractCardProps) {
  const isExpiring = isContractExpiring(contract.endDate, 30);
  const daysUntil = getDaysUntilExpiry(contract.endDate);

  return (
    <Card className={isExpiring ? "border-amber-300 dark:border-amber-700" : ""}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-base font-medium">
              {contract.contractType.name}
            </CardTitle>
            <div className="flex items-center gap-2">
              <ContractStatusBadge status={contract.status} />
              {isExpiring && (
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-700">
                  <AlertTriangle className="mr-1 h-3 w-3" />
                  Expires in {daysUntil} days
                </Badge>
              )}
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/contracts/${contract.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/contracts/${contract.id}/edit`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Link>
              </DropdownMenuItem>
              {onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-600 focus:text-red-600"
                    onClick={() => onDelete(contract.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {showEmployee && (
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <Link
              href={`/employees/${contract.employee.id}`}
              className="font-medium hover:underline"
            >
              {contract.employee.firstName} {contract.employee.lastName}
            </Link>
            <span className="text-muted-foreground">
              ({contract.employee.employeeCode})
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>
              {format(new Date(contract.startDate), "PP")}
              {" - "}
              {contract.endDate ? format(new Date(contract.endDate), "PP") : "Indefinite"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{contract.weeklyHours}h/week ({contract.fte.toFixed(2)} FTE)</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <span>
              {contract.baseSalary.toLocaleString()} {contract.currency}
            </span>
          </div>
          {contract.probationEndDate && (
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span>Probation until {format(new Date(contract.probationEndDate), "PP")}</span>
            </div>
          )}
        </div>

        {contract.employee.department && (
          <div className="pt-2">
            <Badge variant="secondary" className="text-xs">
              {contract.employee.department.name}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
