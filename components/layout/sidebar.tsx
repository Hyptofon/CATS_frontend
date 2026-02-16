"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Package,
  Milk,
  ClipboardList,
  Archive,
  Users,
  LogOut,
  X,
  LayoutDashboard,
  BoxSelect,
  ScrollText,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "./theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { href: "/containers", label: "Тара", icon: BoxSelect, adminOnly: false },
  { href: "/products", label: "Продукти", icon: Milk, adminOnly: false },
  { href: "/product-types", label: "Типи продуктів", icon: ScrollText, adminOnly: true },
  { href: "/container-types", label: "Типи тари", icon: Archive, adminOnly: true },
  { href: "/users", label: "Користувачі", icon: UserCog, adminOnly: true },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, isAdmin, logout } = useAuth();

  const filteredItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 flex h-full w-64 flex-col bg-sidebar/95 backdrop-blur-md text-sidebar-foreground transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto border-r border-sidebar-accent shadow-xl lg:shadow-none",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 h-20 border-b border-sidebar-accent/50">
          <Link href="/containers" className="flex items-center gap-3 group" onClick={onClose}>
            <div className="p-2 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <LayoutDashboard className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-sidebar-foreground to-sidebar-foreground/70 bg-clip-text text-transparent">
              CATS
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-sidebar-foreground hover:bg-sidebar-accent"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <ul className="flex flex-col gap-2" role="list">
            {filteredItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                        : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground hover:pl-5"
                    )}
                  >
                    <item.icon className={cn("h-5 w-5 shrink-0 transition-transform group-hover:scale-110", isActive && "animate-pulse-slow")} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User section */}
        <div className="border-t border-sidebar-accent/50 px-6 py-6 bg-sidebar-accent/5">
          {user && (
            <div className="flex flex-col gap-4">
              <Link
                href="/profile"
                onClick={onClose}
                className="flex items-center gap-4 group"
              >
                <Avatar className="h-10 w-10 ring-2 ring-background shadow-sm transition-transform group-hover:scale-105">
                  <AvatarImage src={user.image} alt={user.firstName} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-sm font-bold">
                    {user.firstName?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-sidebar-foreground group-hover:text-primary transition-colors">
                    {user.firstName} {user.lastName}
                  </p>
                  <Badge variant={isAdmin ? "default" : "secondary"} className="text-[10px] px-1.5 py-0 h-5 mt-0.5 font-medium border-0">
                    {isAdmin ? "Admin" : "Operator"}
                  </Badge>
                </div>
              </Link>
              <Button
                variant="outline"
                onClick={logout}
                className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/20 transition-all"
              >
                <LogOut className="h-4 w-4" />
                Вийти
              </Button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
