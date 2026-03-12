"use client";

import * as React from "react";
import { Clock, MapPin, Users, DollarSign, BookOpen, MoreVertical, Edit, Trash2, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TrainingWithRelations } from "@/services/training-service";

interface TrainingCardProps {
  training: TrainingWithRelations;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function TrainingCard({ training, onView, onEdit, onDelete }: TrainingCardProps) {
  return (
    <Card className="group relative transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="text-xs">
                {training.code}
              </Badge>
              {training.isMandatory && (
                <Badge variant="destructive" className="text-xs">
                  Mandatory
                </Badge>
              )}
            </div>
            <CardTitle className="text-lg line-clamp-1">{training.title}</CardTitle>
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
        {training.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {training.description}
          </p>
        )}
        
        <div className="grid grid-cols-2 gap-2 text-sm">
          {training.category && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="h-4 w-4" />
              <span className="truncate">{training.category.name}</span>
            </div>
          )}
          
          {training.duration && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{training.duration}h</span>
            </div>
          )}
          
          {training.cost && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span>{training.cost.toLocaleString()} {training.currency}</span>
            </div>
          )}
          
          {training.provider && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span className="truncate">{training.provider}</span>
            </div>
          )}
        </div>
        
        {training._count && (
          <div className="mt-4 pt-4 border-t flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {training._count.sessions} session{training._count.sessions !== 1 ? "s" : ""}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface TrainingCardSkeletonProps {
  count?: number;
}

export function TrainingCardSkeleton({ count = 1 }: TrainingCardSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex gap-2 mb-2">
                  <div className="h-5 w-16 bg-muted animate-pulse rounded" />
                  <div className="h-5 w-20 bg-muted animate-pulse rounded" />
                </div>
                <div className="h-6 w-48 bg-muted animate-pulse rounded" />
              </div>
              <div className="h-8 w-8 bg-muted animate-pulse rounded" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="h-4 w-full bg-muted animate-pulse rounded" />
              <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              <div className="h-4 w-16 bg-muted animate-pulse rounded" />
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
