"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  MoreHorizontal, 
  Eye, 
  Pencil, 
  Trash2, 
  Mail, 
  Linkedin, 
  FileText 
} from "lucide-react";
import type { CandidateWithRelations } from "@/services/recruitment-service";
import { Skeleton } from "@/components/ui/skeleton";

interface CandidateCardProps {
  candidate: CandidateWithRelations;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function CandidateCard({ candidate, onView, onEdit, onDelete }: CandidateCardProps) {
  const initials = `${candidate.firstName[0]}${candidate.lastName[0]}`.toUpperCase();
  
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-orange-100 text-orange-700">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">
                {candidate.firstName} {candidate.lastName}
              </h3>
              <p className="text-sm text-muted-foreground">{candidate.email}</p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onView}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDelete} className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {candidate.phone && (
            <Badge variant="outline" className="text-xs">
              {candidate.phone}
            </Badge>
          )}
          <Badge variant="secondary">
            {candidate._count?.applications || 0} Application{(candidate._count?.applications || 0) !== 1 ? "s" : ""}
          </Badge>
        </div>
        
        <div className="flex gap-2">
          {candidate.resumeUrl && (
            <Button variant="outline" size="sm" asChild>
              <a href={candidate.resumeUrl} target="_blank" rel="noopener noreferrer">
                <FileText className="mr-1 h-3 w-3" />
                Resume
              </a>
            </Button>
          )}
          {candidate.linkedInUrl && (
            <Button variant="outline" size="sm" asChild>
              <a href={candidate.linkedInUrl} target="_blank" rel="noopener noreferrer">
                <Linkedin className="mr-1 h-3 w-3" />
                LinkedIn
              </a>
            </Button>
          )}
          <Button variant="outline" size="sm" asChild>
            <a href={`mailto:${candidate.email}`}>
              <Mail className="mr-1 h-3 w-3" />
              Email
            </a>
          </Button>
        </div>
        
        {candidate.source && (
          <p className="text-xs text-muted-foreground">
            Source: {candidate.source}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function CandidateCardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-20" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
      </CardContent>
    </Card>
  );
}
