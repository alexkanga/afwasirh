"use client";

import * as React from "react";
import { format } from "date-fns";
import {
  GraduationCap,
  Calendar,
  Clock,
  MapPin,
  User,
  Award,
  CheckCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { useToast } from "@/hooks/use-toast";

import type { EmployeeTrainingHistory, SessionWithRelations } from "@/services/training-service";

interface TrainingData extends EmployeeTrainingHistory {
  availableSessions?: SessionWithRelations[];
}

export default function MyTrainingPage() {
  const { toast } = useToast();
  
  const [data, setData] = React.useState<TrainingData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [registeringSession, setRegisteringSession] = React.useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      
      // Get current user's employee ID
      const userRes = await fetch("/api/auth/session");
      const userData = await userRes.json();
      
      // Fetch training history
      const response = await fetch("/api/training/my-training");
      
      if (!response.ok) throw new Error("Failed to fetch training data");
      
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Error fetching training data:", error);
      toast({
        title: "Error",
        description: "Failed to load your training data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRegister = async (sessionId: string) => {
    try {
      setRegisteringSession(sessionId);
      
      const response = await fetch("/api/training/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to register");
      }
      
      toast({
        title: "Success",
        description: "You have been registered for the session",
      });
      
      fetchData();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to register",
        variant: "destructive",
      });
    } finally {
      setRegisteringSession(null);
    }
  };

  // Calculate stats
  const stats = React.useMemo(() => {
    if (!data) return { totalCompleted: 0, totalHours: 0, upcoming: 0 };
    
    const completed = data.attendance.filter(a => a.completed);
    const totalHours = completed.reduce((sum, a) => {
      const duration = a.session.training?.duration || 0;
      return sum + duration;
    }, 0);
    
    return {
      totalCompleted: completed.length,
      totalHours,
      upcoming: data.upcoming.length,
    };
  }, [data]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My Training"
        description="View your training history and register for upcoming sessions"
      />

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalCompleted}</p>
                <p className="text-sm text-muted-foreground">Completed Trainings</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalHours}</p>
                <p className="text-sm text-muted-foreground">Training Hours</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.upcoming}</p>
                <p className="text-sm text-muted-foreground">Upcoming Sessions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="upcoming" className="space-y-6">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({data?.upcoming.length || 0})</TabsTrigger>
          <TabsTrigger value="history">History ({data?.attendance.length || 0})</TabsTrigger>
          <TabsTrigger value="available">Available Sessions</TabsTrigger>
        </TabsList>

        {/* Upcoming Sessions */}
        <TabsContent value="upcoming">
          {data?.upcoming && data.upcoming.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {data.upcoming.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {item.session.training.title}
                        </CardTitle>
                        <CardDescription>{item.session.training.code}</CardDescription>
                      </div>
                      <Badge>Registered</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {format(new Date(item.session.startDate), "EEEE, MMMM d, yyyy")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>
                          {format(new Date(item.session.startDate), "HH:mm")} - {format(new Date(item.session.endDate), "HH:mm")}
                        </span>
                      </div>
                      {item.session.location && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{item.session.location}</span>
                        </div>
                      )}
                      {item.session.instructor && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <User className="h-4 w-4" />
                          <span>{item.session.instructor}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">No upcoming sessions</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Check the Available Sessions tab to register for trainings
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Training History */}
        <TabsContent value="history">
          {data?.attendance && data.attendance.length > 0 ? (
            <div className="space-y-4">
              {data.attendance.map((item) => (
                <Card key={item.id}>
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-lg ${
                          item.completed 
                            ? "bg-green-100 dark:bg-green-900/30" 
                            : "bg-gray-100 dark:bg-gray-800"
                        }`}>
                          {item.completed ? (
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <GraduationCap className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{item.session.training.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(item.session.startDate), "MMMM d, yyyy")}
                            {item.session.training.duration && ` • ${item.session.training.duration}h`}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {item.completed && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            Completed
                          </Badge>
                        )}
                        {item.certificateUrl && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={item.certificateUrl} target="_blank" rel="noopener noreferrer">
                              <Award className="mr-2 h-4 w-4" />
                              Certificate
                              <ExternalLink className="ml-2 h-3 w-3" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <GraduationCap className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">No training history yet</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Available Sessions */}
        <TabsContent value="available">
          {data?.available && data.available.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.available.map((session) => {
                const spotsLeft = session.maxAttendees && session._count
                  ? session.maxAttendees - session._count.attendances
                  : null;
                const isFull = spotsLeft !== null && spotsLeft <= 0;
                const isRegistering = registeringSession === session.id;
                
                return (
                  <Card key={session.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{session.training.title}</CardTitle>
                      <CardDescription>{session.training.code}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm mb-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {format(new Date(session.startDate), "MMM d, yyyy")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>
                            {format(new Date(session.startDate), "HH:mm")} - {format(new Date(session.endDate), "HH:mm")}
                          </span>
                        </div>
                        {session.location && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>{session.location}</span>
                          </div>
                        )}
                        {session.maxAttendees && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <User className="h-4 w-4" />
                            <span>
                              {session._count?.attendances || 0}/{session.maxAttendees} registered
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <Button
                        className="w-full"
                        onClick={() => handleRegister(session.id)}
                        disabled={isFull || isRegistering}
                      >
                        {isRegistering ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Registering...
                          </>
                        ) : isFull ? (
                          "Session Full"
                        ) : (
                          "Register"
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">No available sessions to register</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Check back later for new training sessions
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
