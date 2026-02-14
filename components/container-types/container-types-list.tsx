"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { containerTypesApi, getApiErrorMessage } from "@/lib/api";
import type { ContainerTypeDto, ProductTypeDto } from "@/types";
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
import { EditContainerTypeDialog } from "./edit-container-type-dialog";
import { formatDate } from "@/lib/utils";

interface ContainerTypesListProps {
  containerTypes: ContainerTypeDto[];
  productTypes: ProductTypeDto[];
}

export function ContainerTypesList({ containerTypes, productTypes }: ContainerTypesListProps) {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<ContainerTypeDto | null>(null);
  const [editTarget, setEditTarget] = useState<ContainerTypeDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await containerTypesApi.delete(deleteTarget.id);
      toast.success("Тип тари видалено успішно");
      queryClient.invalidateQueries({ queryKey: ["containerTypes"] });
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  if (containerTypes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-muted-foreground text-lg">Типи тари не знайдено</p>
        <p className="text-muted-foreground text-sm mt-1">Створіть перший тип тари</p>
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
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Одиниця</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Дозволені типи продуктів</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Створено</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Дії</th>
            </tr>
          </thead>
          <tbody>
            {containerTypes.map((ct) => (
              <tr key={ct.id} className="border-b transition-colors hover:bg-muted/50">
                <td className="px-4 py-3 font-mono text-muted-foreground">{ct.id}</td>
                <td className="px-4 py-3 font-medium">{ct.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{ct.defaultUnit}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {ct.allowedProductTypeNames.length > 0 ? (
                      ct.allowedProductTypeNames.map((name) => (
                        <Badge key={name} variant="outline" className="text-xs">
                          {name}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground">Усі типи</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(ct.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Редагувати"
                      onClick={() => setEditTarget(ct)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Видалити"
                      onClick={() => setDeleteTarget(ct)}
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
        {containerTypes.map((ct) => (
          <div key={ct.id} className="rounded-lg border bg-card p-4">
            <div className="flex items-start justify-between">
              <p className="font-medium text-foreground">{ct.name}</p>
              <span className="text-xs text-muted-foreground font-mono">#{ct.id}</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Одиниця: {ct.defaultUnit}
            </p>
            {ct.allowedProductTypeNames.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {ct.allowedProductTypeNames.map((name) => (
                  <Badge key={name} variant="outline" className="text-xs">
                    {name}
                  </Badge>
                ))}
              </div>
            )}
            <div className="mt-3 flex items-center gap-2 border-t pt-3">
              <Button variant="outline" size="sm" onClick={() => setEditTarget(ct)}>
                <Pencil className="h-3.5 w-3.5 mr-1" />
                Редагувати
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDeleteTarget(ct)}>
                <Trash2 className="h-3.5 w-3.5 mr-1 text-destructive" />
                Видалити
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit dialog */}
      {editTarget && (
        <EditContainerTypeDialog
          open={!!editTarget}
          onOpenChange={(open) => !open && setEditTarget(null)}
          containerType={editTarget}
          productTypes={productTypes}
        />
      )}

      {/* Delete dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Видалити тип тари</DialogTitle>
            <DialogDescription>
              {"Ви впевнені, що хочете видалити тип тари \""}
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
