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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Category } from "../backend.d";
import {
  useCreateCategory,
  useDeleteCategory,
  useGetAllCategories,
  useIsAdmin,
  useUpdateCategory,
} from "../hooks/useQueries";

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useGetAllCategories();
  const { data: isAdmin } = useIsAdmin();
  const createCat = useCreateCategory();
  const updateCat = useUpdateCategory();
  const deleteCat = useDeleteCategory();

  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const openAdd = () => {
    setEditTarget(null);
    setName("");
    setDescription("");
    setShowForm(true);
  };
  const openEdit = (cat: Category) => {
    setEditTarget(cat);
    setName(cat.name);
    setDescription(cat.description);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editTarget) {
        await updateCat.mutateAsync({ id: editTarget.id, name, description });
        toast.success("Category updated");
      } else {
        await createCat.mutateAsync({ name, description });
        toast.success("Category created");
      }
      setShowForm(false);
    } catch {
      toast.error("Failed to save category");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCat.mutateAsync(deleteTarget.id);
      toast.success("Category deleted");
    } catch {
      toast.error("Failed to delete category");
    }
    setDeleteTarget(null);
  };

  const isPending = createCat.isPending || updateCat.isPending;

  return (
    <div className="p-6 space-y-5 animate-fade-in" data-ocid="categories.page">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold">Categories</h1>
          <p className="text-muted-foreground text-sm">
            {categories.length} categories
          </p>
        </div>
        {isAdmin && (
          <Button
            onClick={openAdd}
            data-ocid="categories.primary_button"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Add Category
          </Button>
        )}
      </div>

      <div
        className="border border-border rounded-lg overflow-hidden"
        data-ocid="categories.table"
      >
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="text-xs font-semibold uppercase tracking-wide">
                Name
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">
                Description
              </TableHead>
              {isAdmin && (
                <TableHead className="w-24 text-xs font-semibold uppercase tracking-wide">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              ["c1", "c2", "c3", "c4"].map((id) => (
                <TableRow key={id}>
                  <TableCell colSpan={3}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : categories.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="py-12"
                  data-ocid="categories.empty_state"
                >
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Tag className="w-8 h-8 opacity-30" />
                    <p className="text-sm">No categories yet</p>
                    {isAdmin && (
                      <Button variant="outline" size="sm" onClick={openAdd}>
                        Add your first category
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              categories.map((cat, idx) => (
                <TableRow
                  key={cat.id.toString()}
                  data-ocid={`categories.item.${idx + 1}`}
                >
                  <TableCell className="font-medium text-sm">
                    {cat.name}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {cat.description || "—"}
                  </TableCell>
                  {isAdmin && (
                    <TableCell>
                      <div className="flex gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-7 h-7"
                          onClick={() => openEdit(cat)}
                          data-ocid={`categories.edit_button.${idx + 1}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-7 h-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteTarget(cat)}
                          data-ocid={`categories.delete_button.${idx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {showForm && (
        <Dialog open onOpenChange={(open) => !open && setShowForm(false)}>
          <DialogContent data-ocid="categories.dialog" className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle className="font-display">
                {editTarget ? "Edit Category" : "Add Category"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Name *</Label>
                <Input
                  id="cat-name"
                  data-ocid="categories.input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-desc">Description</Label>
                <Textarea
                  id="cat-desc"
                  data-ocid="categories.textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                  data-ocid="categories.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!name.trim() || isPending}
                  data-ocid="categories.save_button"
                >
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {editTarget ? "Save" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {deleteTarget && (
        <AlertDialog open>
          <AlertDialogContent data-ocid="categories.dialog">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete "{deleteTarget.name}"?</AlertDialogTitle>
              <AlertDialogDescription>
                Items in this category will not be deleted but will lose their
                category association.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => setDeleteTarget(null)}
                data-ocid="categories.cancel_button"
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                data-ocid="categories.delete_button"
              >
                {deleteCat.isPending && (
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                )}
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
