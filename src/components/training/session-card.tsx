"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar, Clock, MapPin, Users, User, MoreVertical, Edit, Trash2, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrainingStatusBadge } from "./status-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SessionWithRelations } from "@/services/training-service";

interface SessionCardProps {
  session: SessionWithRelations;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onRegister?: () => void;
  showRegisterButton?: boolean;
}

export function SessionCard({ 
  session, 
  onView, 
  onEdit, 
  onDelete,
  onRegister,
  showRegisterButton = false
}: SessionCardProps) {
  const isFull = session.maxAttendees && session._count && session._count.attendances >= session.maxAttendees;
  const spotsLeft = session.maxAttendees && session._count 
    ? session.maxAttendees - session._count.attendances 
    : null;

  return (
    <Card className="group relative transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <TrainingStatusBadge status={session.status} className="mb-2" />
            <CardTitle className="text-lg line-clamp-1">
              {session.training.title}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {session.training.code}
            </p>
          </div>
          {(onView || onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onView && (
                  <DropdownMenuItem onClick={onView}>
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                  </DropdownMenuItem>
                )}
                {onEdit && (
                  <DropdownMenuItem onClick={onEdit}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem onClick={onDelete} className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4 flex-shrink-0" />
            <span>
              {format(new Date(session.startDate), "MMM d, yyyy")}
              {session.startDate.getTime() !== session.endDate.getTime() && (
                <> - {format(new Date(session.endDate), "MMM d, yyyy")}</>
              )}
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4 flex-shrink-0" />
            <span>
              {format(new Date(session.startDate), "HH:mm")}
              {" - "}
              {format(new Date(session.endDate), "HH:mm")}
            </span>
          </div>
          
          {session.location && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{session.location}</span>
            </div>
          )}
          
          {session.instructor && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{session.instructor}</span>
            </div>
          )}
          
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4 flex-shrink-0" />
            <span>
              {session._count?.attendances || 0} registered
              {session.maxAttendees && (
                <> / {session.maxAttendees} max</>
              )}
              {spotsLeft !== null && spotsLeft <= 3 && spotsLeft > 0 && (
                <span className="text-amber-600 ml-1">({spotsLeft} spots left)</span>
              )}
            </span>
          </div>
        </div>
        
        {showRegisterButton && onRegister && (
          <div className="mt-4 pt-4 border-t">
            <Button 
              className="w-full" 
              onClick={onRegister}
              disabled={isFull || session.status === "CANCELLED"}
            >
              {isFull ? "Session Full" : "Register"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface SessionCardSkeletonProps {
  count?: number;
}

export function SessionCardSkeleton({ count = 1 }: SessionCardSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="h-5 w-24 bg-muted animate-pulse rounded mb-2" />
                <div className="h-6 w-48 bg-muted animate-pulse rounded" />
                <div className="h-4 w-24 bg-muted animate-pulse rounded mt-1" />
              </div>
              <div className="h-8 w-8 bg-muted animate-pulse rounded" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="h-4 w-40 bg-muted animate-pulse rounded" />
              <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              <div className="h-4 w-32 bg-muted animate-pulse rounded" />
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
