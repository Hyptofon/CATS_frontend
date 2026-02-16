"use client";

import { useState } from "react";
import { Menu, Package } from "lucide-react";
import Image from "next/image";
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
      <div className="flex h-screen items-center justify-center bg-background mesh-bg">
        <div className="flex flex-col items-center gap-4 animate-fade-in-up">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 animate-pulse-glow">
            <Image src="/logo.png" alt="CATS" width={40} height={40} unoptimized className="h-10 w-10 object-contain drop-shadow-lg" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-lg font-bold gradient-text-animated">CATS</span>
            <p className="text-sm text-muted-foreground">Завантаження...</p>
          </div>
          {/* Gradient progress bar */}
          <div className="w-32 h-1 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-primary/50 animate-shimmer w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-background mesh-bg">
        <div className="flex flex-col items-center gap-4 text-center px-4 animate-fade-in-up">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5">
            <Image src="/logo.png" alt="CATS" width={40} height={40} unoptimized className="h-10 w-10 object-contain drop-shadow-lg" />
          </div>
          <h1 className="text-xl font-bold gradient-text">CATS</h1>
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
      <div className="flex h-screen items-center justify-center bg-background mesh-bg">
        <div className="flex flex-col items-center gap-4 text-center px-4 max-w-md animate-fade-in-up">
          <div className="p-3 rounded-2xl bg-destructive/10">
            <Package className="h-10 w-10 text-destructive" />
          </div>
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

      <div className="flex flex-1 flex-col min-w-0 relative">
        {/* Decorative mesh gradient background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
          <div className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-primary/[0.06] to-cyan-400/[0.02] blur-[120px] animate-float" />
          <div className="absolute -bottom-[20%] -left-[10%] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-primary/[0.04] to-teal-300/[0.02] blur-[120px] animate-float-reverse" />
          <div className="absolute top-[30%] left-[40%] w-[400px] h-[400px] rounded-full bg-gradient-to-br from-violet-500/[0.02] to-transparent blur-[120px] animate-float" style={{ animationDelay: '3s' }} />
        </div>

        {/* Mobile top bar — glassmorphism */}
        <header className="flex items-center justify-between h-16 px-4 lg:hidden bg-background/80 backdrop-blur-xl border-b border-primary/5 dark:border-white/[0.06] relative">
          {/* Gradient underline */}
          <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/15 to-transparent" />

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/containers" className="flex items-center gap-2 group">
            <div className="p-1 rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 overflow-hidden">
              <Image src="/logo.png" alt="CATS" width={20} height={20} unoptimized className="h-5 w-5 object-contain drop-shadow-sm" />
            </div>
            <span className="font-bold gradient-text">CATS</span>
          </Link>
          <Link href="/profile">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#0891b2] to-[#06b6d4] text-white text-sm font-bold shadow-sm hover:shadow-md transition-shadow">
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
