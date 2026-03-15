import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, Package } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  const features = [
    "Real-time stock tracking",
    "Multi-category organization",
    "Low-stock alerts",
    "Movement history",
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <div className="hidden lg:flex w-1/2 bg-sidebar border-r border-border flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-primary flex items-center justify-center">
            <Package className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-semibold text-lg">StockFlow</span>
        </div>

        <div className="space-y-8">
          <div>
            <h1 className="font-display text-4xl font-bold text-foreground leading-tight">
              Inventory
              <br />
              <span className="text-primary">under control.</span>
            </h1>
            <p className="mt-4 text-muted-foreground text-sm leading-relaxed max-w-xs">
              A professional inventory management system for tracking products,
              movements, and stock levels.
            </p>
          </div>
          <ul className="space-y-3">
            {features.map((f) => (
              <li
                key={f}
                className="flex items-center gap-2.5 text-sm text-muted-foreground"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-8 animate-fade-in">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
              <Package className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold">StockFlow</span>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold">Sign in</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Access your inventory dashboard
            </p>
          </div>

          <div className="space-y-4">
            <Button
              className="w-full h-11 font-medium"
              onClick={() => login()}
              disabled={isLoggingIn}
              data-ocid="login.primary_button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing
                  in...
                </>
              ) : (
                <>
                  Continue with Internet Identity{" "}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Secure authentication via Internet Identity
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
