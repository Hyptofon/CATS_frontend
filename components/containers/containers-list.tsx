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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Full":
        return "bg-green-500 hover:bg-green-600";
      case "Empty":
        return "bg-gray-500 hover:bg-gray-600";
      default:
        return "bg-blue-500 hover:bg-blue-600";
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
      return "bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20";
    }
    if (container.currentFilledAt && isFilledToday(container.currentFilledAt)) {
      return "bg-blue-50 dark:bg-blue-900/10 hover:bg-blue-100 dark:hover:bg-blue-900/20";
    }
    return "";
  };

  return (
    <>
      {/* Mobile View: Cards */}
      <div className="grid gap-4 md:hidden">
        {containers.map((container) => (
          <Card key={container.id} className={getRowClass(container)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-bold">
                <Link href={`/containers/${container.code}`} className="hover:underline">
                  📦 {container.code}
                </Link>
              </CardTitle>
              <Badge className={getStatusColor(container.status)}>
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
      <div className="hidden md:block rounded-md border">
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
                    <Badge className={getStatusColor(container.status)}>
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
