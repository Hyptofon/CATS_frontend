"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, Milk, QrCode, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/containers", label: "Тара", icon: Package },
  { href: "/products", label: "Продукти", icon: Milk },
  { href: "/scan", label: "QR", icon: QrCode },
  { href: "/profile", label: "Профіль", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t bg-background lg:hidden" role="navigation" aria-label="Bottom navigation">
      <div className="flex items-center justify-around h-14">
        {items.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-xs transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
