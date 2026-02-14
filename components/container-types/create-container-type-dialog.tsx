"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { containerTypesApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createContainerTypeSchema, type CreateContainerTypeFormData } from "@/lib/validators";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";

interface CreateContainerTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productTypes: ProductTypeDto[];
}

export function CreateContainerTypeDialog({
  open,
  onOpenChange,
  productTypes,
}: CreateContainerTypeDialogProps) {
  const queryClient = useQueryClient();
  const [selectedPtIds, setSelectedPtIds] = useState<number[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<CreateContainerTypeFormData>({
    resolver: zodResolver(createContainerTypeSchema),
    defaultValues: {
      name: "",
      defaultUnit: "",
      meta: "",
      allowedProductTypeIds: [],
    },
  });

  const togglePtId = (id: number) => {
    setSelectedPtIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const onSubmit = async (data: CreateContainerTypeFormData) => {
    try {
      await containerTypesApi.create({
        name: data.name,
        defaultUnit: data.defaultUnit,
        meta: data.meta || null,
        allowedProductTypeIds: selectedPtIds,
      });
      toast.success("Тип тари створено успішно");
      queryClient.invalidateQueries({ queryKey: ["containerTypes"] });
      reset();
      setSelectedPtIds([]);
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof CreateContainerTypeFormData, {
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
          <DialogTitle>Створити тип тари</DialogTitle>
          <DialogDescription>Заповніть форму для створення нового типу тари</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ct-name">
              Назва <span className="text-destructive">*</span>
            </Label>
            <Input id="ct-name" placeholder="Введіть назву типу тари" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ct-unit">
              Одиниця виміру <span className="text-destructive">*</span>
            </Label>
            <Input id="ct-unit" placeholder="л" {...register("defaultUnit")} />
            {errors.defaultUnit && (
              <p className="text-xs text-destructive">{errors.defaultUnit.message}</p>
            )}
          </div>

          {/* Allowed product types */}
          {productTypes.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <Label>Дозволені типи продуктів</Label>
              <p className="text-xs text-muted-foreground">
                Якщо не вибрано жодного, буде дозволено всі типи
              </p>
              <div className="flex flex-col gap-2 mt-1 max-h-40 overflow-y-auto rounded-lg border p-3">
                {productTypes.map((pt) => (
                  <label
                    key={pt.id}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedPtIds.includes(pt.id)}
                      onCheckedChange={() => togglePtId(pt.id)}
                    />
                    <span className="text-sm">{pt.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ct-meta">Додаткова інформація (JSON)</Label>
            <Textarea
              id="ct-meta"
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
