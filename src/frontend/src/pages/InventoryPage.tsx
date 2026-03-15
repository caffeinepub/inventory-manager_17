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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Item } from "../backend.d";
import ItemFormModal from "../components/ItemFormModal";
import {
  useDeleteItem,
  useGetAllCategories,
  useGetAllItems,
  useIsAdmin,
} from "../hooks/useQueries";

const SKELETON_ROW_IDS = ["r1", "r2", "r3", "r4", "r5", "r6"];

function formatCurrency(v: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(v);
}

export default function InventoryPage() {
  const navigate = useNavigate();
  const { data: items = [], isLoading } = useGetAllItems();
  const { data: categories = [] } = useGetAllCategories();
  const { data: isAdmin } = useIsAdmin();
  const deleteItem = useDeleteItem();

  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Item | null>(null);

  const getCategoryName = (id: bigint) =>
    categories.find((c) => c.id === id)?.name ?? "—";

  const filtered = items.filter((item) => {
    const matchSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase()) ||
      item.supplier.toLowerCase().includes(search.toLowerCase());
    const matchCat =
      filterCat === "all" || item.categoryId.toString() === filterCat;
    return matchSearch && matchCat;
  });

  const isLowStock = (item: Item) => item.quantity <= item.lowStockThreshold;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteItem.mutateAsync(deleteTarget.id);
      toast.success("Item deleted");
    } catch {
      toast.error("Failed to delete item");
    }
    setDeleteTarget(null);
  };

  return (
    <div className="p-6 space-y-5 animate-fade-in" data-ocid="inventory.page">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold">Inventory</h1>
          <p className="text-muted-foreground text-sm">
            {items.length} items total
          </p>
        </div>
        {isAdmin && (
          <Button
            onClick={() => setShowAdd(true)}
            data-ocid="inventory.primary_button"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Add Item
          </Button>
        )}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search items, SKU, supplier..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-ocid="inventory.search_input"
          />
        </div>
        <Select value={filterCat} onValueChange={setFilterCat}>
          <SelectTrigger className="w-44" data-ocid="inventory.select">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id.toString()} value={c.id.toString()}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div
        className="border border-border rounded-lg overflow-hidden"
        data-ocid="inventory.table"
      >
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="text-xs font-semibold uppercase tracking-wide">
                Name / SKU
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide hidden md:table-cell">
                Category
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">
                Qty
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide hidden lg:table-cell">
                Cost
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide hidden lg:table-cell">
                Price
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide hidden xl:table-cell">
                Supplier
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">
                Status
              </TableHead>
              {isAdmin && <TableHead className="w-10" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              SKELETON_ROW_IDS.map((id) => (
                <TableRow key={id}>
                  <TableCell colSpan={8}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-12 text-center text-muted-foreground text-sm"
                  data-ocid="inventory.empty_state"
                >
                  {search || filterCat !== "all"
                    ? "No items match your filters"
                    : "No items yet. Add your first item."}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item, idx) => (
                <TableRow
                  key={item.id.toString()}
                  className={cn(
                    "cursor-pointer",
                    isLowStock(item) && "low-stock-row",
                  )}
                  onClick={() =>
                    navigate({
                      to: "/inventory/$itemId",
                      params: { itemId: item.id.toString() },
                    })
                  }
                  data-ocid={`inventory.item.${idx + 1}`}
                >
                  <TableCell>
                    <div className="font-medium text-sm">{item.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.sku}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge variant="secondary" className="text-xs">
                      {getCategoryName(item.categoryId)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono text-sm">
                      {item.quantity.toString()} {item.unit}
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-sm">
                    {formatCurrency(item.costPrice)}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-sm">
                    {formatCurrency(item.sellingPrice)}
                  </TableCell>
                  <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">
                    {item.supplier || "—"}
                  </TableCell>
                  <TableCell>
                    {isLowStock(item) ? (
                      <div className="flex items-center gap-1 text-xs text-warning font-medium">
                        <AlertTriangle className="w-3 h-3" /> Low
                      </div>
                    ) : (
                      <div className="text-xs text-success font-medium">OK</div>
                    )}
                  </TableCell>
                  {isAdmin && (
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7"
                            data-ocid={`inventory.edit_button.${idx + 1}`}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditItem(item)}>
                            <Pencil className="w-3.5 h-3.5 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {(showAdd || editItem) && (
        <ItemFormModal
          item={editItem}
          onClose={() => {
            setShowAdd(false);
            setEditItem(null);
          }}
        />
      )}

      {deleteTarget && (
        <AlertDialog open>
          <AlertDialogContent data-ocid="inventory.dialog">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete "{deleteTarget.name}"?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. All stock movements for this item
                will be preserved.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => setDeleteTarget(null)}
                data-ocid="inventory.cancel_button"
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                data-ocid="inventory.delete_button"
              >
                {deleteItem.isPending && (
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
