"use client";

import { use, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { containersApi, getApiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  QrCode,
  Pencil,
  Trash2,
  ArrowLeft,
  Droplets,
  Droplet,
} from "lucide-react";
import { formatDate, formatDateTime, isExpired, cn } from "@/lib/utils";
import { FillContainerDialog } from "@/components/containers/fill-container-dialog";
import { UpdateFillDialog } from "@/components/containers/update-fill-dialog";
import { EditContainerDialog } from "@/components/containers/edit-container-dialog";
import { QrCodeDialog } from "@/components/containers/qr-code-dialog";
import { ContainerHistory } from "@/components/containers/container-history";
import { toast } from "sonner";
import Link from "next/link";

export default function ContainerDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const { isAdmin } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [fillOpen, setFillOpen] = useState(false);
  const [updateFillOpen, setUpdateFillOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [emptyOpen, setEmptyOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const { data: container, isLoading } = useQuery({
    queryKey: ["container", code],
    queryFn: () => containersApi.getByCode(code),
  });

  const { data: history } = useQuery({
    queryKey: ["container-history", container?.id],
    queryFn: () => containersApi.getHistory(container!.id),
    enabled: !!container?.id,
  });

  const handleEmpty = async () => {
    if (!container) return;
    setActionLoading(true);
    try {
      await containersApi.empty(container.id);
      toast.success("Тара спорожнена успішно");
      queryClient.invalidateQueries({ queryKey: ["container", code] });
      queryClient.invalidateQueries({ queryKey: ["container-history"] });
      queryClient.invalidateQueries({ queryKey: ["containers"] });
      setEmptyOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!container) return;
    setActionLoading(true);
    try {
      await containersApi.delete(container.id);
      toast.success("Тару видалено успішно");
      queryClient.invalidateQueries({ queryKey: ["containers"] });
      router.push("/containers");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </div>
    );
  }

  if (!container) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <p className="text-lg text-muted-foreground">Тару не знайдено</p>
        <Link href="/containers">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Повернутись до списку
          </Button>
        </Link>
      </div>
    );
  }

  const isFull = container.status === "Full";
  const expired = isExpired(container.currentExpirationDate);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link href="/containers" className="md:hidden">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Тара {container.code}</h1>
            <p className="text-muted-foreground">{container.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => setQrOpen(true)}>
            <QrCode className="h-4 w-4 mr-1" />
            QR-код
          </Button>
          {isAdmin && (
            <>
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4 mr-1" />
                Редагувати
              </Button>
              <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-4 w-4 mr-1" />
                Видалити
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Basic Info */}
      <div className="rounded-lg border bg-card p-4 lg:p-6">
        <h2 className="text-lg font-semibold mb-4">Основна інформація</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem label="Код" value={container.code} mono />
          <InfoItem label="Назва" value={container.name} />
          <InfoItem label="Тип тари" value={container.containerTypeName} />
          <InfoItem label="Об'єм" value={`${container.volume} ${container.unit}`} />
          <div>
            <p className="text-sm text-muted-foreground">Статус</p>
            <Badge variant={isFull ? "success" : "secondary"} className="mt-1">
              {isFull ? "Заповнена" : "Порожня"}
            </Badge>
          </div>
          <InfoItem label="Створено" value={formatDateTime(container.createdAt)} />
          {container.meta && (
            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-muted-foreground">Meta</p>
              <pre className="mt-1 rounded-md bg-muted p-2 text-xs font-mono overflow-x-auto">
                {(() => {
                  try {
                    return JSON.stringify(JSON.parse(container.meta), null, 2);
                  } catch {
                    return container.meta;
                  }
                })()}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Current content */}
      <div className="rounded-lg border bg-card p-4 lg:p-6">
        <h2 className="text-lg font-semibold mb-4">Поточний вміст</h2>
        {isFull ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <InfoItem label="Продукт" value={container.currentProductName || "-"} />
              <InfoItem
                label="Кількість"
                value={
                  container.currentQuantity
                    ? `${container.currentQuantity} ${container.unit}`
                    : "-"
                }
              />
              <InfoItem
                label="Дата виробництва"
                value={formatDate(container.currentProductionDate)}
              />
              <div>
                <p className="text-sm text-muted-foreground">Термін придатності</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-medium">
                    {formatDate(container.currentExpirationDate)}
                  </span>
                  {expired && <Badge variant="destructive">Прострочено</Badge>}
                </div>
              </div>
              <InfoItem label="Заповнено" value={formatDateTime(container.currentFilledAt)} />
            </div>
            <div className="flex flex-col gap-2 mt-4 sm:flex-row">
              <Button onClick={() => setUpdateFillOpen(true)} variant="outline" className="w-full sm:w-auto">
                <Pencil className="h-4 w-4 mr-2" />
                Редагувати вміст
              </Button>
              <Button
                onClick={() => setEmptyOpen(true)}
                variant="destructive"
                className="w-full sm:w-auto"
              >
                <Droplet className="h-4 w-4 mr-2" />
                Спорожнити тару
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-start gap-3">
            <p className="text-muted-foreground">Тара порожня</p>
            <Button onClick={() => setFillOpen(true)} variant="success" className="w-full sm:w-auto">
              <Droplets className="h-4 w-4 mr-2" />
              Заповнити тару
            </Button>
          </div>
        )}
      </div>

      {/* History */}
      <div className="rounded-lg border bg-card p-4 lg:p-6">
        <h2 className="text-lg font-semibold mb-4">Історія наповнень</h2>
        {history && history.length > 0 ? (
          <ContainerHistory fills={history} />
        ) : (
          <p className="text-muted-foreground text-sm">Немає записів</p>
        )}
      </div>

      {/* Dialogs */}
      {container && (
        <>
          <FillContainerDialog
            open={fillOpen}
            onOpenChange={setFillOpen}
            container={container}
          />
          <UpdateFillDialog
            open={updateFillOpen}
            onOpenChange={setUpdateFillOpen}
            container={container}
          />
          <EditContainerDialog
            open={editOpen}
            onOpenChange={setEditOpen}
            container={container}
          />
          <QrCodeDialog
            open={qrOpen}
            onOpenChange={setQrOpen}
            containerCode={container.code}
          />
        </>
      )}

      {/* Empty confirmation */}
      <Dialog open={emptyOpen} onOpenChange={setEmptyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Спорожнити тару</DialogTitle>
            <DialogDescription>
              Ви впевнені, що хочете спорожнити тару {container.code}?
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-md bg-muted p-3 text-sm">
            <p>Поточний продукт: <strong>{container.currentProductName}</strong></p>
            <p>Кількість: <strong>{container.currentQuantity} {container.unit}</strong></p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmptyOpen(false)}>Скасувати</Button>
            <Button variant="destructive" onClick={handleEmpty} disabled={actionLoading}>
              {actionLoading ? "Спорожнення..." : "Спорожнити"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Видалити тару</DialogTitle>
            <DialogDescription>
              Ви впевнені, що хочете видалити тару {container.code}? Цю дію неможливо скасувати.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Скасувати</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={actionLoading}>
              {actionLoading ? "Видалення..." : "Видалити"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InfoItem({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={cn("text-sm font-medium mt-0.5", mono && "font-mono")}>{value}</p>
    </div>
  );
}
