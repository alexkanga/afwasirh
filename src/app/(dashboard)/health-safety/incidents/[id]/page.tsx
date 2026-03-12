"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  User,
  AlertTriangle,
  Clock,
  FileText,
  CheckCircle,
  Loader2,
  Edit,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SeverityBadge } from "@/components/hse/severity-badge";
import { IncidentStatusBadge } from "@/components/hse/incident-status-badge";
import { useToast } from "@/hooks/use-toast";
import type { IncidentWithRelations } from "@/services/hse-service";

export default function IncidentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [incident, setIncident] = React.useState<IncidentWithRelations | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchIncident = async () => {
      try {
        const response = await fetch(`/api/hse/incidents/${params.id}`);
        if (!response.ok) throw new Error("Failed to fetch incident");
        const data = await response.json();
        setIncident(data);
      } catch (error) {
        console.error("Error fetching incident:", error);
        toast({
          title: "Error",
          description: "Failed to load incident details",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchIncident();
    }
  }, [params.id, toast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <AlertTriangle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Incident Not Found</h2>
        <p className="text-muted-foreground mb-4">
          The incident you&apos;re looking for doesn&apos;t exist.
        </p>
        <Button asChild>
          <Link href="/health-safety/incidents">Back to Incidents</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {incident.incidentType.name}
            </h1>
            <p className="text-muted-foreground">
              Incident ID: {incident.id.slice(0, 8)}...
            </p>
          </div>
        </div>
        <Button asChild>
          <Link href={`/health-safety/incidents/${incident.id}/edit`}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Incident
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Incident Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Date</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(incident.date), "PPPP")}
                    </p>
                  </div>
                </div>
                {incident.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">
                        {incident.location}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Employee</p>
                    <p className="text-sm text-muted-foreground">
                      {incident.employee
                        ? `${incident.employee.firstName} ${incident.employee.lastName} (${incident.employee.employeeCode})`
                        : "Anonymous / Not specified"}
                    </p>
                  </div>
                </div>
                {incident.daysLost > 0 && (
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Days Lost</p>
                      <p className="text-sm text-muted-foreground">
                        {incident.daysLost} work day{incident.daysLost !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              <div>
                <p className="text-sm font-medium mb-2">Description</p>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {incident.description}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Resolution */}
          {(incident.rootCause || incident.correctiveAction || incident.resolvedAt) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Resolution
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {incident.rootCause && (
                  <div>
                    <p className="text-sm font-medium mb-2">Root Cause Analysis</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {incident.rootCause}
                    </p>
                  </div>
                )}
                {incident.correctiveAction && (
                  <div>
                    <p className="text-sm font-medium mb-2">Corrective Action</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {incident.correctiveAction}
                    </p>
                  </div>
                )}
                {incident.resolvedAt && (
                  <div className="pt-2">
                    <Badge variant="outline" className="bg-green-50 text-green-800">
                      Resolved on {format(new Date(incident.resolvedAt), "PP")}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status & Severity */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Classification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <IncidentStatusBadge status={incident.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Severity</span>
                <SeverityBadge severity={incident.severity} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Type</span>
                <span className="text-sm text-muted-foreground">
                  {incident.incidentType.name}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Timestamps */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Created</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(incident.createdAt), "PPp")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Last Updated</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(incident.updatedAt), "PPp")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/health-safety/health-records">
                  <FileText className="mr-2 h-4 w-4" />
                  View Health Records
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/health-safety/prevention">
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  Prevention Actions
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
