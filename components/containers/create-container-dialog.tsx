"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { containersApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createContainerSchema, type CreateContainerFormData } from "@/lib/validators";
import type { ContainerTypeDto } from "@/types";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

interface CreateContainerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  containerTypes: ContainerTypeDto[];
}

export function CreateContainerDialog({
  open,
  onOpenChange,
  containerTypes,
}: CreateContainerDialogProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<CreateContainerFormData>({
    resolver: zodResolver(createContainerSchema),
    defaultValues: {
      code: "",
      name: "",
      // @ts-ignore - Allow undefined for initial empty state
      volume: undefined,
      unit: "",
      containerTypeId: 0,
      meta: "",
    },
  });

  const { reset, watch, setValue } = form;
  const containerTypeId = watch("containerTypeId");

  // Auto-fill unit when container type changes
  useEffect(() => {
    if (containerTypeId) {
      const type = containerTypes.find((t) => t.id === containerTypeId);
      if (type) {
        setValue("unit", type.defaultUnit);
      }
    }
  }, [containerTypeId, containerTypes, setValue]);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      reset({
        code: "",
        name: "",
        // @ts-ignore
        volume: undefined,
        unit: "",
        containerTypeId: 0,
        meta: "",
      });
    }
  }, [open, reset]);

  const onSubmit = async (data: CreateContainerFormData) => {
    try {
      const result = await containersApi.create({
        code: data.code || null,
        name: data.name,
        volume: data.volume,
        unit: data.unit,
        containerTypeId: data.containerTypeId,
        meta: data.meta || null,
      });
      toast.success("Тара створена успішно");
      queryClient.invalidateQueries({ queryKey: ["containers"] });
      onOpenChange(false);
      router.push(`/containers/${result.code}`);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          form.setError(key.toLowerCase() as keyof CreateContainerFormData, {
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
          <DialogTitle>Створити тару</DialogTitle>
          <DialogDescription>
            Заповніть форму для створення нової тари. Код генерується автоматично, якщо не вказано.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Код тари</FormLabel>
                  <FormControl>
                    <Input placeholder="Автогенерація" {...field} value={field.value || ""} />
                  </FormControl>
                  <FormDescription>
                    Залиште порожнім для автоматичної генерації
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Назва <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="Назва контейнера" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="containerTypeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Тип тари <span className="text-destructive">*</span></FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value ? field.value.toString() : ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Оберіть тип" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {containerTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id.toString()}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="volume"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Об'єм <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value === "" ? undefined : Number(value));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Од. вим. <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input {...field} readOnly className="bg-muted text-muted-foreground" tabIndex={-1} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
                Створити
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

