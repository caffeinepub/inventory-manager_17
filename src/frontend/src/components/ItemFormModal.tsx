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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Item } from "../backend.d";
import {
  useCreateItem,
  useGetAllCategories,
  useUpdateItem,
} from "../hooks/useQueries";

interface Props {
  item?: Item | null;
  onClose: () => void;
}

export default function ItemFormModal({ item, onClose }: Props) {
  const isEdit = !!item;
  const { data: categories = [] } = useGetAllCategories();
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();

  const [form, setForm] = useState({
    name: "",
    sku: "",
    categoryId: "",
    description: "",
    quantity: "0",
    unit: "pcs",
    costPrice: "0",
    sellingPrice: "0",
    supplier: "",
    lowStockThreshold: "10",
  });

  useEffect(() => {
    if (item) {
      setForm({
        name: item.name,
        sku: item.sku,
        categoryId: item.categoryId.toString(),
        description: item.description,
        quantity: item.quantity.toString(),
        unit: item.unit,
        costPrice: item.costPrice.toString(),
        sellingPrice: item.sellingPrice.toString(),
        supplier: item.supplier,
        lowStockThreshold: item.lowStockThreshold.toString(),
      });
    }
  }, [item]);

  const set = (field: string, val: string) =>
    setForm((prev) => ({ ...prev, [field]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEdit && item) {
        await updateItem.mutateAsync({
          id: item.id,
          name: form.name,
          sku: form.sku,
          categoryId: BigInt(form.categoryId),
          description: form.description,
          unit: form.unit,
          costPrice: Number.parseFloat(form.costPrice),
          sellingPrice: Number.parseFloat(form.sellingPrice),
          supplier: form.supplier,
          lowStockThreshold: BigInt(form.lowStockThreshold),
        });
        toast.success("Item updated");
      } else {
        await createItem.mutateAsync({
          name: form.name,
          sku: form.sku,
          categoryId: BigInt(form.categoryId),
          description: form.description,
          quantity: BigInt(form.quantity),
          unit: form.unit,
          costPrice: Number.parseFloat(form.costPrice),
          sellingPrice: Number.parseFloat(form.sellingPrice),
          supplier: form.supplier,
          lowStockThreshold: BigInt(form.lowStockThreshold),
        });
        toast.success("Item created");
      }
      onClose();
    } catch {
      toast.error("Failed to save item");
    }
  };

  const isPending = createItem.isPending || updateItem.isPending;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-ocid="item.dialog"
        className="sm:max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="font-display">
            {isEdit ? "Edit Item" : "Add New Item"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="item-name">Name *</Label>
              <Input
                id="item-name"
                data-ocid="item.input"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="item-sku">SKU *</Label>
              <Input
                id="item-sku"
                value={form.sku}
                onChange={(e) => set("sku", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Category *</Label>
            <Select
              value={form.categoryId}
              onValueChange={(v) => set("categoryId", v)}
              required
            >
              <SelectTrigger data-ocid="item.select">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id.toString()} value={c.id.toString()}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="item-desc">Description</Label>
            <Textarea
              id="item-desc"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {!isEdit && (
              <div className="space-y-1.5">
                <Label htmlFor="item-qty">Initial Qty</Label>
                <Input
                  id="item-qty"
                  type="number"
                  min="0"
                  value={form.quantity}
                  onChange={(e) => set("quantity", e.target.value)}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="item-unit">Unit</Label>
              <Input
                id="item-unit"
                value={form.unit}
                onChange={(e) => set("unit", e.target.value)}
                placeholder="pcs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="item-threshold">Low Stock At</Label>
              <Input
                id="item-threshold"
                type="number"
                min="0"
                value={form.lowStockThreshold}
                onChange={(e) => set("lowStockThreshold", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="item-cost">Cost Price</Label>
              <Input
                id="item-cost"
                type="number"
                min="0"
                step="0.01"
                value={form.costPrice}
                onChange={(e) => set("costPrice", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="item-sell">Selling Price</Label>
              <Input
                id="item-sell"
                type="number"
                min="0"
                step="0.01"
                value={form.sellingPrice}
                onChange={(e) => set("sellingPrice", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="item-supplier">Supplier</Label>
            <Input
              id="item-supplier"
              value={form.supplier}
              onChange={(e) => set("supplier", e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="item.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                isPending || !form.name || !form.sku || !form.categoryId
              }
              data-ocid="item.save_button"
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Create Item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
