"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { productsApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createProductSchema, type CreateProductFormData } from "@/lib/validators";
import type { ProductTypeDto } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CreateProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productTypes: ProductTypeDto[];
}

export function CreateProductDialog({
  open,
  onOpenChange,
  productTypes,
}: CreateProductDialogProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: "",
      description: "",
      productTypeId: 0,
      shelfLifeDays: undefined,
    },
  });

  const selectedTypeId = watch("productTypeId");

  const handleTypeChange = (value: string) => {
    const typeId = Number(value);
    setValue("productTypeId", typeId);
    const pt = productTypes.find((t) => t.id === typeId);
    if (pt?.shelfLifeDays) {
      setValue("shelfLifeDays", pt.shelfLifeDays);
    }
  };

  const onSubmit = async (data: CreateProductFormData) => {
    try {
      await productsApi.create({
        name: data.name,
        description: data.description || null,
        productTypeId: data.productTypeId,
        shelfLifeDays: data.shelfLifeDays ? Number(data.shelfLifeDays) : null,
      });
      toast.success("Продукт створено успішно");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      reset();
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof CreateProductFormData, {
            message: messages[0],
          });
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
          <DialogTitle>Створити продукт</DialogTitle>
          <DialogDescription>Заповніть форму для створення нового продукту</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prod-name">
              Назва <span className="text-destructive">*</span>
            </Label>
            <Input id="prod-name" placeholder="Введіть назву продукту" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>
              Тип продукту <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedTypeId ? selectedTypeId.toString() : ""}
              onValueChange={handleTypeChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Оберіть тип продукту" />
              </SelectTrigger>
              <SelectContent>
                {productTypes.map((pt) => (
                  <SelectItem key={pt.id} value={pt.id.toString()}>
                    {pt.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.productTypeId && (
              <p className="text-xs text-destructive">{errors.productTypeId.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prod-desc">Опис</Label>
            <Textarea
              id="prod-desc"
              placeholder="Введіть опис продукту"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prod-shelf">Термін придатності (дні)</Label>
            <Input
              id="prod-shelf"
              type="number"
              min="0"
              placeholder="Не вказано"
              {...register("shelfLifeDays")}
            />
            <p className="text-xs text-muted-foreground">
              Якщо не вказано, буде використано значення з типу продукту
            </p>
            {errors.shelfLifeDays && (
              <p className="text-xs text-destructive">{errors.shelfLifeDays.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Скасувати
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Створення..." : "Створити"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
