"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { productTypesApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { updateProductTypeSchema, type UpdateProductTypeFormData } from "@/lib/validators";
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

interface EditProductTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productType: ProductTypeDto;
}

export function EditProductTypeDialog({
  open,
  onOpenChange,
  productType,
}: EditProductTypeDialogProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<UpdateProductTypeFormData>({
    resolver: zodResolver(updateProductTypeSchema),
    defaultValues: {
      name: productType.name,
      shelfLifeDays: productType.shelfLifeDays ?? undefined,
      meta: productType.meta || "",
    },
  });

  const onSubmit = async (data: UpdateProductTypeFormData) => {
    try {
      await productTypesApi.update(productType.id, {
        name: data.name,
        shelfLifeDays: data.shelfLifeDays ? Number(data.shelfLifeDays) : null,
        meta: data.meta || null,
      });
      toast.success("Тип продукту оновлено успішно");
      queryClient.invalidateQueries({ queryKey: ["productTypes"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof UpdateProductTypeFormData, {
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
          <DialogTitle>Редагувати тип продукту</DialogTitle>
          <DialogDescription>Оновіть дані типу продукту</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-pt-name">
              Назва <span className="text-destructive">*</span>
            </Label>
            <Input id="edit-pt-name" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-pt-shelf">Термін придатності (дні)</Label>
            <Input id="edit-pt-shelf" type="number" min="0" {...register("shelfLifeDays")} />
            {errors.shelfLifeDays && (
              <p className="text-xs text-destructive">{errors.shelfLifeDays.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-pt-meta">Додаткова інформація (JSON)</Label>
            <Textarea id="edit-pt-meta" {...register("meta")} />
            {errors.meta && <p className="text-xs text-destructive">{errors.meta.message}</p>}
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
