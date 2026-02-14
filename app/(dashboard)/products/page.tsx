"use client";

import { useQuery } from "@tanstack/react-query";
import { productsApi } from "@/lib/api";
import { ProductsList } from "@/components/products/products-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
import { CreateProductDialog } from "@/components/products/create-product-dialog";

export default function ProductsPage() {
  const { isAdmin } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: productsApi.getAll,
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-balance">
          Продукти
          {products && (
            <span className="text-muted-foreground font-normal text-lg ml-2">
              ({products.length})
            </span>
          )}
        </h1>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <>
              <Button onClick={() => setCreateOpen(true)} className="hidden md:flex">
                <Plus className="h-4 w-4 mr-2" />
                Створити продукт
              </Button>
              {/* Mobile FAB */}
              <button
                onClick={() => setCreateOpen(true)}
                className="fixed bottom-20 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg lg:hidden md:hidden"
                aria-label="Створити продукт"
              >
                <Plus className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <ProductsList products={products || []} />
      )}

      {/* Create dialog */}
      {isAdmin && (
        <CreateProductDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
        />
      )}
    </div>
  );
}
