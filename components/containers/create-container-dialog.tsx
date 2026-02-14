"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { containersApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createContainerSchema, type CreateContainerFormData } from "@/lib/validators";
import type { ContainerTypeDto } from "@/types";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<CreateContainerFormData>({
    resolver: zodResolver(createContainerSchema),
    defaultValues: {
      code: "",
      name: "",
      volume: 0,
      unit: "",
      containerTypeId: 0,
      meta: "",
    },
  });

  const selectedTypeId = watch("containerTypeId");

  const handleTypeChange = (value: string) => {
    const typeId = Number(value);
    setValue("containerTypeId", typeId);
    const ct = containerTypes.find((t) => t.id === typeId);
    if (ct) {
      setValue("unit", ct.defaultUnit);
    }
  };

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
      reset();
      onOpenChange(false);
      router.push(`/containers/${result.code}`);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof CreateContainerFormData, {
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
          <DialogTitle>Створити тару</DialogTitle>
          <DialogDescription>Заповніть форму для створення нової тари</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {/* Code */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="code">Код тари</Label>
            <Input
              id="code"
              placeholder="Залиште порожнім для автогенерації"
              {...register("code")}
            />
            <p className="text-xs text-muted-foreground">
              {"Якщо не вказано, код буде згенеровано автоматично"}
            </p>
            {errors.code && (
              <p className="text-xs text-destructive">{errors.code.message}</p>
            )}
          </div>

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">
              Назва тари <span className="text-destructive">*</span>
            </Label>
            <Input id="name" placeholder="Введіть назву" {...register("name")} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Container Type */}
          <div className="flex flex-col gap-1.5">
            <Label>
              Тип тари <span className="text-destructive">*</span>
            </Label>
            <Select
              value={selectedTypeId ? selectedTypeId.toString() : ""}
              onValueChange={handleTypeChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="Оберіть тип тари" />
              </SelectTrigger>
              <SelectContent>
                {containerTypes.map((ct) => (
                  <SelectItem key={ct.id} value={ct.id.toString()}>
                    {ct.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.containerTypeId && (
              <p className="text-xs text-destructive">{errors.containerTypeId.message}</p>
            )}
          </div>

          {/* Volume + Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="volume">
                {"Об'єм"} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="volume"
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register("volume")}
              />
              {errors.volume && (
                <p className="text-xs text-destructive">{errors.volume.message}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="unit">
                Одиниця виміру <span className="text-destructive">*</span>
              </Label>
              <Input id="unit" placeholder="л" {...register("unit")} />
              {errors.unit && (
                <p className="text-xs text-destructive">{errors.unit.message}</p>
              )}
            </div>
          </div>

          {/* Meta */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="meta">Додаткова інформація (JSON)</Label>
            <Textarea
              id="meta"
              placeholder={'{"примітка": "значення"}'}
              {...register("meta")}
            />
            <p className="text-xs text-muted-foreground">
              Введіть додаткову інформацію у форматі JSON
            </p>
            {errors.meta && (
              <p className="text-xs text-destructive">{errors.meta.message}</p>
            )}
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
