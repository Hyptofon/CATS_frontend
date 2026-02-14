"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { containerTypesApi, productTypesApi } from "@/lib/api";
import { ContainerTypesList } from "@/components/container-types/container-types-list";
import { CreateContainerTypeDialog } from "@/components/container-types/create-container-type-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";

export default function ContainerTypesPage() {
  const [createOpen, setCreateOpen] = useState(false);

  const { data: containerTypes, isLoading } = useQuery({
    queryKey: ["containerTypes"],
    queryFn: containerTypesApi.getAll,
  });

  const { data: productTypes } = useQuery({
    queryKey: ["productTypes"],
    queryFn: productTypesApi.getAll,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-balance">
          Типи тари
          {containerTypes && (
            <span className="text-muted-foreground font-normal text-lg ml-2">
              ({containerTypes.length})
            </span>
          )}
        </h1>
        <Button onClick={() => setCreateOpen(true)} className="hidden md:flex">
          <Plus className="h-4 w-4 mr-2" />
          Створити тип
        </Button>
        <button
          onClick={() => setCreateOpen(true)}
          className="fixed bottom-20 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg lg:hidden md:hidden"
          aria-label="Створити тип тари"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <ContainerTypesList
          containerTypes={containerTypes || []}
          productTypes={productTypes || []}
        />
      )}

      <CreateContainerTypeDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        productTypes={productTypes || []}
      />
    </div>
  );
}
