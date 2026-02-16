"use client";

import { ContainerDto } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { uk } from "date-fns/locale";
import { useAuth } from "@/lib/auth-context";

interface ContainersListProps {
  containers: ContainerDto[];
  onEdit?: (container: ContainerDto) => void;
  onDelete?: (container: ContainerDto) => void;
}

export function ContainersList({ containers, onEdit, onDelete }: ContainersListProps) {
  const { isAdmin } = useAuth();

  const getStatusBadgeVariant = (status: string): "success" | "secondary" | "default" => {
    switch (status) {
      case "Full":
        return "success";
      case "Empty":
        return "secondary";
      default:
        return "default";
    }
  };

  const isExpired = (dateString?: string | null) => {
    if (!dateString) return false;
    return new Date(dateString) < new Date();
  };

  const isFilledToday = (dateString?: string | null) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const getRowClass = (container: ContainerDto) => {
    if (container.currentExpirationDate && isExpired(container.currentExpirationDate)) {
      return "bg-gradient-to-r from-red-50/80 to-transparent dark:from-red-900/10 dark:to-transparent border-l-2 border-l-red-400";
    }
    if (container.currentFilledAt && isFilledToday(container.currentFilledAt)) {
      return "bg-gradient-to-r from-primary/5 to-transparent dark:from-primary/5 dark:to-transparent border-l-2 border-l-primary";
    }
    return "";
  };

  return (
    <>
      {/* Mobile View: Cards */}
      <div className="grid gap-4 md:hidden">
        {containers.map((container, index) => (
          <Card key={container.id} className={`${getRowClass(container)} card-accent-top animate-fade-in-up`} style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-bold">
                <Link href={`/containers/${container.code}`} className="hover:underline">
                  📦 {container.code}
                </Link>
              </CardTitle>
              <Badge variant={getStatusBadgeVariant(container.status)}>
                {container.status}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Назва:</span>
                  <span className="font-medium">{container.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Тип:</span>
                  <span>{container.containerTypeName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Об'єм:</span>
                  <span>
                    {container.volume} {container.unit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Продукт:</span>
                  <span>{container.currentProductName || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Вироблено:</span>
                  <span>
                    {container.currentProductionDate
                      ? format(new Date(container.currentProductionDate), "dd.MM.yyyy", { locale: uk })
                      : "-"}
                  </span>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/containers/${container.code}`}>
                      <Eye className="h-4 w-4 mr-1" />
                      Переглянути
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Desktop View: Table */}
      <div className="hidden md:block rounded-xl border border-border/50 overflow-hidden dark:border-white/[0.06]">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Код</TableHead>
              <TableHead>Назва</TableHead>
              <TableHead>Тип</TableHead>
              <TableHead>Об'єм</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead>Поточний продукт</TableHead>
              <TableHead>Дата виробництва</TableHead>
              <TableHead className="text-right">Дії</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {containers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  Немає даних
                </TableCell>
              </TableRow>
            ) : (
              containers.map((container) => (
                <TableRow key={container.id} className={getRowClass(container)}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/containers/${container.code}`}
                      className="hover:underline text-primary"
                    >
                      {container.code}
                    </Link>
                  </TableCell>
                  <TableCell>{container.name}</TableCell>
                  <TableCell>{container.containerTypeName}</TableCell>
                  <TableCell>
                    {container.volume} {container.unit}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(container.status)}>
                      {container.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{container.currentProductName || "-"}</TableCell>
                  <TableCell>
                    {container.currentProductionDate
                      ? format(new Date(container.currentProductionDate), "dd.MM.yyyy", { locale: uk })
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/containers/${container.code}`}>
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">Переглянути</span>
                        </Link>
                      </Button>
                      {isAdmin && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit?.(container)}
                            title="Редагувати"
                          >
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Редагувати</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => onDelete?.(container)}
                            title="Видалити"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Видалити</span>
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
