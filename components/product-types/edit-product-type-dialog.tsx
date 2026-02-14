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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { MetadataEditor } from "@/components/shared/metadata-editor";
import { useEffect } from "react";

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

  const form = useForm<UpdateProductTypeFormData>({
    resolver: zodResolver(updateProductTypeSchema),
    defaultValues: {
      name: productType.name,
      shelfLifeDays: productType.shelfLifeDays ?? null,
      meta: productType.meta,
    },
  });

  useEffect(() => {
    if (open && productType) {
      form.reset({
        name: productType.name,
        shelfLifeDays: productType.shelfLifeDays ?? null,
        meta: productType.meta,
      });
    }
  }, [open, productType, form]);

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
          form.setError(key.toLowerCase() as keyof UpdateProductTypeFormData, {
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
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Редагувати тип продукту</DialogTitle>
          <DialogDescription>Оновіть дані типу продукту</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
              name="shelfLifeDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Термін придатності (дні)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      placeholder="Необов'язково"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        field.onChange(val === "" ? null : Number(val));
                      }}
                    />
                  </FormControl>
                  <FormDescription>
                    Якщо не вказано, продукт вважається безстроковим
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>Додаткова інформація</FormLabel>
              <FormField
                control={form.control}
                name="meta"
                render={({ field }) => (
                  <FormItem>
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
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Скасувати
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Збереження..." : "Зберегти"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
