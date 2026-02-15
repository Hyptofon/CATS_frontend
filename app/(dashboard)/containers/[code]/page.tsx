"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { containersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { QrCodeDialog } from "@/components/containers/qr-code-dialog";
import { ArrowLeft, Edit, Milk, Droplets, QrCode } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";
import { uk } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { FillContainerDialog } from "@/components/containers/fill-container-dialog";

export default function ContainerDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;
  const { isAdmin, isOperator } = useAuth();
  const [fillOpen, setFillOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const { data: container, isLoading, refetch } = useQuery({
    queryKey: ["containers", code],
    queryFn: () => containersApi.getByCode(code),
    enabled: !!code,
  });

  const { data: history } = useQuery({
    queryKey: ["containerHistory", code],
    queryFn: () => containersApi.getHistory(container!.id),
    enabled: !!container?.id,
  });

  const handleEmpty = async () => {
    if (!container) return;
    if (confirm("Ви впевнені, що хочете спорожнити цю тару?")) {
      try {
        await containersApi.empty(container.id);
        toast.success("Тара спорожнена");
        refetch();
      } catch (error) {
        toast.error("Помилка при спорожненні тари");
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-[200px] w-full" />
      </div>
    );
  }

  if (!container) {
    return <div>Тару не знайдено</div>;
  }

  const isFull = container.status === "Full";

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/containers">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            {container.name}
            <Badge variant={isFull ? "default" : "secondary"}>
              {container.status}
            </Badge>
          </h1>
          <span className="text-muted-foreground text-sm">{container.code}</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Main Info */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Інформація</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-muted-foreground">Тип тари:</div>
              <div className="font-medium">{container.containerTypeName}</div>

              <div className="text-muted-foreground">Об'єм:</div>
              <div>{container.volume} {container.unit}</div>

              <div className="text-muted-foreground">Продукт:</div>
              <div>{container.currentProductName || "-"}</div>

              <div className="text-muted-foreground">Заповнено:</div>
              <div>{container.currentFilledAt ? format(new Date(container.currentFilledAt), "PPP p", { locale: uk }) : "-"}</div>

              <div className="text-muted-foreground">Придатний до:</div>
              <div className={container.currentExpirationDate && new Date(container.currentExpirationDate) < new Date() ? "text-destructive font-bold" : ""}>
                {container.currentExpirationDate ? format(new Date(container.currentExpirationDate), "PPP", { locale: uk }) : "-"}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Дії</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {(isAdmin || isOperator) && (
              <>
                {!isFull ? (
                  <Button className="w-full" onClick={() => setFillOpen(true)}>
                    <Milk className="mr-2 h-4 w-4" />
                    Наповнити
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full text-destructive hover:text-destructive" onClick={handleEmpty}>
                    <Droplets className="mr-2 h-4 w-4" />
                    Спорожнити
                  </Button>
                )}
              </>
            )}

            {isAdmin && (
              <Button variant="ghost" className="w-full justify-start">
                <Edit className="mr-2 h-4 w-4" />
                Редагувати параметри
              </Button>
            )}

            <Button variant="outline" className="w-full justify-start" onClick={() => setQrOpen(true)}>
              <QrCode className="mr-2 h-4 w-4" />
              QR-код
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle>Історія</CardTitle>
        </CardHeader>
        <CardContent>
          {history && history.length > 0 ? (
            <div className="space-y-4">
              {history.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center border-b pb-2 last:border-0">
                  <div>
                    <div className="font-medium">{item.productName}</div>
                    <div className="text-xs text-muted-foreground">
                      {format(new Date(item.filledDate), "PPP p", { locale: uk })}
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <div>{item.quantity} {item.unit}</div>
                    {item.emptiedDate && (
                      <div className="text-xs text-muted-foreground">
                        Спорожнено: {format(new Date(item.emptiedDate), "PPP p", { locale: uk })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-muted-foreground text-sm">Історія порожня</div>
          )}
        </CardContent>
      </Card>

      {fillOpen && container && (
        <FillContainerDialog
          open={fillOpen}
          onOpenChange={setFillOpen}
          containerId={container.id}
          containerName={container.name}
          defaultUnit={container.unit}
          maxVolume={container.volume}
        />
      )}

      {container && (
        <QrCodeDialog
          open={qrOpen}
          onOpenChange={setQrOpen}
          containerCode={container.code}
        />
      )}
    </div>
  );
}
