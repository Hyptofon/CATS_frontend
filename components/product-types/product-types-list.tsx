"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { productTypesApi, getApiErrorMessage } from "@/lib/api";
import type { ProductTypeDto } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { EditProductTypeDialog } from "./edit-product-type-dialog";
import { formatDate } from "@/lib/utils";

interface ProductTypesListProps {
  productTypes: ProductTypeDto[];
}

export function ProductTypesList({ productTypes }: ProductTypesListProps) {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<ProductTypeDto | null>(null);
  const [editTarget, setEditTarget] = useState<ProductTypeDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productTypesApi.delete(deleteTarget.id);
      toast.success("Тип продукту видалено успішно");
      queryClient.invalidateQueries({ queryKey: ["productTypes"] });
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  if (productTypes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-muted-foreground text-lg">Типи продуктів не знайдено</p>
        <p className="text-muted-foreground text-sm mt-1">Створіть перший тип продукту</p>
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
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Термін (дні)</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Мета</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Створено</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Дії</th>
            </tr>
          </thead>
          <tbody>
            {productTypes.map((pt) => (
              <tr key={pt.id} className="border-b transition-colors hover:bg-muted/50">
                <td className="px-4 py-3 font-mono text-muted-foreground">{pt.id}</td>
                <td className="px-4 py-3 font-medium">{pt.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{pt.shelfLifeDays ?? "-"}</td>
                <td className="px-4 py-3 text-muted-foreground max-w-xs truncate font-mono text-xs">
                  {pt.meta || "-"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(pt.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Редагувати"
                      onClick={() => setEditTarget(pt)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Видалити"
                      onClick={() => setDeleteTarget(pt)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {productTypes.map((pt) => (
          <div key={pt.id} className="rounded-lg border bg-card p-4">
            <div className="flex items-start justify-between">
              <p className="font-medium text-foreground">{pt.name}</p>
              <span className="text-xs text-muted-foreground font-mono">#{pt.id}</span>
            </div>
            <div className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
              <span>Термін: {pt.shelfLifeDays ?? "-"} дн.</span>
              <span>{formatDate(pt.createdAt)}</span>
            </div>
            <div className="mt-3 flex items-center gap-2 border-t pt-3">
              <Button variant="outline" size="sm" onClick={() => setEditTarget(pt)}>
                <Pencil className="h-3.5 w-3.5 mr-1" />
                Редагувати
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDeleteTarget(pt)}>
                <Trash2 className="h-3.5 w-3.5 mr-1 text-destructive" />
                Видалити
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit dialog */}
      {editTarget && (
        <EditProductTypeDialog
          open={!!editTarget}
          onOpenChange={(open) => !open && setEditTarget(null)}
          productType={editTarget}
        />
      )}

      {/* Delete dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Видалити тип продукту</DialogTitle>
            <DialogDescription>
              {"Ви впевнені, що хочете видалити тип \""}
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
