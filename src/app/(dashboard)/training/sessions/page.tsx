"use client";

import * as React from "react";
import { Plus, Search, Filter, X, Calendar, List, LayoutGrid } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SessionCard, SessionCardSkeleton } from "@/components/training/session-card";
import { SessionForm } from "@/components/training/session-form";
import { useToast } from "@/hooks/use-toast";
import { format, startOfMonth, endOfMonth, addMonths, subMonths } from "date-fns";

import type { SessionWithRelations, SessionFormData } from "@/services/training-service";

interface Training {
  id: string;
  title: string;
  code: string;
}

interface SessionsResponse {
  sessions: SessionWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  trainings: Training[];
}

const statusOptions = [
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function TrainingSessionsPage() {
  const { toast } = useToast();
  
  const [data, setData] = React.useState<SessionsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  
  // Filters
  const [status, setStatus] = React.useState<string>("");
  const [trainingId, setTrainingId] = React.useState<string>("");
  
  // Create dialog
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const fetchSessions = React.useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (status) params.set("status", status);
      if (trainingId) params.set("trainingId", trainingId);
      
      const response = await fetch(`/api/training/sessions?${params.toString()}`);
      
      if (!response.ok) throw new Error("Failed to fetch sessions");
      
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      toast({
        title: "Error",
        description: "Failed to load sessions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [status, trainingId, toast]);

  React.useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleCreateSession = async (formData: SessionFormData) => {
    try {
      setIsSubmitting(true);
      
      const response = await fetch("/api/training/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create session");
      }
      
      toast({
        title: "Success",
        description: "Session created successfully",
      });
      
      setIsCreateOpen(false);
      fetchSessions();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create session",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearFilters = () => {
    setStatus("");
    setTrainingId("");
  };

  const hasActiveFilters = status || trainingId;

  // Group sessions by month for calendar view
  const groupedByMonth = React.useMemo(() => {
    if (!data?.sessions) return {};
    
    const groups: Record<string, SessionWithRelations[]> = {};
    
    data.sessions.forEach((session) => {
      const monthKey = format(new Date(session.startDate), "MMMM yyyy");
      if (!groups[monthKey]) {
        groups[monthKey] = [];
      }
      groups[monthKey].push(session);
    });
    
    return groups;
  }, [data?.sessions]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Training Sessions"
        description="Schedule and manage training sessions"
      >
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Session
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-3">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              {statusOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={trainingId} onValueChange={setTrainingId}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Trainings" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Trainings</SelectItem>
              {data?.trainings.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.code} - {t.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Sessions */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <SessionCardSkeleton count={6} />
        </div>
      ) : data?.sessions && data.sessions.length > 0 ? (
        viewMode === "grid" ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onView={() => window.location.href = `/training/sessions/${session.id}`}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedByMonth).map(([month, sessions]) => (
              <div key={month}>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {month}
                </h3>
                <div className="space-y-2">
                  {sessions.map((session) => (
                    <Link
                      key={session.id}
                      href={`/training/sessions/${session.id}`}
                      className="block p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium truncate">
                              {session.training.title}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {session.training.code}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>
                              {format(new Date(session.startDate), "MMM d, yyyy HH:mm")}
                            </span>
                            {session.location && (
                              <span>{session.location}</span>
                            )}
                            <span>{session._count?.attendances || 0} registered</span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            session.status === "SCHEDULED" ? "bg-blue-100 text-blue-800" :
                            session.status === "IN_PROGRESS" ? "bg-amber-100 text-amber-800" :
                            session.status === "COMPLETED" ? "bg-green-100 text-green-800" :
                            "bg-red-100 text-red-800"
                          }`}>
                            {session.status.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No sessions found</p>
          <Button variant="outline" className="mt-4" onClick={() => setIsCreateOpen(true)}>
            Create your first session
          </Button>
        </div>
      )}

      {/* Create Session Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Session</DialogTitle>
            <DialogDescription>
              Schedule a new training session for employees.
            </DialogDescription>
          </DialogHeader>
          
          <SessionForm
            trainings={data?.trainings || []}
            onSubmit={handleCreateSession}
            onCancel={() => setIsCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
