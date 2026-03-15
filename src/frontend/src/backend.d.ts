import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Category {
    id: bigint;
    name: string;
    description: string;
}
export interface Item {
    id: bigint;
    sku: string;
    categoryId: bigint;
    lowStockThreshold: bigint;
    supplier: string;
    name: string;
    createdAt: bigint;
    unit: string;
    sellingPrice: number;
    description: string;
    updatedAt: bigint;
    quantity: bigint;
    costPrice: number;
}
export interface StockMovement {
    id: bigint;
    itemId: bigint;
    note: string;
    createdBy: Principal;
    movementType: string;
    timestamp: bigint;
    quantity: bigint;
}
export interface UserProfile {
    name: string;
}
export interface DashboardStats {
    totalInventoryValue: number;
    lowStockCount: bigint;
    totalItemsCount: bigint;
    totalCategoriesCount: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCategory(name: string, description: string): Promise<bigint>;
    createItem(name: string, sku: string, categoryId: bigint, description: string, quantity: bigint, unit: string, costPrice: number, sellingPrice: number, supplier: string, lowStockThreshold: bigint): Promise<bigint>;
    deleteCategory(id: bigint): Promise<void>;
    deleteItem(id: bigint): Promise<void>;
    getAllCategories(): Promise<Array<Category>>;
    getAllItems(): Promise<Array<Item>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategory(id: bigint): Promise<Category | null>;
    getDashboardStats(): Promise<DashboardStats>;
    getItem(id: bigint): Promise<Item | null>;
    getItemsByCategory(categoryId: bigint): Promise<Array<Item>>;
    getLowStockItems(): Promise<Array<Item>>;
    getMovementsByItem(itemId: bigint): Promise<Array<StockMovement>>;
    getRecentMovements(): Promise<Array<StockMovement>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    recordStockMovement(itemId: bigint, movementType: string, quantity: bigint, note: string): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCategory(id: bigint, name: string, description: string): Promise<void>;
    updateItem(id: bigint, name: string, sku: string, categoryId: bigint, description: string, unit: string, costPrice: number, sellingPrice: number, supplier: string, lowStockThreshold: bigint): Promise<void>;
}
