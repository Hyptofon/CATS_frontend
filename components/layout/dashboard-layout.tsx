"use client";

import { useState } from "react";
import { Menu, Package } from "lucide-react";
import { Sidebar } from "./sidebar";
import { BottomNav } from "./bottom-nav";
import { Breadcrumbs } from "./breadcrumbs";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import { BreadcrumbsProvider } from "@/lib/breadcrumbs-context";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Package className="h-10 w-10 text-primary animate-pulse" />
          <p className="text-sm text-muted-foreground">Завантаження...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 text-center px-4">
          <Package className="h-10 w-10 text-primary" />
          <h1 className="text-xl font-semibold text-foreground">CATS</h1>
          <p className="text-muted-foreground">Увійдіть, щоб продовжити</p>
          <Link href="/login">
            <Button>Увійти</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!user.isActive) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 text-center px-4 max-w-md">
          <Package className="h-10 w-10 text-destructive" />
          <h1 className="text-xl font-semibold text-foreground">Акаунт не активний</h1>
          <p className="text-muted-foreground">
            Ваш обліковий запис заблоковано або він ще не активований.
            <br />
            Зверніться до адміністратора для відновлення доступу.
          </p>
          <Link href="/api/auth/signout">
            <Button variant="outline">Вийти</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="flex items-center justify-between h-16 border-b bg-background px-4 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/containers" className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            <span className="font-bold">CATS</span>
          </Link>
          <Link href="/profile">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
              {user.firstName?.charAt(0) || "U"}
            </div>
          </Link>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto pb-16 lg:pb-0">
          <div className="px-4 py-4 lg:px-8 lg:py-6">
            <BreadcrumbsProvider>
              <Breadcrumbs />
              <div className="mt-2">{children}</div>
            </BreadcrumbsProvider>
          </div>
        </main>

        {/* Mobile bottom navigation */}
        <BottomNav />
      </div>
    </div>
  );
}
