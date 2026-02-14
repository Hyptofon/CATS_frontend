"use client";

import Link from "next/link";
import type { ContainerDto } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { cn, formatDate, isExpired, isFilledToday } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { containersApi, getApiErrorMessage } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface ContainersListProps {
  containers: ContainerDto[];
}

export function ContainersList({ containers }: ContainersListProps) {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<ContainerDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await containersApi.delete(deleteTarget.id);
      toast.success("Тару видалено успішно");
      queryClient.invalidateQueries({ queryKey: ["containers"] });
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  if (containers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-muted-foreground text-lg">Тари не знайдено</p>
        <p className="text-muted-foreground text-sm mt-1">
          Спробуйте змінити фільтри або створіть нову тару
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
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Код</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Назва</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Тип</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">{"Об'єм"}</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Статус</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Продукт</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Виробництво</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Дії</th>
            </tr>
          </thead>
          <tbody>
            {containers.map((container) => {
              const expired = isExpired(container.currentExpirationDate);
              const filledTdy = isFilledToday(container.currentFilledAt);
              return (
                <tr
                  key={container.id}
                  className={cn(
                    "border-b transition-colors hover:bg-muted/50",
                    expired && "bg-destructive/5",
                    filledTdy && !expired && "bg-primary/5"
                  )}
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/containers/${container.code}`}
                      className="font-mono font-medium text-primary hover:underline"
                    >
                      {container.code}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-medium">{container.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{container.containerTypeName}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {container.volume} {container.unit}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={container.status === "Full" ? "success" : "secondary"}>
                      {container.status === "Full" ? "Заповнена" : "Порожня"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {container.currentProductName || "-"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(container.currentProductionDate)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/containers/${container.code}`}>
                        <Button variant="ghost" size="icon" aria-label="Переглянути">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      {isAdmin && (
                        <>
                          <Link href={`/containers/${container.code}`}>
                            <Button variant="ghost" size="icon" aria-label="Редагувати">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Видалити"
                            onClick={() => setDeleteTarget(container)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {containers.map((container) => {
          const expired = isExpired(container.currentExpirationDate);
          const filledTdy = isFilledToday(container.currentFilledAt);
          return (
            <Link
              key={container.id}
              href={`/containers/${container.code}`}
              className={cn(
                "rounded-lg border bg-card p-4 transition-colors hover:bg-muted/50",
                expired && "border-destructive/30 bg-destructive/5",
                filledTdy && !expired && "border-primary/30 bg-primary/5"
              )}
            >
              <div className="flex items-start justify-between">
                <span className="font-mono font-medium text-primary">{container.code}</span>
                <Badge variant={container.status === "Full" ? "success" : "secondary"}>
                  {container.status === "Full" ? "Заповнена" : "Порожня"}
                </Badge>
              </div>
              <p className="mt-1 font-medium text-foreground">{container.name}</p>
              <div className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
                <span>Тип: {container.containerTypeName}</span>
                <span>
                  {"Об'єм"}: {container.volume} {container.unit}
                </span>
                <span>Продукт: {container.currentProductName || "-"}</span>
                <span>Виробництво: {formatDate(container.currentProductionDate)}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Delete dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Видалити тару</DialogTitle>
            <DialogDescription>
              Ви впевнені, що хочете видалити тару {deleteTarget?.code}? Цю дію неможливо скасувати.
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
