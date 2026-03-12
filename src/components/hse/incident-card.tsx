"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar, MapPin, User, AlertTriangle, Clock } from "lucide-react";
import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SeverityBadge } from "./severity-badge";
import { IncidentStatusBadge } from "./incident-status-badge";
import type { IncidentWithRelations } from "@/services/hse-service";
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react";

interface IncidentCardProps {
  incident: IncidentWithRelations;
  onDelete?: (id: string) => void;
}

export function IncidentCard({ incident, onDelete }: IncidentCardProps) {
  const employeeName = incident.employee
    ? `${incident.employee.firstName} ${incident.employee.lastName}`
    : "Anonymous";

  const employeeInitials = incident.employee
    ? `${incident.employee.firstName[0]}${incident.employee.lastName[0]}`
    : "?";

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-muted text-muted-foreground">
                {employeeInitials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-base font-semibold">
                {incident.incidentType.name}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{employeeName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <SeverityBadge severity={incident.severity} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/health-safety/incidents/${incident.id}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/health-safety/incidents/${incident.id}/edit`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Link>
                </DropdownMenuItem>
                {onDelete && (
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={() => onDelete(incident.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm line-clamp-2">{incident.description}</p>
        
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            <span>{format(new Date(incident.date), "MMM d, yyyy")}</span>
          </div>
          {incident.location && (
            <div className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              <span>{incident.location}</span>
            </div>
          )}
          {incident.daysLost > 0 && (
            <div className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              <span>{incident.daysLost} days lost</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          <IncidentStatusBadge status={incident.status} />
          {incident.severity === "CRITICAL" && (
            <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs font-medium">Critical</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
