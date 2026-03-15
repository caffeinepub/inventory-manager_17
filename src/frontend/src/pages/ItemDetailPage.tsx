import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Link, useParams } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Package,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import StockMovementModal from "../components/StockMovementModal";
import {
  useGetAllCategories,
  useGetItem,
  useGetMovementsByItem,
} from "../hooks/useQueries";

const SKELETON_IDS = ["sk1", "sk2", "sk3", "sk4"];

function formatCurrency(v: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(v);
}

function formatTimestamp(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleString();
}

export default function ItemDetailPage() {
  const params = useParams({ from: "/inventory/$itemId" });
  const itemId = BigInt(params.itemId);

  const { data: item, isLoading } = useGetItem(itemId);
  const { data: movements = [], isLoading: movLoading } =
    useGetMovementsByItem(itemId);
  const { data: categories = [] } = useGetAllCategories();
  const [movModal, setMovModal] = useState<"in" | "out" | null>(null);

  const getCategoryName = (id: bigint) =>
    categories.find((c) => c.id === id)?.name ?? "—";
  const isLowStock = item && item.quantity <= item.lowStockThreshold;

  if (isLoading) {
    return (
      <div className="p-6 space-y-4" data-ocid="item-detail.loading_state">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!item) {
    return (
      <div
        className="p-6 text-center text-muted-foreground"
        data-ocid="item-detail.error_state"
      >
        Item not found.
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in" data-ocid="item-detail.page">
      <div className="flex items-start gap-4">
        <Link to="/inventory">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 -mt-0.5"
            data-ocid="item-detail.link"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-xl font-bold">{item.name}</h1>
            <Badge variant="secondary">{item.sku}</Badge>
            {isLowStock && (
              <Badge className="bg-warning/10 text-warning border-warning">
                <AlertTriangle className="w-3 h-3 mr-1" /> Low Stock
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            {getCategoryName(item.categoryId)}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMovModal("out")}
            data-ocid="item-detail.secondary_button"
            className="border-destructive/40 text-destructive hover:bg-destructive/10"
          >
            <TrendingDown className="w-3.5 h-3.5 mr-1.5" /> Stock Out
          </Button>
          <Button
            size="sm"
            onClick={() => setMovModal("in")}
            data-ocid="item-detail.primary_button"
          >
            <TrendingUp className="w-3.5 h-3.5 mr-1.5" /> Stock In
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className={cn(isLowStock ? "stat-card-red" : "stat-card-green")}>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wide">
              Current Stock
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="font-display text-3xl font-bold">
              {item.quantity.toString()}{" "}
              <span className="text-lg text-muted-foreground">{item.unit}</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Low stock at {item.lowStockThreshold.toString()} {item.unit}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wide">
              Pricing
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Cost</span>
              <span className="font-medium">
                {formatCurrency(item.costPrice)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Selling</span>
              <span className="font-medium">
                {formatCurrency(item.sellingPrice)}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Margin</span>
              <span className="font-medium text-success">
                {item.costPrice > 0
                  ? (
                      ((item.sellingPrice - item.costPrice) / item.costPrice) *
                      100
                    ).toFixed(1)
                  : "—"}
                %
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs text-muted-foreground uppercase tracking-wide">
              Details
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Supplier</span>
              <span className="font-medium">{item.supplier || "—"}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Category</span>
              <span className="font-medium">
                {getCategoryName(item.categoryId)}
              </span>
            </div>
            {item.description && (
              <p className="text-xs text-muted-foreground pt-1">
                {item.description}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-ocid="item-detail.panel">
        <CardHeader className="px-5 py-4 border-b border-border">
          <CardTitle className="text-sm font-semibold">
            Stock Movement History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {movLoading ? (
            <div
              className="p-5 space-y-3"
              data-ocid="item-detail.loading_state"
            >
              {SKELETON_IDS.map((id) => (
                <Skeleton key={id} className="h-10 w-full" />
              ))}
            </div>
          ) : movements.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-12 text-muted-foreground"
              data-ocid="item-detail.empty_state"
            >
              <Package className="w-8 h-8 mb-2 opacity-30" />
              <p className="text-sm">No movements recorded yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {movements.map((m, idx) => (
                <div
                  key={m.id.toString()}
                  className="flex items-center gap-3 px-5 py-3"
                  data-ocid={`item-detail.item.${idx + 1}`}
                >
                  <div
                    className={cn(
                      "w-7 h-7 rounded flex items-center justify-center shrink-0",
                      m.movementType === "IN"
                        ? "bg-success/10"
                        : "bg-destructive/10",
                    )}
                  >
                    {m.movementType === "IN" ? (
                      <TrendingUp className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 text-destructive" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm">
                      <span
                        className={cn(
                          "font-semibold",
                          m.movementType === "IN"
                            ? "text-success"
                            : "text-destructive",
                        )}
                      >
                        {m.movementType === "IN" ? "+" : "-"}
                        {m.quantity.toString()} {item.unit}
                      </span>
                      {m.note && (
                        <span className="text-muted-foreground ml-2">
                          — {m.note}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatTimestamp(m.timestamp)}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {m.movementType}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {movModal && (
        <StockMovementModal
          item={item}
          type={movModal}
          onClose={() => setMovModal(null)}
        />
      )}
    </div>
  );
}
