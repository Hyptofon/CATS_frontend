"use client";

import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { productsApi, getApiErrorMessage } from "@/lib/api";
import { ProductsList } from "@/components/products/products-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
import { CreateProductDialog } from "@/components/products/create-product-dialog";
import { ProductDto } from "@/types";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function ProductsPage() {
  const { isAdmin } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDto | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: productsApi.getAll,
  });

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await productsApi.delete(deleteId);
      toast.success("Продукт видалено");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (error) {
      // Check for specific error message about dependencies if relevant for products
      toast.error(getApiErrorMessage(error));
    } finally {
      setDeleteId(null);
    }
  };

  const handleDeleteClick = (id: number) => {
    setDeleteId(id);
  };

  const handleEdit = (product: ProductDto) => {
    setEditingProduct(product);
    setCreateOpen(true);
  };

  const handleOpenChange = (open: boolean) => {
    setCreateOpen(open);
    if (!open) setEditingProduct(null);
  };

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold tracking-tight">
          <span className="gradient-text">Продукти</span>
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
                className="fixed bottom-20 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#0891b2] to-[#06b6d4] text-white shadow-xl shadow-primary/30 lg:hidden md:hidden hover:scale-110 active:scale-95 transition-all duration-300 animate-pulse-glow"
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
        <ProductsList
          products={products || []}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      {/* Create/Edit dialog */}
      {isAdmin && (
        <CreateProductDialog
          open={createOpen}
          onOpenChange={handleOpenChange}
          productToEdit={editingProduct}
        />
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ви впевнені?</AlertDialogTitle>
            <AlertDialogDescription>
              Ви збираєтесь видалити продукт. Цю дію не можна скасувати.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
