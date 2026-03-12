"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { EmployeeWithRelations } from "@/services/employee-service";

interface EmployeeCardProps {
  employee: EmployeeWithRelations;
  onDelete?: (id: string) => void;
}

export function EmployeeCard({ employee, onDelete }: EmployeeCardProps) {
  const initials = `${employee.firstName.charAt(0)}${employee.lastName.charAt(0)}`;
  const fullName = `${employee.firstName} ${employee.lastName}`;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <Link
            href={`/employees/${employee.id}`}
            className="flex items-center gap-3 flex-1 min-w-0"
          >
            <Avatar className="h-12 w-12 flex-shrink-0">
              <AvatarImage src={employee.photoUrl || undefined} alt={fullName} />
              <AvatarFallback className="text-sm font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-medium truncate">{fullName}</p>
              <p className="text-sm text-muted-foreground truncate">
                {employee.employeeCode}
              </p>
              <p className="text-sm text-muted-foreground truncate">
                {employee.position?.title || "No Position"}
              </p>
            </div>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/employees/${employee.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/employees/${employee.id}/edit`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onClick={() => onDelete?.(employee.id)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <StatusBadge status={employee.status} />
          {employee.department && (
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              {employee.department.name}
            </span>
          )}
          {employee.site && (
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              {employee.site.name}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
