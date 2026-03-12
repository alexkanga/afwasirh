"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  User,
  Users,
  CheckCircle,
  XCircle,
  Award,
  Edit,
  Loader2,
  Plus,
  Trash2,
  ExternalLink,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrainingStatusBadge } from "@/components/training/status-badge";
import { useToast } from "@/hooks/use-toast";

import type { SessionWithRelations, AttendanceWithRelations } from "@/services/training-service";

interface SessionData {
  session: SessionWithRelations;
  attendances: AttendanceWithRelations[];
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
}

export default function SessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const sessionId = params.id as string;

  const [data, setData] = React.useState<SessionData | null>(null);
  const [loading, setLoading] = React.useState(true);
  
  // Add employee dialog
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = React.useState(false);
  const [employees, setEmployees] = React.useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = React.useState("");
  const [isAddingEmployee, setIsAddingEmployee] = React.useState(false);
  
  // Certificate dialog
  const [certificateDialog, setCertificateDialog] = React.useState<{
    attendanceId: string;
    employeeName: string;
    currentUrl?: string;
  } | null>(null);
  const [certificateUrl, setCertificateUrl] = React.useState("");
  const [isSavingCertificate, setIsSavingCertificate] = React.useState(false);
  
  // Delete confirmation
  const [deleteAttendance, setDeleteAttendance] = React.useState<AttendanceWithRelations | null>(null);

  const fetchSession = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/training/sessions/${sessionId}`);
      
      if (!response.ok) throw new Error("Failed to fetch session");
      
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Error fetching session:", error);
      toast({
        title: "Error",
        description: "Failed to load session details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [sessionId, toast]);

  React.useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const fetchEmployees = async () => {
    try {
      const response = await fetch("/api/employees?pageSize=1000");
      if (response.ok) {
        const result = await response.json();
        setEmployees(result.employees);
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const handleAddEmployee = async () => {
    if (!selectedEmployeeId) {
      toast({
        title: "Error",
        description: "Please select an employee",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsAddingEmployee(true);
      
      const response = await fetch("/api/training/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployeeId,
          sessionId,
        }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to register employee");
      }
      
      toast({
        title: "Success",
        description: "Employee registered successfully",
      });
      
      setIsAddEmployeeOpen(false);
      setSelectedEmployeeId("");
      fetchSession();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to register employee",
        variant: "destructive",
      });
    } finally {
      setIsAddingEmployee(false);
    }
  };

  const handleUpdateAttendance = async (
    attendanceId: string, 
    updates: { status?: string; completed?: boolean }
  ) => {
    try {
      const response = await fetch(`/api/training/attendance/${attendanceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) throw new Error("Failed to update attendance");
      
      fetchSession();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update attendance",
        variant: "destructive",
      });
    }
  };

  const handleSaveCertificate = async () => {
    if (!certificateDialog) return;
    
    try {
      setIsSavingCertificate(true);
      
      const response = await fetch(`/api/training/attendance/${certificateDialog.attendanceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateUrl: certificateUrl || null,
          completed: !!certificateUrl,
        }),
      });
      
      if (!response.ok) throw new Error("Failed to save certificate");
      
      toast({
        title: "Success",
        description: "Certificate saved successfully",
      });
      
      setCertificateDialog(null);
      setCertificateUrl("");
      fetchSession();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save certificate",
        variant: "destructive",
      });
    } finally {
      setIsSavingCertificate(false);
    }
  };

  const handleDeleteAttendance = async () => {
    if (!deleteAttendance) return;
    
    try {
      const response = await fetch(`/api/training/attendance/${deleteAttendance.id}`, {
        method: "DELETE",
      });
      
      if (!response.ok) throw new Error("Failed to remove attendance");
      
      toast({
        title: "Success",
        description: "Employee removed from session",
      });
      
      setDeleteAttendance(null);
      fetchSession();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove employee",
        variant: "destructive",
      });
    }
  };

  // Calculate stats
  const stats = React.useMemo(() => {
    if (!data?.attendances) return { total: 0, present: 0, absent: 0, completed: 0 };
    
    return {
      total: data.attendances.length,
      present: data.attendances.filter(a => a.status === "PRESENT").length,
      absent: data.attendances.filter(a => a.status === "ABSENT").length,
      completed: data.attendances.filter(a => a.completed).length,
    };
  }, [data?.attendances]);

  // Get employee initials for avatar
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Session not found</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  const { session, attendances } = data;
  const spotsLeft = session.maxAttendees 
    ? session.maxAttendees - attendances.length 
    : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {session.training.title}
            </h1>
            <p className="text-muted-foreground">{session.training.code}</p>
          </div>
        </div>
        <TrainingStatusBadge status={session.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Session Details */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Session Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">
                    {format(new Date(session.startDate), "EEEE, MMMM d, yyyy")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(session.startDate), "HH:mm")} - {format(new Date(session.endDate), "HH:mm")}
                  </p>
                </div>
              </div>
              
              {session.location && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{session.location}</span>
                </div>
              )}
              
              {session.instructor && (
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{session.instructor}</span>
                </div>
              )}
              
              <div className="flex items-center gap-3">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>
                  {attendances.length} registered
                  {session.maxAttendees && ` / ${session.maxAttendees} max`}
                </span>
              </div>
              
              {session.training.duration && (
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{session.training.duration} hours</span>
                </div>
              )}
              
              {session.training.cost && (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">Cost per participant:</span>
                  <span>{session.training.cost.toLocaleString()} {session.training.currency}</span>
                </div>
              )}
              
              {session.training.provider && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground">Provider</p>
                  <p className="font-medium">{session.training.provider}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Attendance Stats */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Attendance Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Attendance Rate</span>
                    <span>{stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0}%</span>
                  </div>
                  <Progress value={stats.total > 0 ? (stats.present / stats.total) * 100 : 0} className="h-2" />
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>{stats.present} Present</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span>{stats.absent} Absent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-amber-500" />
                    <span>{stats.completed} Completed</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Attendees List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Registered Employees</CardTitle>
                <CardDescription>
                  Manage attendance and certificates
                </CardDescription>
              </div>
              <Button 
                size="sm"
                onClick={() => { fetchEmployees(); setIsAddEmployeeOpen(true); }}
                disabled={spotsLeft !== null && spotsLeft <= 0}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Employee
              </Button>
            </CardHeader>
            <CardContent>
              {attendances.length > 0 ? (
                <div className="space-y-2">
                  {attendances.map((attendance) => (
                    <div
                      key={attendance.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {getInitials(attendance.employee.firstName, attendance.employee.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">
                            {attendance.employee.firstName} {attendance.employee.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {attendance.employee.employeeCode}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {/* Attendance Status */}
                        <Select
                          value={attendance.status}
                          onValueChange={(value) => handleUpdateAttendance(attendance.id, { status: value })}
                        >
                          <SelectTrigger className="w-[120px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="REGISTERED">Registered</SelectItem>
                            <SelectItem value="PRESENT">Present</SelectItem>
                            <SelectItem value="ABSENT">Absent</SelectItem>
                          </SelectContent>
                        </Select>
                        
                        {/* Completion Toggle */}
                        <Button
                          variant={attendance.completed ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleUpdateAttendance(attendance.id, { completed: !attendance.completed })}
                        >
                          {attendance.completed ? (
                            <>
                              <CheckCircle className="mr-1 h-3 w-3" />
                              Completed
                            </>
                          ) : (
                            "Mark Complete"
                          )}
                        </Button>
                        
                        {/* Certificate */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setCertificateDialog({
                              attendanceId: attendance.id,
                              employeeName: `${attendance.employee.firstName} ${attendance.employee.lastName}`,
                              currentUrl: attendance.certificateUrl || undefined,
                            });
                            setCertificateUrl(attendance.certificateUrl || "");
                          }}
                        >
                          <Award className="h-4 w-4" />
                        </Button>
                        
                        {/* Remove */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          onClick={() => setDeleteAttendance(attendance)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No employees registered yet</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => { fetchEmployees(); setIsAddEmployeeOpen(true); }}
                  >
                    Add first participant
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Employee Dialog */}
      <Dialog open={isAddEmployeeOpen} onOpenChange={setIsAddEmployeeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Employee to Session</DialogTitle>
            <DialogDescription>
              Register an employee for this training session.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Label htmlFor="employee">Select Employee</Label>
            <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Choose an employee" />
              </SelectTrigger>
              <SelectContent>
                {employees
                  .filter(emp => !attendances.some(a => a.employeeId === emp.id))
                  .map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.employeeCode} - {emp.firstName} {emp.lastName}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddEmployeeOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddEmployee} disabled={isAddingEmployee}>
              {isAddingEmployee ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Certificate Dialog */}
      <Dialog open={!!certificateDialog} onOpenChange={() => setCertificateDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Certificate</DialogTitle>
            <DialogDescription>
              Enter the certificate URL for {certificateDialog?.employeeName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Label htmlFor="certificateUrl">Certificate URL</Label>
            <Input
              id="certificateUrl"
              value={certificateUrl}
              onChange={(e) => setCertificateUrl(e.target.value)}
              placeholder="https://..."
              className="mt-2"
            />
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setCertificateDialog(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveCertificate} disabled={isSavingCertificate}>
              {isSavingCertificate ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Save Certificate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteAttendance} onOpenChange={() => setDeleteAttendance(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Employee</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {deleteAttendance?.employee.firstName} {deleteAttendance?.employee.lastName} from this session?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAttendance}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
