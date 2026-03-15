import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Category,
  DashboardStats,
  Item,
  StockMovement,
  UserProfile,
  UserRole,
} from "../backend.d";
import { useActor } from "./useActor";

export function useGetDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardStats>({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllCategories() {
  const { actor, isFetching } = useActor();
  return useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCategories();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllItems() {
  const { actor, isFetching } = useActor();
  return useQuery<Item[]>({
    queryKey: ["items"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetItem(id: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Item | null>({
    queryKey: ["item", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getItem(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useGetRecentMovements() {
  const { actor, isFetching } = useActor();
  return useQuery<StockMovement[]>({
    queryKey: ["recentMovements"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentMovements();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMovementsByItem(itemId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<StockMovement[]>({
    queryKey: ["movements", itemId?.toString()],
    queryFn: async () => {
      if (!actor || itemId === null) return [];
      return actor.getMovementsByItem(itemId);
    },
    enabled: !!actor && !isFetching && itemId !== null,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useCreateCategory() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
    }: { name: string; description: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createCategory(name, description);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useUpdateCategory() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      name,
      description,
    }: { id: bigint; name: string; description: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateCategory(id, name, description);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useDeleteCategory() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteCategory(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useCreateItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      sku: string;
      categoryId: bigint;
      description: string;
      quantity: bigint;
      unit: string;
      costPrice: number;
      sellingPrice: number;
      supplier: string;
      lowStockThreshold: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createItem(
        data.name,
        data.sku,
        data.categoryId,
        data.description,
        data.quantity,
        data.unit,
        data.costPrice,
        data.sellingPrice,
        data.supplier,
        data.lowStockThreshold,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useUpdateItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      name: string;
      sku: string;
      categoryId: bigint;
      description: string;
      unit: string;
      costPrice: number;
      sellingPrice: number;
      supplier: string;
      lowStockThreshold: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateItem(
        data.id,
        data.name,
        data.sku,
        data.categoryId,
        data.description,
        data.unit,
        data.costPrice,
        data.sellingPrice,
        data.supplier,
        data.lowStockThreshold,
      );
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["item", vars.id.toString()] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useDeleteItem() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteItem(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useRecordStockMovement() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      itemId: bigint;
      movementType: string;
      quantity: bigint;
      note: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.recordStockMovement(
        data.itemId,
        data.movementType,
        data.quantity,
        data.note,
      );
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["item", vars.itemId.toString()] });
      qc.invalidateQueries({ queryKey: ["movements", vars.itemId.toString()] });
      qc.invalidateQueries({ queryKey: ["recentMovements"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["currentUserProfile"] }),
  });
}

export function useAssignUserRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      role,
    }: {
      user: import("@icp-sdk/core/principal").Principal;
      role: UserRole;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.assignCallerUserRole(user, role);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["isAdmin"] }),
  });
}
