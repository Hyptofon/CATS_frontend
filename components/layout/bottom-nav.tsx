"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, Milk, ScanLine, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/containers", label: "Тара", icon: Package },
  { href: "/products", label: "Продукти", icon: Milk },
  { href: "/scan", label: "QR", icon: ScanLine },
  { href: "/profile", label: "Профіль", icon: UserCircle },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-30 lg:hidden",
        "bg-background/80 backdrop-blur-xl border-t border-primary/5 dark:border-white/[0.06]",
        "dark:bg-background/70",
      )}
      role="navigation"
      aria-label="Bottom navigation"
    >
      <div className="flex items-center justify-around h-16 pb-safe">
        {items.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 flex-1 h-full text-[10px] font-medium transition-all duration-300 relative",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {/* Active gradient top indicator */}
              {isActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              )}
              <div className={cn(
                "p-1.5 rounded-full transition-all duration-300",
                isActive
                  ? "bg-primary/10 scale-110 dark:shadow-[0_0_12px_rgba(6,182,212,0.2)]"
                  : "bg-transparent"
              )}>
                <item.icon className={cn(
                  "h-5 w-5 transition-transform duration-300",
                  isActive && "animate-icon-bounce"
                )} />
              </div>
              <span className={cn(isActive && "font-semibold")}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
