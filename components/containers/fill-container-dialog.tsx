"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { containersApi, productsApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { fillContainerSchema, type FillContainerFormData } from "@/lib/validators";
import type { ContainerDto } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { todayISO } from "@/lib/utils";
import { addDays, format } from "date-fns";
import { useEffect } from "react";

interface FillContainerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  container: ContainerDto;
}

export function FillContainerDialog({ open, onOpenChange, container }: FillContainerDialogProps) {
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
  } = useForm<FillContainerFormData>({
    resolver: zodResolver(fillContainerSchema),
    defaultValues: {
      productId: 0,
      quantity: 0,
      unit: container.unit,
      productionDate: todayISO(),
      expirationDate: "",
    },
  });

  const selectedProductId = watch("productId");
  const productionDate = watch("productionDate");

  // Auto-calculate expiration date
  useEffect(() => {
    if (!selectedProductId || !productionDate || !products) return;
    const product = products.find((p) => p.id === Number(selectedProductId));
    if (product?.shelfLifeDays) {
      const expDate = addDays(new Date(productionDate), product.shelfLifeDays);
      setValue("expirationDate", format(expDate, "yyyy-MM-dd"));
    }
  }, [selectedProductId, productionDate, products, setValue]);

  const onSubmit = async (data: FillContainerFormData) => {
    try {
      await containersApi.fill(container.id, {
        productId: data.productId,
        quantity: data.quantity,
        unit: data.unit,
        productionDate: new Date(data.productionDate).toISOString(),
        expirationDate: data.expirationDate
          ? new Date(data.expirationDate).toISOString()
          : null,
      });
      toast.success("Тара заповнена успішно");
      queryClient.invalidateQueries({ queryKey: ["container", container.code] });
      queryClient.invalidateQueries({ queryKey: ["container-history"] });
      queryClient.invalidateQueries({ queryKey: ["containers"] });
      reset();
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof FillContainerFormData, { message: messages[0] });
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
          <DialogTitle>Заповнити тару {container.code}</DialogTitle>
          <DialogDescription>
            Оберіть продукт та вкажіть кількість
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {/* Product */}
          <div className="flex flex-col gap-1.5">
            <Label>Продукт <span className="text-destructive">*</span></Label>
            <Select
              value={selectedProductId ? selectedProductId.toString() : ""}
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

          {/* Quantity + Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quantity">Кількість <span className="text-destructive">*</span></Label>
              <Input id="quantity" type="number" step="0.001" placeholder="0.000" {...register("quantity")} />
              <p className="text-xs text-muted-foreground">
                Макс: {container.volume} {container.unit}
              </p>
              {errors.quantity && <p className="text-xs text-destructive">{errors.quantity.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="fill-unit">Одиниця</Label>
              <Input id="fill-unit" {...register("unit")} disabled />
            </div>
          </div>

          {/* Production Date */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="productionDate">Дата виробництва <span className="text-destructive">*</span></Label>
            <Input id="productionDate" type="date" {...register("productionDate")} />
            {errors.productionDate && <p className="text-xs text-destructive">{errors.productionDate.message}</p>}
          </div>

          {/* Expiration Date */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="expirationDate">Термін придатності</Label>
            <Input id="expirationDate" type="date" {...register("expirationDate")} />
            {errors.expirationDate && <p className="text-xs text-destructive">{errors.expirationDate.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Скасувати</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Заповнення..." : "Заповнити"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
