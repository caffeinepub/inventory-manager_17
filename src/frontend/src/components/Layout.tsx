import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  AlertTriangle,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Package,
  Tag,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile, useIsAdmin } from "../hooks/useQueries";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/inventory", label: "Inventory", icon: Package },
  { to: "/categories", label: "Categories", icon: Tag },
];

export default function Layout({ children }: { children?: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { identity, login, clear } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const qc = useQueryClient();
  const { data: profile } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsAdmin();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  const isActive = (to: string, exact?: boolean) => {
    if (exact) return currentPath === to;
    return currentPath.startsWith(to);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
            <Package className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <div className="font-display font-semibold text-sm text-sidebar-foreground leading-none">
              StockFlow
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              Inventory Manager
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            data-ocid={`nav.${item.label.toLowerCase()}.link`}
            onClick={() => setSidebarOpen(false)}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              isActive(item.to, item.exact)
                ? "sidebar-active"
                : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent",
            )}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {item.label}
          </Link>
        ))}
        {isAdmin && (
          <div className="pt-3 pb-1">
            <div className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Admin
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        {isAuthenticated ? (
          <div className="flex items-center gap-3 px-2 py-2 rounded-md">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-sidebar-foreground truncate">
                {profile?.name ?? "User"}
              </div>
              {isAdmin && <div className="text-xs text-primary">Admin</div>}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 w-7 h-7 text-muted-foreground hover:text-destructive"
              onClick={handleLogout}
              data-ocid="nav.logout.button"
            >
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            className="w-full justify-start gap-2 text-sm"
            onClick={login}
            data-ocid="nav.login.button"
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="hidden lg:flex w-56 shrink-0 flex-col bg-sidebar border-r border-sidebar-border">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar"
            className="absolute inset-0 bg-black/60 w-full h-full cursor-default"
            onClick={() => setSidebarOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-56 bg-sidebar border-r border-sidebar-border z-50">
            <div className="absolute top-3 right-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-4 h-4" />
          </Button>
          <div className="font-display font-semibold text-sm">StockFlow</div>
          {isAdmin && (
            <div className="ml-auto flex items-center gap-1 text-xs text-warning">
              <AlertTriangle className="w-3 h-3" /> Admin
            </div>
          )}
          {!isAuthenticated && (
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto gap-1.5 text-xs"
              onClick={login}
              data-ocid="nav.login.button"
            >
              <LogIn className="w-3.5 h-3.5" /> Sign In
            </Button>
          )}
        </header>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
