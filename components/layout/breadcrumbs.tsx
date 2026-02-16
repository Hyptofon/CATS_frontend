"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { useBreadcrumbs } from "@/lib/breadcrumbs-context";

const routeLabels: Record<string, string> = {
  containers: "Тара",
  products: "Продукти",
  "product-types": "Типи продуктів",
  "container-types": "Типи тари",
  users: "Користувачі",
  profile: "Профіль",
  scan: "QR-сканер",
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const { getLabel } = useBreadcrumbs();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  const crumbs = segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/");
    const label = getLabel(segment) || routeLabels[segment] || decodeURIComponent(segment);
    const isLast = index === segments.length - 1;
    return { href, label, isLast };
  });

  return (
    <nav aria-label="Breadcrumbs" className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground">
      <Link href="/containers" className="hover:text-primary transition-colors duration-200 hover:scale-105">
        <Home className="h-4 w-4" />
      </Link>
      {crumbs.map((crumb) => (
        <span key={crumb.href} className="flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-primary/30" />
          {crumb.isLast ? (
            <span className="text-foreground font-medium gradient-text">{crumb.label}</span>
          ) : (
            <Link
              href={crumb.href}
              className="hover:text-primary transition-all duration-200 hover:scale-[1.02]"
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
