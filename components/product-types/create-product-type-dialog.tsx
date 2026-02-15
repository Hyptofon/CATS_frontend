"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { productTypesApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createProductTypeSchema, type CreateProductTypeFormData } from "@/lib/validators";
import { ProductTypeDto } from "@/types";
import { MetadataEditor } from "@/components/shared/metadata-editor";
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
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useEffect } from "react";

interface CreateProductTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  typeToEdit?: ProductTypeDto | null;
}

export function CreateProductTypeDialog({
  open,
  onOpenChange,
  typeToEdit,
}: CreateProductTypeDialogProps) {
  const queryClient = useQueryClient();
  const isEditing = !!typeToEdit;

  const form = useForm<CreateProductTypeFormData>({
    resolver: zodResolver(createProductTypeSchema),
    defaultValues: {
      name: "",
      shelfLifeDays: null,
      shelfLifeHours: null,
      meta: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (typeToEdit) {
        form.reset({
          name: typeToEdit.name,
          shelfLifeDays: typeToEdit.shelfLifeDays,
          shelfLifeHours: typeToEdit.shelfLifeHours,
          meta: typeToEdit.meta || "",
        });
      } else {
        form.reset({
          name: "",
          shelfLifeDays: null,
          shelfLifeHours: null,
          meta: "",
        });
      }
    }
  }, [open, typeToEdit, form]);

  const onSubmit = async (data: CreateProductTypeFormData) => {
    try {
      const payload = {
        ...data,
        shelfLifeDays: data.shelfLifeDays ?? null,
        shelfLifeHours: data.shelfLifeHours ?? null,
        meta: data.meta || null,
      };

      if (isEditing && typeToEdit) {
        await productTypesApi.update(typeToEdit.id, payload);
        toast.success("Тип продукту оновлено");
      } else {
        await productTypesApi.create(payload);
        toast.success("Тип продукту створено");
      }
      queryClient.invalidateQueries({ queryKey: ["productTypes"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          form.setError(key.toLowerCase() as keyof CreateProductTypeFormData, {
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
          <DialogTitle>{isEditing ? "Редагувати тип продукту" : "Створити тип продукту"}</DialogTitle>
          <DialogDescription>
            Налаштуйте параметри типу продукту.
          </DialogDescription>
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
                    <Input placeholder="Наприклад: Молоко" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="shelfLifeDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Термін придатності (днів)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Необов'язково"
                        {...field}
                        value={field.value !== null ? field.value : ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === "" ? null : Number(val));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="shelfLifeHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Термін придатності (годин)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Необов'язково"
                        {...field}
                        value={field.value !== null ? field.value : ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === "" ? null : Number(val));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormDescription className="text-xs text-muted-foreground -mt-2">
              Якщо не вказано, продукт вважається безстроковим за замовчуванням
            </FormDescription>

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
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Скасувати
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {isEditing ? "Зберегти" : "Створити"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
