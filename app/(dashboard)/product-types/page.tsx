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

export default function ProductTypesPage() {
  const { isAdmin } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingType, setEditingType] = useState<ProductTypeDto | null>(null);
  const queryClient = useQueryClient();

  const { data: types, isLoading } = useQuery({
    queryKey: ["productTypes"],
    queryFn: productTypesApi.getAll,
  });

  const handleDelete = async (id: number) => {
    if (confirm("Ви впевнені, що хочете видалити цей тип продукту? Це може призвести до проблем з існуючими продуктами.")) {
      try {
        await productTypesApi.delete(id);
        toast.success("Тип продукту видалено");
        queryClient.invalidateQueries({ queryKey: ["productTypes"] });
      } catch (error) {
        toast.error(getApiErrorMessage(error));
      }
    }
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
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Типи продуктів</h1>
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
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      )}

      <CreateProductTypeDialog
        open={createOpen}
        onOpenChange={handleOpenChange}
        typeToEdit={editingType}
      />
    </div>
  );
}
