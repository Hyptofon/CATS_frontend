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
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t bg-background/80 backdrop-blur-lg lg:hidden" role="navigation" aria-label="Bottom navigation">
      <div className="flex items-center justify-around h-16 pb-safe">
        {items.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 flex-1 h-full text-[10px] font-medium transition-all duration-200",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className={cn(
                "p-1.5 rounded-full transition-all duration-200",
                isActive ? "bg-primary/10 scale-110" : "bg-transparent"
              )}>
                <item.icon className={cn("h-5 w-5", isActive && "fill-current")} />
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
