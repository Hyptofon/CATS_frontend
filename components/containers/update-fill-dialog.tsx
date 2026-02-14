"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { containersApi, productsApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { updateContainerFillSchema, type UpdateContainerFillFormData } from "@/lib/validators";
import type { ContainerDto } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDateForInput } from "@/lib/utils";
import { useEffect } from "react";

interface UpdateFillDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  container: ContainerDto;
}

export function UpdateFillDialog({ open, onOpenChange, container }: UpdateFillDialogProps) {
  const queryClient = useQueryClient();

  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: productsApi.getAll,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<UpdateContainerFillFormData>({
    resolver: zodResolver(updateContainerFillSchema),
  });

  useEffect(() => {
    if (open && container) {
      reset({
        productId: container.currentProductId,
        quantity: container.currentQuantity || 0,
        unit: container.unit,
        productionDate: formatDateForInput(container.currentProductionDate),
        expirationDate: formatDateForInput(container.currentExpirationDate),
      });
    }
  }, [open, container, reset]);

  const selectedProductId = watch("productId");

  const onSubmit = async (data: UpdateContainerFillFormData) => {
    try {
      await containersApi.updateFill(container.id, {
        productId: data.productId,
        quantity: data.quantity,
        unit: data.unit,
        productionDate: new Date(data.productionDate).toISOString(),
        expirationDate: new Date(data.expirationDate).toISOString(),
      });
      toast.success("Вміст тари оновлено успішно");
      queryClient.invalidateQueries({ queryKey: ["container", container.code] });
      queryClient.invalidateQueries({ queryKey: ["container-history"] });
      queryClient.invalidateQueries({ queryKey: ["containers"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof UpdateContainerFillFormData, { message: messages[0] });
        });
      } else {
        toast.error(getApiErrorMessage(error));
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Редагувати вміст тари {container.code}</DialogTitle>
          <DialogDescription>Змініть дані поточного наповнення</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Продукт</Label>
            <Select
              value={selectedProductId?.toString() || ""}
              onValueChange={(v) => setValue("productId", Number(v))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Оберіть продукт" />
              </SelectTrigger>
              <SelectContent>
                {(products || []).map((p) => (
                  <SelectItem key={p.id} value={p.id.toString()}>
                    {p.name} ({p.productTypeName})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.productId && <p className="text-xs text-destructive">{errors.productId.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="uf-quantity">Кількість <span className="text-destructive">*</span></Label>
              <Input id="uf-quantity" type="number" step="0.001" {...register("quantity")} />
              {errors.quantity && <p className="text-xs text-destructive">{errors.quantity.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="uf-unit">Одиниця</Label>
              <Input id="uf-unit" {...register("unit")} disabled />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="uf-prodDate">Дата виробництва <span className="text-destructive">*</span></Label>
            <Input id="uf-prodDate" type="date" {...register("productionDate")} />
            {errors.productionDate && <p className="text-xs text-destructive">{errors.productionDate.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="uf-expDate">Термін придатності <span className="text-destructive">*</span></Label>
            <Input id="uf-expDate" type="date" {...register("expirationDate")} />
            {errors.expirationDate && <p className="text-xs text-destructive">{errors.expirationDate.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Скасувати</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Збереження..." : "Зберегти"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
