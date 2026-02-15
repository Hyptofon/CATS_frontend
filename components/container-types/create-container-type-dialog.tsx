"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { containerTypesApi, productTypesApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createContainerTypeSchema, type CreateContainerTypeFormData } from "@/lib/validators";
import { ContainerTypeDto } from "@/types";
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
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CreateContainerTypeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  typeToEdit?: ContainerTypeDto | null;
}

export function CreateContainerTypeDialog({
  open,
  onOpenChange,
  typeToEdit,
}: CreateContainerTypeDialogProps) {
  const queryClient = useQueryClient();
  const isEditing = !!typeToEdit;

  const { data: productTypes } = useQuery({
    queryKey: ["productTypes"],
    queryFn: productTypesApi.getAll,
    enabled: open,
  });

  const form = useForm<CreateContainerTypeFormData>({
    resolver: zodResolver(createContainerTypeSchema),
    defaultValues: {
      name: "",
      codePrefix: "",
      defaultUnit: "",
      allowedProductTypeIds: [],
    },
  });

  useEffect(() => {
    if (open) {
      if (typeToEdit) {
        // Map names to IDs
        const allowedIds = productTypes
          ?.filter((pt) => typeToEdit.allowedProductTypeNames.includes(pt.name))
          .map((pt) => pt.id) || [];

        form.reset({
          name: typeToEdit.name,
          codePrefix: typeToEdit.codePrefix,
          defaultUnit: typeToEdit.defaultUnit,
          allowedProductTypeIds: allowedIds,
          meta: typeToEdit.meta || undefined, // Ensure meta is handled if it exists
        });
      } else {
        form.reset({
          name: "",
          codePrefix: "",
          defaultUnit: "",
          allowedProductTypeIds: [],
          meta: undefined,
        });
      }
    }
  }, [open, typeToEdit, form, productTypes]);

  const onSubmit = async (data: CreateContainerTypeFormData) => {
    try {
      if (isEditing && typeToEdit) {
        await containerTypesApi.update(typeToEdit.id, data);
        toast.success("Тип тари оновлено");
      } else {
        await containerTypesApi.create(data);
        toast.success("Тип тари створено");
      }
      queryClient.invalidateQueries({ queryKey: ["containerTypes"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          form.setError(key.toLowerCase() as keyof CreateContainerTypeFormData, {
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
          <DialogTitle>{isEditing ? "Редагувати тип тари" : "Створити тип тари"}</DialogTitle>
          <DialogDescription>
            Налаштуйте параметри типу тари.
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
                    <Input placeholder="Наприклад: Бочка" {...field} />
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
                    <Input placeholder="Наприклад: DRUM" {...field} />
                  </FormControl>
                  <FormDescription>Використовується для генерації кодів (напр. DRUM-0001)</FormDescription>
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
                    <Input placeholder="л" {...field} />
                  </FormControl>
                  <FormDescription>Використовується за замовчуванням</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="allowedProductTypeIds"
              render={() => (
                <FormItem>
                  <FormLabel className="mb-4">Дозволені типи продуктів (фільтрація)</FormLabel>
                  <ScrollArea className="h-[200px] border rounded-md p-4">
                    {productTypes?.map((item) => (
                      <FormField
                        key={item.id}
                        control={form.control}
                        name="allowedProductTypeIds"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={item.id}
                              className="flex flex-row items-start space-x-3 space-y-0 mb-2"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, item.id])
                                      : field.onChange(
                                        field.value?.filter(
                                          (value) => value !== item.id
                                        )
                                      )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item.name}
                              </FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    )) || <div className="text-sm text-muted-foreground">Немає типів продуктів</div>}
                  </ScrollArea>
                  <FormDescription>
                    Якщо нічого не обрано, дозволені всі типи продуктів.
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
