"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { productsApi, getApiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { ProductDto, ProductTypeDto } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { EditProductDialog } from "./edit-product-dialog";
import { formatDate } from "@/lib/utils";

interface ProductsListProps {
  products: ProductDto[];
  productTypes: ProductTypeDto[];
}

export function ProductsList({ products, productTypes }: ProductsListProps) {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<ProductDto | null>(null);
  const [editTarget, setEditTarget] = useState<ProductDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productsApi.delete(deleteTarget.id);
      toast.success("Продукт видалено успішно");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-muted-foreground text-lg">Продукти не знайдено</p>
        <p className="text-muted-foreground text-sm mt-1">
          Спробуйте змінити фільтри або створіть новий продукт
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">ID</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Назва</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Тип</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Опис</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Термін (дні)</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Створено</th>
              {isAdmin && (
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Дії</th>
              )}
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b transition-colors hover:bg-muted/50">
                <td className="px-4 py-3 font-mono text-muted-foreground">{product.id}</td>
                <td className="px-4 py-3 font-medium">{product.name}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline">{product.productTypeName}</Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">
                  {product.description || "-"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {product.shelfLifeDays ?? "-"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(product.createdAt)}
                </td>
                {isAdmin && (
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Редагувати"
                        onClick={() => setEditTarget(product)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Видалити"
                        onClick={() => setDeleteTarget(product)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {products.map((product) => (
          <div
            key={product.id}
            className="rounded-lg border bg-card p-4 transition-colors"
          >
            <div className="flex items-start justify-between">
              <p className="font-medium text-foreground">{product.name}</p>
              <Badge variant="outline">{product.productTypeName}</Badge>
            </div>
            {product.description && (
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                {product.description}
              </p>
            )}
            <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
              <span>Термін: {product.shelfLifeDays ?? "-"} дн.</span>
              <span>{formatDate(product.createdAt)}</span>
            </div>
            {isAdmin && (
              <div className="mt-3 flex items-center gap-2 border-t pt-3">
                <Button variant="outline" size="sm" onClick={() => setEditTarget(product)}>
                  <Pencil className="h-3.5 w-3.5 mr-1" />
                  Редагувати
                </Button>
                <Button variant="outline" size="sm" onClick={() => setDeleteTarget(product)}>
                  <Trash2 className="h-3.5 w-3.5 mr-1 text-destructive" />
                  Видалити
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Edit dialog */}
      {editTarget && (
        <EditProductDialog
          open={!!editTarget}
          onOpenChange={(open) => !open && setEditTarget(null)}
          product={editTarget}
          productTypes={productTypes}
        />
      )}

      {/* Delete dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Видалити продукт</DialogTitle>
            <DialogDescription>
              {"Ви впевнені, що хочете видалити продукт \""}
              {deleteTarget?.name}
              {"\"? Цю дію неможливо скасувати."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Скасувати
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Видалення..." : "Видалити"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
