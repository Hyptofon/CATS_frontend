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
  { href: "/containers", label: "Тара", icon: Package, adminOnly: false },
  { href: "/products", label: "Продукти", icon: Milk, adminOnly: false },
  { href: "/product-types", label: "Типи продуктів", icon: ClipboardList, adminOnly: true },
  { href: "/container-types", label: "Типи тари", icon: Archive, adminOnly: true },
  { href: "/users", label: "Користувачі", icon: Users, adminOnly: true },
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
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 flex h-full w-60 flex-col bg-sidebar text-sidebar-foreground transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-sidebar-accent">
          <Link href="/containers" className="flex items-center gap-2" onClick={onClose}>
            <Package className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold tracking-tight text-sidebar-accent-foreground">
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
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1" role="list">
            {filteredItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User section */}
        <div className="border-t border-sidebar-accent px-4 py-3">
          {user && (
            <div className="flex flex-col gap-2">
              <Link
                href="/profile"
                onClick={onClose}
                className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-sidebar-accent/60 transition-colors"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.image} alt={user.firstName} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                    {user.firstName?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-sidebar-accent-foreground">
                    {user.firstName} {user.lastName}
                  </p>
                  <Badge variant={isAdmin ? "default" : "secondary"} className="text-xs mt-0.5">
                    {isAdmin ? "Admin" : "Operator"}
                  </Badge>
                </div>
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-sidebar-foreground hover:bg-destructive/20 hover:text-destructive transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Вийти
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
