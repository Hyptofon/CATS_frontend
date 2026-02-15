"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { containersApi, containerTypesApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { updateContainerSchema, type UpdateContainerFormData } from "@/lib/validators";
import type { ContainerDto } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MetadataEditor } from "@/components/shared/metadata-editor";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect } from "react";

interface EditContainerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  container: ContainerDto;
}

export function EditContainerDialog({ open, onOpenChange, container }: EditContainerDialogProps) {
  const queryClient = useQueryClient();
  const { data: containerTypes } = useQuery({
    queryKey: ["containerTypes"],
    queryFn: containerTypesApi.getAll,
  });

  const form = useForm<UpdateContainerFormData>({
    resolver: zodResolver(updateContainerSchema),
  });

  const {
    reset,
    watch,
    setValue,
    setError,
    handleSubmit,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    if (open && container) {
      reset({
        name: container.name,
        volume: container.volume,
        unit: container.unit,
        containerTypeId: container.containerTypeId,
        meta: container.meta || "",
      });
    }
  }, [open, container, reset]);

  const selectedTypeId = watch("containerTypeId");

  const onSubmit = async (data: UpdateContainerFormData) => {
    try {
      await containersApi.update(container.id, {
        name: data.name,
        volume: data.volume,
        unit: data.unit,
        containerTypeId: data.containerTypeId,
        meta: data.meta || null,
      });
      toast.success("Тару оновлено успішно");
      queryClient.invalidateQueries({ queryKey: ["container", container.code] });
      queryClient.invalidateQueries({ queryKey: ["containers"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof UpdateContainerFormData, { message: messages[0] });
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
          <DialogTitle>Редагувати тару {container.code}</DialogTitle>
          <DialogDescription>Змініть дані тари</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Код тари</Label>
              <Input value={container.code} disabled />
            </div>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Назва тари <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input {...field} />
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
                    onValueChange={(value) => {
                      const typeId = Number(value);
                      field.onChange(typeId);
                      const ct = containerTypes?.find((t) => t.id === typeId);
                      if (ct) setValue("unit", ct.defaultUnit);
                    }}
                    value={field.value ? field.value.toString() : ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Оберіть тип" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {containerTypes?.map((ct) => (
                        <SelectItem key={ct.id} value={ct.id.toString()}>
                          {ct.name}
                        </SelectItem>
                      )) || <SelectItem value="0" disabled>Завантаження...</SelectItem>}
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
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Скасувати</Button>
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
