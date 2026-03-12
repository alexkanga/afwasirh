"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { format } from "date-fns";
import { 
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  FileText,
  Linkedin,
  Clock,
  CheckCircle,
  XCircle,
  Send,
  MessageSquare
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ApplicationStatusBadge, JobStatusBadge } from "@/components/recruitment/status-badge";
import { useToast } from "@/hooks/use-toast";
import type { ApplicationWithRelations } from "@/services/recruitment-service";
import type { ApplicationStatus } from "@prisma/client";
import { getApplicationStatusLabel } from "@/services/recruitment-service";

const statusTransitions: Record<ApplicationStatus, ApplicationStatus[]> = {
  APPLIED: ["SCREENING", "REJECTED"],
  SCREENING: ["INTERVIEW", "REJECTED"],
  INTERVIEW: ["OFFERED", "REJECTED"],
  OFFERED: ["HIRED", "REJECTED"],
  HIRED: [],
  REJECTED: [],
  WITHDRAWN: [],
};

export default function ApplicationDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const applicationId = params.id as string;

  const [application, setApplication] = React.useState<ApplicationWithRelations | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [statusNote, setStatusNote] = React.useState("");
  const [updating, setUpdating] = React.useState(false);

  React.useEffect(() => {
    async function fetchApplication() {
      try {
        const response = await fetch(`/api/recruitment/applications/${applicationId}`);
        if (response.ok) {
          const data = await response.json();
          setApplication(data);
        } else {
          toast({
            title: "Error",
            description: "Application not found",
            variant: "destructive",
          });
          router.push("/recruitment/applications");
        }
      } catch (error) {
        console.error("Error fetching application:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchApplication();
  }, [applicationId, router, toast]);

  const handleStatusChange = async (newStatus: ApplicationStatus) => {
    setUpdating(true);
    try {
      const response = await fetch(`/api/recruitment/applications/${applicationId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, notes: statusNote }),
      });

      if (response.ok) {
        const updated = await response.json();
        setApplication(updated);
        toast({
          title: "Success",
          description: `Application moved to ${getApplicationStatusLabel(newStatus)}`,
        });
        setStatusNote("");
      } else {
        throw new Error("Failed to update status");
      }
    } catch {
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <ApplicationDetailSkeleton />;
  }

  if (!application) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-muted-foreground">
        <p>Application not found</p>
        <Button variant="link" asChild>
          <Link href="/recruitment/applications">Back to Applications</Link>
        </Button>
      </div>
    );
  }

  const initials = `${application.candidate.firstName[0]}${application.candidate.lastName[0]}`.toUpperCase();
  const availableTransitions = statusTransitions[application.status] || [];

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/recruitment/applications">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">
            {application.candidate.firstName} {application.candidate.lastName}
          </h1>
          <p className="text-muted-foreground">
            Application for {application.jobOpening.title}
          </p>
        </div>
        <ApplicationStatusBadge status={application.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Candidate Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Candidate Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-orange-100 text-orange-700 text-xl">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Name</p>
                      <p className="font-medium">
                        {application.candidate.firstName} {application.candidate.lastName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <a href={`mailto:${application.candidate.email}`} className="font-medium hover:underline">
                        {application.candidate.email}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{application.candidate.phone || "Not provided"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Applied On</p>
                      <p className="font-medium">
                        {format(new Date(application.appliedAt), "PPP")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="flex flex-wrap gap-2">
                {application.candidate.resumeUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={application.candidate.resumeUrl} target="_blank" rel="noopener noreferrer">
                      <FileText className="mr-2 h-4 w-4" />
                      Resume
                    </a>
                  </Button>
                )}
                {application.candidate.linkedInUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={application.candidate.linkedInUrl} target="_blank" rel="noopener noreferrer">
                      <Linkedin className="mr-2 h-4 w-4" />
                      LinkedIn
                    </a>
                  </Button>
                )}
                <Button variant="outline" size="sm" asChild>
                  <a href={`mailto:${application.candidate.email}`}>
                    <Send className="mr-2 h-4 w-4" />
                    Send Email
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Job Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Job Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Position</p>
                  <p className="font-medium">{application.jobOpening.title}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-medium">{application.jobOpening.location || "Not specified"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Salary Range</p>
                  <p className="font-medium">{application.jobOpening.salaryRange || "Not specified"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <JobStatusBadge status="OPEN" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {application.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{application.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Status Change */}
              {availableTransitions.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Move to Stage</label>
                  <div className="flex gap-2">
                    {availableTransitions.map((status) => (
                      <Button
                        key={status}
                        variant={status === "REJECTED" ? "destructive" : "default"}
                        size="sm"
                        onClick={() => handleStatusChange(status)}
                        disabled={updating}
                      >
                        {getApplicationStatusLabel(status)}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Add Note */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Add Note</label>
                <Textarea
                  placeholder="Add a note about this application..."
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="min-h-[100px]"
                />
                <Button size="sm" className="w-full" disabled={!statusNote || updating}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Save Note
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                    <div className="w-px flex-1 bg-border" />
                  </div>
                  <div className="flex-1 pb-4">
                    <p className="font-medium text-sm">Applied</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(application.appliedAt), "PPp")}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                      <Clock className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{getApplicationStatusLabel(application.status)}</p>
                    <p className="text-xs text-muted-foreground">
                      Last updated {format(new Date(application.updatedAt), "PPp")}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ApplicationDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10" />
        <div className="flex-1">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
        <Skeleton className="h-6 w-20" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="space-y-6">
          {[1, 2].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-24" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
