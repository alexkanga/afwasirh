"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Search, 
  Plus,
  LayoutGrid,
  List,
  Users
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PipelineKanban } from "@/components/recruitment/pipeline-kanban";
import { ApplicationStatusBadge } from "@/components/recruitment/status-badge";
import { useToast } from "@/hooks/use-toast";
import type { 
  ApplicationWithRelations, 
  ApplicationListResult, 
  PipelineStageData 
} from "@/services/recruitment-service";
import type { ApplicationStatus } from "@prisma/client";
import { format } from "date-fns";

export default function ApplicationsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [search, setSearch] = React.useState(searchParams.get("search") || "");
  const [jobOpeningId, setJobOpeningId] = React.useState(searchParams.get("jobOpeningId") || "");
  const [viewMode, setViewMode] = React.useState<"kanban" | "table">("kanban");
  const [data, setData] = React.useState<{
    applications: ApplicationWithRelations[];
    total: number;
    pipeline: PipelineStageData[];
  } | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [selectedApplication, setSelectedApplication] = React.useState<ApplicationWithRelations | null>(null);
  const [showDetailDialog, setShowDetailDialog] = React.useState(false);

  const fetchApplications = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (jobOpeningId) params.append("jobOpeningId", jobOpeningId);
      params.append("pageSize", "100");
      params.append("includePipeline", "true");

      const response = await fetch(`/api/recruitment/applications?${params.toString()}`);
      if (response.ok) {
        const result = await response.json();
        setData(result);
      }
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  }, [search, jobOpeningId]);

  React.useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleStatusChange = async (applicationId: string, newStatus: ApplicationStatus) => {
    try {
      const response = await fetch(`/api/recruitment/applications/${applicationId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Application status updated",
        });
        fetchApplications();
      } else {
        throw new Error("Failed to update status");
      }
    } catch {
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive",
      });
    }
  };

  const handleViewApplication = (applicationId: string) => {
    router.push(`/recruitment/applications/${applicationId}`);
  };

  const applications = data?.applications || [];
  const pipeline = data?.pipeline || [];

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Applications</h1>
          <p className="text-muted-foreground">
            Manage candidate applications through your hiring pipeline
          </p>
        </div>
        <Button onClick={() => setViewMode(viewMode === "kanban" ? "table" : "kanban")} variant="outline">
          {viewMode === "kanban" ? (
            <>
              <List className="mr-2 h-4 w-4" />
              Table View
            </>
          ) : (
            <>
              <LayoutGrid className="mr-2 h-4 w-4" />
              Kanban View
            </>
          )}
        </Button>
      </div>

      {/* Stats Cards */}
      {!loading && pipeline && (
        <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-7">
          {pipeline.map((stage) => (
            <Card key={stage.stage}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{stage.label}</span>
                  <Badge variant="secondary">{stage.count}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search candidates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={jobOpeningId} onValueChange={setJobOpeningId}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="All Job Openings" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Job Openings</SelectItem>
            {/* This would be populated from job openings data */}
          </SelectContent>
        </Select>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="space-y-4">
          {viewMode === "kanban" ? (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="flex-shrink-0 w-72">
                  <CardHeader className="py-3 px-4">
                    <Skeleton className="h-5 w-24" />
                  </CardHeader>
                  <CardContent className="p-2">
                    <div className="space-y-2">
                      {[1, 2, 3].map((j) => (
                        <Skeleton key={j} className="h-20 w-full" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Candidate</TableHead>
                      <TableHead>Position</TableHead>
                      <TableHead>Applied</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      ) : applications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-[400px] text-muted-foreground">
            <Users className="h-12 w-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No applications found</p>
            <p className="text-sm mb-4">
              {search || jobOpeningId 
                ? "Try adjusting your filters" 
                : "Applications will appear here when candidates apply"}
            </p>
          </CardContent>
        </Card>
      ) : viewMode === "kanban" ? (
        <PipelineKanban
          applications={applications}
          stages={pipeline}
          onStatusChange={handleStatusChange}
          onViewApplication={handleViewApplication}
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Candidate</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Applied</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <TableRow key={app.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleViewApplication(app.id)}>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {app.candidate.firstName} {app.candidate.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">{app.candidate.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>{app.jobOpening.title}</TableCell>
                    <TableCell>{app.jobOpening.location || "—"}</TableCell>
                    <TableCell>{format(new Date(app.appliedAt), "MMM d, yyyy")}</TableCell>
                    <TableCell>
                      <ApplicationStatusBadge status={app.status} />
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={(e) => {
                        e.stopPropagation();
                        handleViewApplication(app.id);
                      }}>
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
