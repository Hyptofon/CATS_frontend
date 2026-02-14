"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { productsApi, productTypesApi } from "@/lib/api";
import { ProductsList } from "@/components/products/products-list";
import { CreateProductDialog } from "@/components/products/create-product-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function ProductsPage() {
  const { isAdmin } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedTypeId, setSelectedTypeId] = useState<string>("");

  const { data: productTypes } = useQuery({
    queryKey: ["productTypes"],
    queryFn: productTypesApi.getAll,
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["products", search, selectedTypeId],
    queryFn: () =>
      search || selectedTypeId
        ? productsApi.search(search || undefined, selectedTypeId ? Number(selectedTypeId) : undefined)
        : productsApi.getAll(),
  });

  const hasFilters = !!search || !!selectedTypeId;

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
        {isAdmin && (
          <>
            <Button onClick={() => setCreateOpen(true)} className="hidden md:flex">
              <Plus className="h-4 w-4 mr-2" />
              Створити продукт
            </Button>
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

      {/* Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Пошук продуктів..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={selectedTypeId} onValueChange={setSelectedTypeId}>
          <SelectTrigger className="md:w-56">
            <SelectValue placeholder="Всі типи" />
          </SelectTrigger>
          <SelectContent>
            {productTypes?.map((pt) => (
              <SelectItem key={pt.id} value={pt.id.toString()}>
                {pt.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setSelectedTypeId("");
            }}
          >
            <X className="h-4 w-4 mr-1" />
            Скинути
          </Button>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <ProductsList products={products || []} productTypes={productTypes || []} />
      )}

      {/* Create dialog */}
      {isAdmin && (
        <CreateProductDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          productTypes={productTypes || []}
        />
      )}
    </div>
  );
}
