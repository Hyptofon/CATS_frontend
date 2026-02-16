"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Milk,
  Archive,
  Users,
  LogOut,
  X,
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
          className="fixed inset-0 z-40 bg-black/50 lg:hidden backdrop-blur-md"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — Frosted Glass */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 flex h-full w-64 flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto",
          "bg-sidebar/95 backdrop-blur-xl text-sidebar-foreground",
          "border-r border-primary/8 dark:border-white/[0.06]",
          "shadow-[var(--luxury-shadow-elevated)] lg:shadow-[var(--luxury-shadow)]",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Gradient accent line on right edge */}
        <div className="absolute top-0 right-0 bottom-0 w-[2px] bg-gradient-to-b from-primary/30 via-primary/10 to-primary/30 hidden lg:block" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 h-20 border-b border-primary/5 dark:border-white/[0.06]">
          <Link href="/containers" className="flex items-center gap-3 group" onClick={onClose}>
            <div className="p-1.5 rounded-xl bg-gradient-to-br from-[#0891b2] to-[#22d3ee] shadow-md shadow-primary/20 group-hover:shadow-lg group-hover:shadow-primary/30 transition-all duration-300 overflow-hidden">
              <Image src="/logo.png" alt="CATS" width={28} height={28} unoptimized className="h-7 w-7 object-contain transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 drop-shadow-md" />
            </div>
            <span className="text-xl font-bold tracking-tight gradient-text-animated">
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
          <ul className="flex flex-col gap-1.5" role="list">
            {filteredItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 relative",
                      isActive
                        ? "bg-gradient-to-r from-primary/15 via-primary/10 to-primary/5 text-primary shadow-md shadow-primary/10 dark:shadow-neon/20"
                        : "text-muted-foreground hover:bg-gradient-to-r hover:from-primary/8 hover:to-transparent hover:text-foreground hover:pl-5 hover:shadow-sm"
                    )}
                  >
                    {/* Active gradient left indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-full bg-gradient-to-b from-primary to-primary/50" />
                    )}
                    <item.icon className={cn(
                      "h-5 w-5 shrink-0 transition-all duration-300",
                      isActive
                        ? "text-primary"
                        : "group-hover:scale-110 group-hover:text-primary group-hover:rotate-3"
                    )} />
                    <span className={cn(
                      isActive && "gradient-text font-semibold"
                    )}>
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User section */}
        <div className="border-t border-primary/5 dark:border-white/[0.06] px-6 py-6 bg-gradient-to-t from-sidebar-accent/10 to-transparent">
          {user && (
            <div className="flex flex-col gap-4">
              <Link
                href="/profile"
                onClick={onClose}
                className="flex items-center gap-4 group"
              >
                <Avatar className="h-10 w-10 transition-transform duration-300 group-hover:scale-105">
                  <AvatarImage src={user.image} alt={user.firstName} />
                  <AvatarFallback>
                    {user.firstName?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-sidebar-foreground group-hover:text-primary transition-colors duration-200">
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
