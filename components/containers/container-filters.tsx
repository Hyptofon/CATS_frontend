"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import type { ContainerTypeDto, ProductDto, ProductTypeDto, SearchContainersDto } from "@/types";
import { ContainerStatus } from "@/types";
import { DatePicker } from "@/components/ui/date-picker";

interface ContainerFiltersProps {
  filters: SearchContainersDto;
  onFiltersChange: (filters: SearchContainersDto) => void;
  containerTypes: ContainerTypeDto[];
  products: ProductDto[];
  productTypes: ProductTypeDto[];
}

export function ContainerFilters({
  filters,
  onFiltersChange,
  containerTypes,
  products,
  productTypes,
}: ContainerFiltersProps) {
  const update = (partial: Partial<SearchContainersDto>) => {
    onFiltersChange({ ...filters, ...partial });
  };

  return (
    <div className="rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm p-4 dark:bg-card/40 dark:border-white/[0.06]">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Search */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="search">Пошук</Label>
          <Input
            id="search"
            placeholder="Код, назва, meta..."
            value={filters.searchTerm || ""}
            onChange={(e) => update({ searchTerm: e.target.value || undefined })}
          />
        </div>

        {/* Container Type */}
        <div className="flex flex-col gap-1.5">
          <Label>Тип тари</Label>
          <Select
            value={filters.containerTypeId?.toString() || "all"}
            onValueChange={(v) =>
              update({ containerTypeId: v === "all" ? undefined : Number(v) })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Всі" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Всі</SelectItem>
              {containerTypes.map((ct) => (
                <SelectItem key={ct.id} value={ct.id.toString()}>
                  {ct.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div className="flex flex-col gap-1.5">
          <Label>Статус</Label>
          <Select
            value={filters.status || "all"}
            onValueChange={(v) =>
              update({
                status: v === "all" ? undefined : (v as ContainerStatus),
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Всі" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Всі</SelectItem>
              <SelectItem value={ContainerStatus.Empty}>Порожня</SelectItem>
              <SelectItem value={ContainerStatus.Full}>Заповнена</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Product Type */}
        <div className="flex flex-col gap-1.5">
          <Label>Тип продукту</Label>
          <Select
            value={filters.currentProductTypeId?.toString() || "all"}
            onValueChange={(v) =>
              update({ currentProductTypeId: v === "all" ? undefined : Number(v) })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Всі" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Всі</SelectItem>
              {productTypes.map((pt) => (
                <SelectItem key={pt.id} value={pt.id.toString()}>
                  {pt.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Product */}
        <div className="flex flex-col gap-1.5">
          <Label>Продукт</Label>
          <Select
            value={filters.currentProductId?.toString() || "all"}
            onValueChange={(v) =>
              update({ currentProductId: v === "all" ? undefined : Number(v) })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Всі" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Всі</SelectItem>
              {products.map((p) => (
                <SelectItem key={p.id} value={p.id.toString()}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>



        {/* Production date */}
        <div className="flex flex-col gap-1.5">
          <Label>Дата виробництва</Label>
          <DatePicker
            date={filters.productionDate ? new Date(filters.productionDate) : undefined}
            onSelect={(date) =>
              update({ productionDate: date ? date.toISOString() : undefined })
            }
            placeholder="Оберіть дату"
          />
        </div>

        {/* Checkboxes */}
        <div className="flex flex-col gap-3 justify-end">
          <div className="flex items-center gap-2">
            <Checkbox
              id="showExpired"
              checked={filters.showExpired || false}
              onCheckedChange={(checked) =>
                update({ showExpired: checked === true ? true : undefined })
              }
            />
            <Label htmlFor="showExpired" className="font-normal cursor-pointer">
              Прострочені
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="filledToday"
              checked={!!filters.filledToday}
              onCheckedChange={(checked) =>
                update({
                  filledToday: checked === true ? new Date().toISOString() : undefined,
                })
              }
            />
            <Label htmlFor="filledToday" className="font-normal cursor-pointer">
              Заповнено сьогодні
            </Label>
          </div>
        </div>
      </div>
    </div>
  );
}
