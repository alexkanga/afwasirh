"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronDown, User } from "lucide-react";
import type { ApplicationWithRelations, PipelineStageData } from "@/services/recruitment-service";
import { 
  getApplicationStatusColor, 
  getApplicationStatusLabel 
} from "@/services/recruitment-service";
import type { ApplicationStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

interface PipelineKanbanProps {
  applications: ApplicationWithRelations[];
  stages: PipelineStageData[];
  onStatusChange?: (applicationId: string, newStatus: ApplicationStatus) => void;
  onViewApplication?: (applicationId: string) => void;
}

const STAGE_ORDER: ApplicationStatus[] = [
  "APPLIED",
  "SCREENING", 
  "INTERVIEW",
  "OFFERED",
  "HIRED",
  "REJECTED",
];

const STAGE_COLORS: Record<ApplicationStatus, string> = {
  APPLIED: "border-slate-300 dark:border-slate-700",
  SCREENING: "border-amber-300 dark:border-amber-700",
  INTERVIEW: "border-blue-300 dark:border-blue-700",
  OFFERED: "border-purple-300 dark:border-purple-700",
  HIRED: "border-green-300 dark:border-green-700",
  REJECTED: "border-red-300 dark:border-red-700",
  WITHDRAWN: "border-gray-300 dark:border-gray-700",
};

export function PipelineKanban({ 
  applications, 
  stages, 
  onStatusChange, 
  onViewApplication 
}: PipelineKanbanProps) {
  const [selectedApplication, setSelectedApplication] = useState<string | null>(null);

  const getApplicationsByStage = (stage: ApplicationStatus) => {
    return applications.filter(app => app.status === stage);
  };

  const getStageCount = (stage: ApplicationStatus) => {
    const stageData = stages.find(s => s.stage === stage);
    return stageData?.count || getApplicationsByStage(stage).length;
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {STAGE_ORDER.map((stage) => {
        const stageApps = getApplicationsByStage(stage);
        const stageCount = getStageCount(stage);
        
        return (
          <div 
            key={stage} 
            className="flex-shrink-0 w-72"
          >
            <Card className={cn("border-t-4", STAGE_COLORS[stage])}>
              <CardHeader className="py-3 px-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">
                    {getApplicationStatusLabel(stage)}
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs">
                    {stageCount}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-2">
                <ScrollArea className="h-[calc(100vh-380px)] min-h-[400px]">
                  <div className="space-y-2 p-1">
                    {stageApps.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        No candidates
                      </div>
                    ) : (
                      stageApps.map((app) => (
                        <ApplicationCard
                          key={app.id}
                          application={app}
                          isSelected={selectedApplication === app.id}
                          onSelect={() => setSelectedApplication(app.id)}
                          onStatusChange={onStatusChange}
                          onView={onViewApplication}
                        />
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        );
      })}
    </div>
  );
}

interface ApplicationCardProps {
  application: ApplicationWithRelations;
  isSelected: boolean;
  onSelect: () => void;
  onStatusChange?: (applicationId: string, newStatus: ApplicationStatus) => void;
  onView?: (applicationId: string) => void;
}

function ApplicationCard({ 
  application, 
  isSelected, 
  onSelect, 
  onStatusChange,
  onView 
}: ApplicationCardProps) {
  const initials = `${application.candidate.firstName[0]}${application.candidate.lastName[0]}`.toUpperCase();
  
  const availableStatuses = STAGE_ORDER.filter(s => s !== application.status);

  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all hover:shadow-md",
        isSelected && "ring-2 ring-orange-500"
      )}
      onClick={() => {
        onSelect();
        onView?.(application.id);
      }}
    >
      <CardContent className="p-3">
        <div className="flex items-start gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs bg-orange-100 text-orange-700">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">
              {application.candidate.firstName} {application.candidate.lastName}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {application.jobOpening.title}
            </p>
          </div>
        </div>
        
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {application.jobOpening.location || "No location"}
          </span>
          
          {onStatusChange && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                  Move <ChevronDown className="ml-1 h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                {availableStatuses.map((status) => (
                  <DropdownMenuItem
                    key={status}
                    onClick={(e) => {
                      e.stopPropagation();
                      onStatusChange(application.id, status);
                    }}
                  >
                    {getApplicationStatusLabel(status)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
