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
import { Textarea } from "@/components/ui/textarea";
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

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<UpdateContainerFormData>({
    resolver: zodResolver(updateContainerSchema),
  });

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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Редагувати тару {container.code}</DialogTitle>
          <DialogDescription>Змініть дані тари</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Код тари</Label>
            <Input value={container.code} disabled />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ec-name">Назва тари <span className="text-destructive">*</span></Label>
            <Input id="ec-name" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Тип тари <span className="text-destructive">*</span></Label>
            <Select
              value={selectedTypeId?.toString() || ""}
              onValueChange={(v) => {
                const typeId = Number(v);
                setValue("containerTypeId", typeId);
                const ct = containerTypes?.find((t) => t.id === typeId);
                if (ct) setValue("unit", ct.defaultUnit);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Оберіть тип" />
              </SelectTrigger>
              <SelectContent>
                {(containerTypes || []).map((ct) => (
                  <SelectItem key={ct.id} value={ct.id.toString()}>
                    {ct.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.containerTypeId && <p className="text-xs text-destructive">{errors.containerTypeId.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ec-volume">{"Об'єм"} <span className="text-destructive">*</span></Label>
              <Input id="ec-volume" type="number" step="0.01" {...register("volume")} />
              {errors.volume && <p className="text-xs text-destructive">{errors.volume.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ec-unit">Одиниця <span className="text-destructive">*</span></Label>
              <Input id="ec-unit" {...register("unit")} />
              {errors.unit && <p className="text-xs text-destructive">{errors.unit.message}</p>}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ec-meta">Meta (JSON)</Label>
            <Textarea id="ec-meta" {...register("meta")} />
            {errors.meta && <p className="text-xs text-destructive">{errors.meta.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Скасувати</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Збереження..." : "Зберегти"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
