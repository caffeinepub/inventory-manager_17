import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  DollarSign,
  Package,
  Plus,
  Tag,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import ItemFormModal from "../components/ItemFormModal";
import {
  useGetAllCategories,
  useGetAllItems,
  useGetDashboardStats,
  useGetRecentMovements,
  useIsAdmin,
} from "../hooks/useQueries";

const SKELETON_IDS = ["s1", "s2", "s3", "s4", "s5"];

const SAMPLE_ITEMS = [
  {
    id: "sample-1",
    name: "Sony Alpha Camera",
    category: "Photography",
    quantity: 5,
    price: "₹1,50,000",
  },
  {
    id: "sample-2",
    name: "Dell Business Laptop",
    category: "Electronics",
    quantity: 10,
    price: "₹65,000",
  },
  {
    id: "sample-3",
    name: "Studio Tripod",
    category: "Accessories",
    quantity: 15,
    price: "₹3,500",
  },
  {
    id: "sample-4",
    name: "LED Studio Light",
    category: "Photography",
    quantity: 8,
    price: "₹12,000",
  },
  {
    id: "sample-5",
    name: "Wireless Mouse",
    category: "Accessories",
    quantity: 20,
    price: "₹1,200",
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  Photography: "bg-violet-100 text-violet-700",
  Electronics: "bg-blue-100 text-blue-700",
  Accessories: "bg-amber-100 text-amber-700",
};

function StatCard({
  title,
  value,
  icon: Icon,
  colorClass,
  loading,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  colorClass: string;
  loading?: boolean;
}) {
  return (
    <Card className={cn("bg-card", colorClass)}>
      <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {title}
        </CardTitle>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {loading ? (
          <Skeleton className="h-7 w-24" />
        ) : (
          <div className="font-display text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

function formatCurrency(v: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(v);
}

function formatTimestamp(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleString();
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: movements = [], isLoading: movLoading } =
    useGetRecentMovements();
  const { data: categories = [] } = useGetAllCategories();
  const { data: items = [], isLoading: itemsLoading } = useGetAllItems();
  const { data: isAdmin } = useIsAdmin();
  const [showAdd, setShowAdd] = useState(false);

  const getCategoryName = (id: bigint) =>
    categories.find((c) => c.id === id)?.name ?? "—";
  const getItemName = (id: bigint) =>
    items.find((i) => i.id === id)?.name ?? `Item #${id}`;

  const showSampleData = !itemsLoading && items.length === 0;

  return (
    <div className="p-6 space-y-6 animate-fade-in" data-ocid="dashboard.page">
      <div>
        <h1 className="font-display text-xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm">
          Inventory overview at a glance
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Items"
          value={stats ? stats.totalItemsCount.toString() : "—"}
          icon={Package}
          colorClass="stat-card-amber"
          loading={statsLoading}
        />
        <StatCard
          title="Inventory Value"
          value={stats ? formatCurrency(stats.totalInventoryValue) : "—"}
          icon={DollarSign}
          colorClass="stat-card-green"
          loading={statsLoading}
        />
        <StatCard
          title="Low Stock Alerts"
          value={stats ? stats.lowStockCount.toString() : "—"}
          icon={AlertTriangle}
          colorClass="stat-card-red"
          loading={statsLoading}
        />
        <StatCard
          title="Categories"
          value={stats ? stats.totalCategoriesCount.toString() : "—"}
          icon={Tag}
          colorClass="stat-card-blue"
          loading={statsLoading}
        />
      </div>

      {/* Current Inventory Overview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">
            Current Inventory Overview
          </h2>
          {isAdmin && (
            <Button
              size="sm"
              onClick={() => setShowAdd(true)}
              data-ocid="dashboard.primary_button"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Add Item
            </Button>
          )}
        </div>

        {itemsLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            data-ocid="dashboard.loading_state"
          >
            {SKELETON_IDS.map((id) => (
              <Skeleton key={id} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : showSampleData ? (
          <>
            <p className="text-xs text-muted-foreground">
              Showing sample inventory — sign in as admin to add real items.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SAMPLE_ITEMS.map((item, idx) => (
                <Card
                  key={item.id}
                  className="border border-border hover:shadow-md transition-shadow"
                  data-ocid={`dashboard.item.${idx + 1}`}
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-sm leading-tight">
                        {item.name}
                      </div>
                      <Badge
                        className={cn(
                          "text-xs shrink-0",
                          CATEGORY_COLORS[item.category] ??
                            "bg-muted text-muted-foreground",
                        )}
                        variant="outline"
                      >
                        {item.category}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-muted-foreground text-xs">
                        <span className="font-mono font-medium text-foreground">
                          {item.quantity}
                        </span>{" "}
                        units
                      </div>
                      <div className="text-sm font-bold text-primary">
                        {item.price}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item, idx) => {
              const catName = getCategoryName(item.categoryId);
              const isLow = item.quantity <= item.lowStockThreshold;
              return (
                <Card
                  key={item.id.toString()}
                  className={cn(
                    "border border-border hover:shadow-md transition-shadow",
                    isLow && "border-warning/40",
                  )}
                  data-ocid={`dashboard.item.${idx + 1}`}
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-sm leading-tight">
                        {item.name}
                      </div>
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {catName}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-muted-foreground text-xs">
                        <span className="font-mono font-medium text-foreground">
                          {item.quantity.toString()}
                        </span>{" "}
                        {item.unit}
                        {isLow && (
                          <span className="ml-2 text-warning font-medium">
                            <AlertTriangle className="inline w-3 h-3 mr-0.5" />
                            Low
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-primary">
                        {formatCurrency(item.sellingPrice)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {!itemsLoading && items.length === 0 && !showSampleData && (
          <div
            className="py-10 text-center text-muted-foreground text-sm"
            data-ocid="dashboard.empty_state"
          >
            No inventory items yet.
          </div>
        )}
      </div>

      <Card data-ocid="dashboard.panel">
        <CardHeader className="px-5 py-4 border-b border-border">
          <CardTitle className="text-sm font-semibold">
            Recent Stock Movements
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {movLoading ? (
            <div className="p-5 space-y-3" data-ocid="dashboard.loading_state">
              {SKELETON_IDS.map((id) => (
                <Skeleton key={id} className="h-10 w-full" />
              ))}
            </div>
          ) : movements.length === 0 ? (
            <div
              className="p-10 text-center text-muted-foreground text-sm"
              data-ocid="dashboard.empty_state"
            >
              No stock movements yet
            </div>
          ) : (
            <div className="divide-y divide-border">
              {movements.slice(0, 20).map((m, idx) => (
                <div
                  key={m.id.toString()}
                  className="flex items-center gap-3 px-5 py-3"
                  data-ocid={`dashboard.item.${idx + 1}`}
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
                    <div className="text-sm font-medium truncate">
                      {getItemName(m.itemId)}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {m.note || "—"}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={cn(
                        "text-sm font-semibold",
                        m.movementType === "IN"
                          ? "text-success"
                          : "text-destructive",
                      )}
                    >
                      {m.movementType === "IN" ? "+" : "-"}
                      {m.quantity.toString()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatTimestamp(m.timestamp)}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs shrink-0 hidden sm:block"
                  >
                    {getCategoryName(
                      items.find((i) => i.id === m.itemId)?.categoryId ??
                        BigInt(0),
                    )}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {showAdd && <ItemFormModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}
