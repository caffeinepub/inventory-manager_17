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
import { Textarea } from "@/components/ui/textarea";
import { Loader2, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Item } from "../backend.d";
import { useRecordStockMovement } from "../hooks/useQueries";

interface Props {
  item: Item;
  type: "in" | "out";
  onClose: () => void;
}

export default function StockMovementModal({ item, type, onClose }: Props) {
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const { mutateAsync, isPending } = useRecordStockMovement();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number.parseInt(quantity);
    if (!qty || qty <= 0) return;
    try {
      await mutateAsync({
        itemId: item.id,
        movementType: type === "in" ? "IN" : "OUT",
        quantity: BigInt(qty),
        note,
      });
      toast.success(
        `Stock ${type === "in" ? "added" : "removed"} successfully`,
      );
      onClose();
    } catch {
      toast.error("Failed to record movement");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent data-ocid="stock.dialog" className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            {type === "in" ? (
              <TrendingUp className="w-4 h-4 text-success" />
            ) : (
              <TrendingDown className="w-4 h-4 text-destructive" />
            )}
            Stock {type === "in" ? "In" : "Out"} — {item.name}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sm-qty">Quantity ({item.unit})</Label>
            <Input
              id="sm-qty"
              data-ocid="stock.input"
              type="number"
              min="1"
              placeholder="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sm-note">Note (optional)</Label>
            <Textarea
              id="sm-note"
              data-ocid="stock.textarea"
              placeholder="Reason or reference..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="stock.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !quantity || Number.parseInt(quantity) <= 0 || isPending
              }
              data-ocid="stock.submit_button"
              className={
                type === "in"
                  ? ""
                  : "bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              }
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm {type === "in" ? "In" : "Out"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
