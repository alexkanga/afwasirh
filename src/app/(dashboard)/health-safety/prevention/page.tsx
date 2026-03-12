"use client";

import * as React from "react";
import { format } from "date-fns";
import {
  Plus,
  Shield,
  CheckCircle,
  Clock,
  AlertTriangle,
  Calendar,
  User,
  MoreHorizontal,
  Edit,
  Trash2,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface PreventionAction {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  responsibleId: string | null;
  dueDate: Date | null;
  status: string;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface PreventionActionsResponse {
  actions: PreventionAction[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  PENDING: { label: "Pending", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  IN_PROGRESS: { label: "In Progress", color: "bg-blue-100 text-blue-800", icon: Clock },
  COMPLETED: { label: "Completed", color: "bg-green-100 text-green-800", icon: CheckCircle },
  CANCELLED: { label: "Cancelled", color: "bg-gray-100 text-gray-800", icon: AlertTriangle },
};

const categories = [
  "Safety Training",
  "Equipment/Machinery",
  "Personal Protective Equipment",
  "Procedures/Protocols",
  "Environmental",
  "Ergonomics",
  "Fire Safety",
  "Chemical Safety",
  "Emergency Response",
  "Other",
];

export default function PreventionActionsPage() {
  const { toast } = useToast();
  const [data, setData] = React.useState<PreventionActionsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("");
  
  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [editingAction, setEditingAction] = React.useState<PreventionAction | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  
  // Form state
  const [formData, setFormData] = React.useState({
    title: "",
    description: "",
    category: "",
    responsibleId: "",
    dueDate: null as Date | null,
    status: "PENDING",
  });
  const [submitting, setSubmitting] = React.useState(false);

  const fetchPreventionActions = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("pageSize", "20");
      if (statusFilter) params.set("status", statusFilter);
      if (categoryFilter) params.set("category", categoryFilter);

      const response = await fetch(`/api/hse/prevention-actions?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch prevention actions");
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Error fetching prevention actions:", error);
      toast({
        title: "Error",
        description: "Failed to load prevention actions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, toast]);

  React.useEffect(() => {
    fetchPreventionActions();
  }, [fetchPreventionActions]);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "",
      responsibleId: "",
      dueDate: null,
      status: "PENDING",
    });
    setEditingAction(null);
  };

  const handleOpenDialog = (action?: PreventionAction) => {
    if (action) {
      setEditingAction(action);
      setFormData({
        title: action.title,
        description: action.description || "",
        category: action.category || "",
        responsibleId: action.responsibleId || "",
        dueDate: action.dueDate ? new Date(action.dueDate) : null,
        status: action.status,
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const url = editingAction
        ? `/api/hse/prevention-actions/${editingAction.id}`
        : "/api/hse/prevention-actions";
      const method = editingAction ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to save prevention action");

      toast({
        title: "Success",
        description: editingAction
          ? "Prevention action updated successfully"
          : "Prevention action created successfully",
      });
      setIsDialogOpen(false);
      resetForm();
      fetchPreventionActions();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save prevention action",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/hse/prevention-actions/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete prevention action");

      toast({
        title: "Success",
        description: "Prevention action deleted successfully",
      });
      fetchPreventionActions();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete prevention action",
        variant: "destructive",
      });
    } finally {
      setDeleteId(null);
    }
  };

  const handleStatusChange = async (action: PreventionAction, newStatus: string) => {
    try {
      const response = await fetch(`/api/hse/prevention-actions/${action.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...action,
          status: newStatus,
          dueDate: action.dueDate ? new Date(action.dueDate).toISOString() : null,
        }),
      });

      if (!response.ok) throw new Error("Failed to update status");

      toast({
        title: "Success",
        description: "Status updated successfully",
      });
      fetchPreventionActions();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const isOverdue = (dueDate: Date | null, status: string) => {
    if (!dueDate || status === "COMPLETED" || status === "CANCELLED") return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Prevention Actions"
        description="Track and manage workplace safety prevention measures"
      >
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          Add Action
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex gap-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Status</SelectItem>
            {Object.entries(statusConfig).map(([key, config]) => (
              <SelectItem key={key} value={key}>
                {config.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          onClick={() => {
            setStatusFilter("");
            setCategoryFilter("");
          }}
        >
          Clear
        </Button>
      </div>

      {/* Actions Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : data?.actions && data.actions.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.actions.map((action) => {
            const config = statusConfig[action.status] || statusConfig.PENDING;
            const StatusIcon = config.icon;
            const overdue = isOverdue(action.dueDate, action.status);

            return (
              <Card key={action.id} className={cn(overdue && "border-red-300")}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base line-clamp-1">
                      {action.title}
                    </CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenDialog(action)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        {action.status !== "COMPLETED" && (
                          <DropdownMenuItem
                            onClick={() => handleStatusChange(action, "COMPLETED")}
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Mark Complete
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => setDeleteId(action.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CardDescription className="flex items-center gap-2">
                    {action.category && (
                      <Badge variant="outline" className="text-xs">
                        {action.category}
                      </Badge>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {action.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {action.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-sm">
                    <Badge className={config.color}>
                      <StatusIcon className="mr-1 h-3 w-3" />
                      {config.label}
                    </Badge>
                    {overdue && (
                      <Badge className="bg-red-100 text-red-800">
                        <AlertTriangle className="mr-1 h-3 w-3" />
                        Overdue
                      </Badge>
                    )}
                  </div>

                  {action.dueDate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Due: {format(new Date(action.dueDate), "MMM d, yyyy")}
                      </span>
                    </div>
                  )}

                  {action.completedAt && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>
                        Completed: {format(new Date(action.completedAt), "MMM d, yyyy")}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <Shield className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Prevention Actions</h3>
            <p className="text-muted-foreground text-center mb-4">
              Start adding prevention actions to improve workplace safety
            </p>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Add First Action
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingAction ? "Edit Prevention Action" : "Add Prevention Action"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter action title..."
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the prevention action..."
                className="resize-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.dueDate && "text-muted-foreground"
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4" />
                      {formData.dueDate ? format(formData.dueDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={formData.dueDate || undefined}
                      onSelect={(date) => setFormData({ ...formData, dueDate: date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(statusConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : editingAction ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Prevention Action</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this prevention action? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
