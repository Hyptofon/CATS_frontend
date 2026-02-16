"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { containerTypesApi, getApiErrorMessage } from "@/lib/api";
import { ContainerTypesList } from "@/components/container-types/container-types-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
import { CreateContainerTypeDialog } from "@/components/container-types/create-container-type-dialog";
import { ContainerTypeDto } from "@/types";
import { toast } from "sonner";

export default function ContainerTypesPage() {
  const { isAdmin } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingType, setEditingType] = useState<ContainerTypeDto | null>(null);
  const queryClient = useQueryClient();

  const { data: types, isLoading } = useQuery({
    queryKey: ["containerTypes"],
    queryFn: containerTypesApi.getAll,
  });

  const handleDelete = async (id: number) => {
    if (confirm("Ви впевнені, що хочете видалити цей тип тари? Це може спричинити проблеми з існуючою тарою цього типу.")) {
      try {
        await containerTypesApi.delete(id);
        toast.success("Тип тари видалено");
        queryClient.invalidateQueries({ queryKey: ["containerTypes"] });
      } catch (error) {
        toast.error(getApiErrorMessage(error));
      }
    }
  };

  const handleEdit = (type: ContainerTypeDto) => {
    setEditingType(type);
    setCreateOpen(true);
  };

  const handleOpenChange = (open: boolean) => {
    setCreateOpen(open);
    if (!open) setEditingType(null); // Reset editing state on close
  };

  if (!isAdmin) {
    return <div>Доступ заборонено</div>;
  }

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight"><span className="gradient-text">Типи тари</span></h1>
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
        <ContainerTypesList
          types={types || []}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      )}

      <CreateContainerTypeDialog
        open={createOpen}
        onOpenChange={handleOpenChange}
        typeToEdit={editingType}
      />
    </div>
  );
}
