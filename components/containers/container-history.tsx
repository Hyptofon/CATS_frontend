"use client";

import type { ContainerFillDto } from "@/types";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDateTime, cn } from "@/lib/utils";

interface ContainerHistoryProps {
  fills: ContainerFillDto[];
}

export function ContainerHistory({ fills }: ContainerHistoryProps) {
  const sorted = [...fills].sort(
    (a, b) => new Date(b.filledDate).getTime() - new Date(a.filledDate).getTime()
  );

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Продукт</th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Кількість</th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Виробництво</th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Заповнено</th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Спорожнено</th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Придатність</th>
              <th className="px-3 py-2 text-left font-medium text-muted-foreground">Статус</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((fill) => {
              const isActive = !fill.emptiedDate;
              return (
                <tr
                  key={fill.id}
                  className={cn(
                    "border-b transition-colors",
                    isActive && "bg-success/5"
                  )}
                >
                  <td className="px-3 py-2 font-medium">{fill.productName}</td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {fill.quantity} {fill.unit}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{formatDate(fill.productionDate)}</td>
                  <td className="px-3 py-2 text-muted-foreground">{formatDateTime(fill.filledDate)}</td>
                  <td className="px-3 py-2 text-muted-foreground">{formatDateTime(fill.emptiedDate)}</td>
                  <td className="px-3 py-2 text-muted-foreground">{formatDate(fill.expirationDate)}</td>
                  <td className="px-3 py-2">
                    <Badge variant={isActive ? "success" : "secondary"}>
                      {isActive ? "Active" : "Closed"}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {sorted.map((fill) => {
          const isActive = !fill.emptiedDate;
          return (
            <div
              key={fill.id}
              className={cn(
                "rounded-lg border p-3",
                isActive && "border-success/30 bg-success/5"
              )}
            >
              <div className="flex items-start justify-between">
                <p className="font-medium">{fill.productName}</p>
                <Badge variant={isActive ? "success" : "secondary"}>
                  {isActive ? "Active" : "Closed"}
                </Badge>
              </div>
              <div className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
                <span>Кількість: {fill.quantity} {fill.unit}</span>
                <span>Вироблено: {formatDate(fill.productionDate)}</span>
                <span>Заповнено: {formatDateTime(fill.filledDate)}</span>
                <span>Спорожнено: {formatDateTime(fill.emptiedDate)}</span>
                <span>Придатність: {formatDate(fill.expirationDate)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
