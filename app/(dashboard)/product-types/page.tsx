"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { productTypesApi, getApiErrorMessage } from "@/lib/api";
import { ProductTypesList } from "@/components/product-types/product-types-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
import { CreateProductTypeDialog } from "@/components/product-types/create-product-type-dialog";
import { ProductTypeDto } from "@/types";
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

export default function ProductTypesPage() {
  const { isAdmin } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingType, setEditingType] = useState<ProductTypeDto | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: types, isLoading } = useQuery({
    queryKey: ["productTypes"],
    queryFn: productTypesApi.getAll,
  });

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await productTypesApi.delete(deleteId);
      toast.success("Тип продукту видалено");
      queryClient.invalidateQueries({ queryKey: ["productTypes"] });
    } catch (error) {
      const message = getApiErrorMessage(error);
      if (message.includes("is used by existing products")) {
        toast.error("Не можна видалити цей тип продукту, оскільки він використовується існуючими продуктами.");
      } else {
        toast.error(message);
      }
    } finally {
      setDeleteId(null);
    }
  };

  const handleDeleteClick = (id: number) => {
    setDeleteId(id);
  };

  const handleEdit = (type: ProductTypeDto) => {
    setEditingType(type);
    setCreateOpen(true);
  };

  const handleOpenChange = (open: boolean) => {
    setCreateOpen(open);
    if (!open) setEditingType(null);
  };

  if (!isAdmin) {
    return <div>Доступ заборонено</div>;
  }

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight"><span className="gradient-text">Типи продуктів</span></h1>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Створити тип
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <ProductTypesList
          types={types || []}
          onDelete={handleDeleteClick}
          onEdit={handleEdit}
        />
      )}

      <CreateProductTypeDialog
        open={createOpen}
        onOpenChange={handleOpenChange}
        typeToEdit={editingType}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ви впевнені?</AlertDialogTitle>
            <AlertDialogDescription>
              Ви впевнені, що хочете видалити цей тип продукту?
              <br />
              Якщо до цього типу прив'язані існуючі продукти, система <strong>не дозволить</strong> видалення.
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
