"use client";

import * as React from "react";
import { Plus, Search, Filter, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrainingCard, TrainingCardSkeleton } from "@/components/training/training-card";
import { useToast } from "@/hooks/use-toast";

import type { TrainingWithRelations, TrainingFormData } from "@/services/training-service";

interface Category {
  id: string;
  name: string;
  code: string;
}

interface TrainingsResponse {
  trainings: TrainingWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: Category[];
}

export default function TrainingCatalogPage() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [data, setData] = React.useState<TrainingsResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [categoryId, setCategoryId] = React.useState<string>("");
  const [isMandatory, setIsMandatory] = React.useState<string>("");
  
  // Form state
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState<TrainingWithRelations | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [deleteConfirm, setDeleteConfirm] = React.useState<TrainingWithRelations | null>(null);
  
  // Form fields
  const [formData, setFormData] = React.useState<TrainingFormData>({
    code: "",
    title: "",
    description: "",
    categoryId: "",
    duration: null,
    provider: "",
    cost: null,
    currency: "EUR",
    isMandatory: false,
    isActive: true,
  });

  const fetchTrainings = React.useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      if (search) params.set("search", search);
      if (categoryId) params.set("categoryId", categoryId);
      if (isMandatory) params.set("isMandatory", isMandatory);
      
      const response = await fetch(`/api/training/trainings?${params.toString()}`);
      
      if (!response.ok) throw new Error("Failed to fetch trainings");
      
      const result = await response.json();
      setData(result);
    } catch (error) {
      console.error("Error fetching trainings:", error);
      toast({
        title: "Error",
        description: "Failed to load trainings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, isMandatory, toast]);

  React.useEffect(() => {
    fetchTrainings();
  }, [fetchTrainings]);

  const resetForm = () => {
    setFormData({
      code: "",
      title: "",
      description: "",
      categoryId: "",
      duration: null,
      provider: "",
      cost: null,
      currency: "EUR",
      isMandatory: false,
      isActive: true,
    });
    setIsEditing(null);
  };

  const handleCreateOpen = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const handleEdit = (training: TrainingWithRelations) => {
    setIsEditing(training);
    setFormData({
      code: training.code,
      title: training.title,
      description: training.description || "",
      categoryId: training.categoryId || "",
      duration: training.duration,
      provider: training.provider || "",
      cost: training.cost,
      currency: training.currency,
      isMandatory: training.isMandatory,
      isActive: training.isActive,
    });
    setIsCreateOpen(true);
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      
      const url = isEditing 
        ? `/api/training/trainings/${isEditing.id}`
        : "/api/training/trainings";
      
      const method = isEditing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to save training");
      }
      
      toast({
        title: "Success",
        description: isEditing ? "Training updated successfully" : "Training created successfully",
      });
      
      setIsCreateOpen(false);
      resetForm();
      fetchTrainings();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save training",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (training: TrainingWithRelations) => {
    try {
      const response = await fetch(`/api/training/trainings/${training.id}`, {
        method: "DELETE",
      });
      
      if (!response.ok) throw new Error("Failed to delete training");
      
      toast({
        title: "Success",
        description: "Training deleted successfully",
      });
      
      setDeleteConfirm(null);
      fetchTrainings();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete training",
        variant: "destructive",
      });
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryId("");
    setIsMandatory("");
  };

  const hasActiveFilters = search || categoryId || isMandatory;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Training Catalog"
        description="Manage training programs and courses"
      >
        <Button onClick={handleCreateOpen}>
          <Plus className="mr-2 h-4 w-4" />
          Add Training
        </Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search trainings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Categories</SelectItem>
            {data?.categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={isMandatory} onValueChange={setIsMandatory}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Types</SelectItem>
            <SelectItem value="true">Mandatory</SelectItem>
            <SelectItem value="false">Optional</SelectItem>
          </SelectContent>
        </Select>
        
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            <X className="mr-2 h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {/* Training Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <TrainingCardSkeleton count={6} />
        </div>
      ) : data?.trainings && data.trainings.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.trainings.map((training) => (
            <TrainingCard
              key={training.id}
              training={training}
              onEdit={() => handleEdit(training)}
              onDelete={() => setDeleteConfirm(training)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Filter className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No trainings found</p>
          <Button variant="outline" className="mt-4" onClick={handleCreateOpen}>
            Create your first training
          </Button>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={(open) => { setIsCreateOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Training" : "Create New Training"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update the training details below." : "Fill in the details to create a new training program."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Code *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., TRN-001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Training title"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Training description..."
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.categoryId || ""}
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {data?.categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="provider">Provider</Label>
                <Input
                  id="provider"
                  value={formData.provider || ""}
                  onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                  placeholder="Training provider"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (hours)</Label>
                <Input
                  id="duration"
                  type="number"
                  min={0}
                  value={formData.duration || ""}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value ? parseFloat(e.target.value) : null })}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cost">Cost</Label>
                <Input
                  id="cost"
                  type="number"
                  min={0}
                  value={formData.cost || ""}
                  onChange={(e) => setFormData({ ...formData, cost: e.target.value ? parseFloat(e.target.value) : null })}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select
                  value={formData.currency}
                  onValueChange={(value) => setFormData({ ...formData, currency: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="XOF">XOF</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="isMandatory"
                  checked={formData.isMandatory}
                  onCheckedChange={(checked) => setFormData({ ...formData, isMandatory: checked })}
                />
                <Label htmlFor="isMandatory">Mandatory Training</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsCreateOpen(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : isEditing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Training</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleteConfirm?.title}&quot;? This action cannot be undone
              and will also delete all associated sessions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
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
