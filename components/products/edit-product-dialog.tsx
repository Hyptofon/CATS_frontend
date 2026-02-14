"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { productsApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { updateProductSchema, type UpdateProductFormData } from "@/lib/validators";
import type { ProductDto, ProductTypeDto } from "@/types";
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

interface EditProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductDto;
  productTypes: ProductTypeDto[];
}

export function EditProductDialog({
  open,
  onOpenChange,
  product,
  productTypes,
}: EditProductDialogProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<UpdateProductFormData>({
    resolver: zodResolver(updateProductSchema),
    defaultValues: {
      name: product.name,
      description: product.description || "",
      productTypeId: product.productTypeId,
      shelfLifeDays: product.shelfLifeDays ?? undefined,
    },
  });

  const selectedTypeId = watch("productTypeId");

  const onSubmit = async (data: UpdateProductFormData) => {
    try {
      await productsApi.update(product.id, {
        name: data.name,
        description: data.description || null,
        productTypeId: data.productTypeId,
        shelfLifeDays: data.shelfLifeDays ? Number(data.shelfLifeDays) : null,
      });
      toast.success("Продукт оновлено успішно");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof UpdateProductFormData, {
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
          <DialogTitle>Редагувати продукт</DialogTitle>
          <DialogDescription>Оновіть дані продукту</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-prod-name">
              Назва <span className="text-destructive">*</span>
            </Label>
            <Input id="edit-prod-name" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>
              Тип продукту <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedTypeId ? selectedTypeId.toString() : ""}
              onValueChange={(v) => setValue("productTypeId", Number(v))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Оберіть тип" />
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
            <Label htmlFor="edit-prod-desc">Опис</Label>
            <Textarea id="edit-prod-desc" {...register("description")} />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-prod-shelf">Термін придатності (дні)</Label>
            <Input id="edit-prod-shelf" type="number" min="0" {...register("shelfLifeDays")} />
            {errors.shelfLifeDays && (
              <p className="text-xs text-destructive">{errors.shelfLifeDays.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Скасувати
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Збереження..." : "Зберегти"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
