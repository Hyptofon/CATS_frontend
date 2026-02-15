"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { containersApi, containerTypesApi, productsApi, productTypesApi } from "@/lib/api";
import { ContainersList } from "@/components/containers/containers-list";
import { ContainerFilters } from "@/components/containers/container-filters";
import { CreateContainerDialog } from "@/components/containers/create-container-dialog";
import { EditContainerDialog } from "@/components/containers/edit-container-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Filter, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import type { ContainerDto, SearchContainersDto } from "@/types";

import { useDebounce } from "@/lib/use-debounce";

export default function ContainersPage() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState<SearchContainersDto>({});
  const [showFilters, setShowFilters] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingContainer, setEditingContainer] = useState<ContainerDto | null>(null);
  const [deletingContainer, setDeletingContainer] = useState<ContainerDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce filters to avoid excessive API calls
  const debouncedFilters = useDebounce(filters, 500);
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    if (!deletingContainer) return;

    setIsDeleting(true);
    try {
      await containersApi.delete(deletingContainer.id);
      toast.success("Тару видалено успішно");
      // Invalidate both relevant queries
      queryClient.invalidateQueries({ queryKey: ["containers"] });
    } catch (error) {
      // @ts-ignore
      const message = error?.response?.data?.detail || "Не вдалося видалити тару";
      toast.error(message);
    } finally {
      setIsDeleting(false);
      setDeletingContainer(null);
    }
  };

  const hasFilters = Object.values(filters).some(
    (v) => v !== undefined && v !== null && v !== ""
  );

  const { data: containers, isLoading } = useQuery({
    queryKey: ["containers", debouncedFilters],
    queryFn: () =>
      hasFilters ? containersApi.search(debouncedFilters) : containersApi.getAll(),
  });

  const { data: containerTypes } = useQuery({
    queryKey: ["containerTypes"],
    queryFn: containerTypesApi.getAll,
  });

  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: productsApi.getAll,
  });

  const { data: productTypes } = useQuery({
    queryKey: ["productTypes"],
    queryFn: productTypesApi.getAll,
  });

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-balance">
          Тара
          {containers && (
            <span className="text-muted-foreground font-normal text-lg ml-2">
              ({containers.length})
            </span>
          )}
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden"
          >
            <Filter className="h-4 w-4 mr-1" />
            Фільтри
          </Button>
          {isAdmin && (
            <>
              <Button onClick={() => setCreateOpen(true)} className="hidden md:flex">
                <Plus className="h-4 w-4 mr-2" />
                Створити тару
              </Button>
              {/* Mobile FAB */}
              <button
                onClick={() => setCreateOpen(true)}
                className="fixed bottom-20 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg lg:hidden md:hidden"
                aria-label="Створити тару"
              >
                <Plus className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className={showFilters ? "block" : "hidden lg:block"}>
        <ContainerFilters
          filters={filters}
          onFiltersChange={setFilters}
          containerTypes={containerTypes || []}
          products={products || []}
          productTypes={productTypes || []}
        />
        {hasFilters && (
          <div className="flex justify-end mt-2">
            <Button variant="ghost" size="sm" onClick={() => setFilters({})}>
              <X className="h-4 w-4 mr-1" />
              Скинути фільтри
            </Button>
          </div>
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
        <ContainersList
          containers={containers || []}
          onEdit={setEditingContainer}
          onDelete={setDeletingContainer}
        />
      )}

      {/* Dialogs */}
      {isAdmin && (
        <>
          <CreateContainerDialog
            open={createOpen}
            onOpenChange={setCreateOpen}
            containerTypes={containerTypes || []}
          />

          {editingContainer && (
            <EditContainerDialog
              open={!!editingContainer}
              onOpenChange={(open) => !open && setEditingContainer(null)}
              container={editingContainer}
            />
          )}

          <ConfirmDialog
            open={!!deletingContainer}
            onOpenChange={(open) => !open && setDeletingContainer(null)}
            title="Видалити тару?"
            description={`Ви дійсно хочете видалити тару ${deletingContainer?.code}? Цю дію неможливо скасувати.`}
            onConfirm={handleDelete}
            isLoading={isDeleting}
            variant="destructive"
            confirmLabel="Видалити"
          />
        </>
      )}
    </div>
  );
}
