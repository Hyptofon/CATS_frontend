"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { productTypesApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createProductTypeSchema, type CreateProductTypeFormData } from "@/lib/validators";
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

interface CreateProductTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateProductTypeDialog({
  open,
  onOpenChange,
}: CreateProductTypeDialogProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<CreateProductTypeFormData>({
    resolver: zodResolver(createProductTypeSchema),
    defaultValues: {
      name: "",
      shelfLifeDays: undefined,
      meta: "",
    },
  });

  const onSubmit = async (data: CreateProductTypeFormData) => {
    try {
      await productTypesApi.create({
        name: data.name,
        shelfLifeDays: data.shelfLifeDays ? Number(data.shelfLifeDays) : null,
        meta: data.meta || null,
      });
      toast.success("Тип продукту створено успішно");
      queryClient.invalidateQueries({ queryKey: ["productTypes"] });
      reset();
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof CreateProductTypeFormData, {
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
          <DialogTitle>Створити тип продукту</DialogTitle>
          <DialogDescription>Заповніть форму для створення нового типу продукту</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pt-name">
              Назва <span className="text-destructive">*</span>
            </Label>
            <Input id="pt-name" placeholder="Введіть назву типу" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pt-shelf">Термін придатності (дні)</Label>
            <Input
              id="pt-shelf"
              type="number"
              min="0"
              placeholder="Не вказано"
              {...register("shelfLifeDays")}
            />
            {errors.shelfLifeDays && (
              <p className="text-xs text-destructive">{errors.shelfLifeDays.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pt-meta">Додаткова інформація (JSON)</Label>
            <Textarea
              id="pt-meta"
              placeholder={'{"примітка": "значення"}'}
              {...register("meta")}
            />
            {errors.meta && <p className="text-xs text-destructive">{errors.meta.message}</p>}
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
