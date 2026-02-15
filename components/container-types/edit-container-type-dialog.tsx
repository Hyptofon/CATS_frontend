"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { containerTypesApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { updateContainerTypeSchema, type UpdateContainerTypeFormData } from "@/lib/validators";
import type { ContainerTypeDto, ProductTypeDto } from "@/types";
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
import { MetadataEditor } from "@/components/shared/metadata-editor";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";

interface EditContainerTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  containerType: ContainerTypeDto;
  productTypes: ProductTypeDto[];
}

export function EditContainerTypeDialog({
  open,
  onOpenChange,
  containerType,
  productTypes,
}: EditContainerTypeDialogProps) {
  const queryClient = useQueryClient();

  // Derive initial selected IDs from allowedProductTypeNames
  const initialIds = productTypes
    .filter((pt) => containerType.allowedProductTypeNames.includes(pt.name))
    .map((pt) => pt.id);

  const [selectedPtIds, setSelectedPtIds] = useState<number[]>(initialIds);

  const form = useForm<UpdateContainerTypeFormData>({
    resolver: zodResolver(updateContainerTypeSchema),
    defaultValues: {
      name: containerType.name,
      codePrefix: containerType.codePrefix,
      defaultUnit: containerType.defaultUnit,
      meta: containerType.meta || "",
      allowedProductTypeIds: initialIds,
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = form;

  const togglePtId = (id: number) => {
    setSelectedPtIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const onSubmit = async (data: UpdateContainerTypeFormData) => {
    try {
      await containerTypesApi.update(containerType.id, {
        name: data.name,
        codePrefix: data.codePrefix,
        defaultUnit: data.defaultUnit,
        meta: data.meta || null,
        allowedProductTypeIds: selectedPtIds,
      });
      toast.success("Тип тари оновлено успішно");
      queryClient.invalidateQueries({ queryKey: ["containerTypes"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof UpdateContainerTypeFormData, {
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
          <DialogTitle>Редагувати тип тари</DialogTitle>
          <DialogDescription>Оновіть дані типу тари</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Назва <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="codePrefix"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Префікс коду <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="defaultUnit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Одиниця виміру <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {productTypes.length > 0 && (
              <div className="space-y-1.5">
                <Label>Дозволені типи продуктів</Label>
                <div className="flex flex-col gap-2 mt-1 max-h-40 overflow-y-auto rounded-lg border p-3">
                  {productTypes.map((pt) => (
                    <label key={pt.id} className="flex items-center gap-2 cursor-pointer">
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

            <FormField
              control={form.control}
              name="meta"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Додаткова інформація</FormLabel>
                  <FormControl>
                    <MetadataEditor
                      value={field.value}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Скасувати
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Збереження..." : "Зберегти"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
