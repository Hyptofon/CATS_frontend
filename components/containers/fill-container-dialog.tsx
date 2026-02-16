"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { containersApi, productsApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { fillContainerSchema, type FillContainerFormData } from "@/lib/validators";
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
import { DatePicker } from "@/components/ui/date-picker";
import { DateTimePicker } from "@/components/ui/date-time-picker";

interface FillContainerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  containerId: number;
  containerName: string;
  defaultUnit: string;
  maxVolume: number;
}

export function FillContainerDialog({
  open,
  onOpenChange,
  containerId,
  containerName,
  defaultUnit,
  maxVolume,
}: FillContainerDialogProps) {
  const queryClient = useQueryClient();

  // Fetch products for select
  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: productsApi.getAll,
    enabled: open,
  });

  const form = useForm<FillContainerFormData>({
    resolver: zodResolver(fillContainerSchema),
    defaultValues: {
      productId: 0,
      quantity: maxVolume, // Default to full
      unit: defaultUnit,
      productionDate: new Date().toISOString(),
      expirationDate: undefined,
    },
  });

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      form.reset({
        productId: 0,
        quantity: maxVolume,
        unit: defaultUnit,
        productionDate: new Date().toISOString(),
        expirationDate: undefined,
      });
    }
  }, [open, form, maxVolume, defaultUnit]);

  // Handle product change to auto-set expiration date if needed (future feature)
  // For now just basic selection

  const onSubmit = async (data: FillContainerFormData) => {
    try {
      await containersApi.fill(containerId, {
        productId: data.productId,
        quantity: data.quantity,
        unit: data.unit,
        productionDate: data.productionDate,
        expirationDate: data.expirationDate || null,
      });
      toast.success("Тара наповнена успішно");
      queryClient.invalidateQueries({ queryKey: ["containers"] });
      queryClient.invalidateQueries({ queryKey: ["containerHistory"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          form.setError(key.toLowerCase() as keyof FillContainerFormData, {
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
          <DialogTitle>Наповнити тару: {containerName}</DialogTitle>
          <DialogDescription>
            Вкажіть продукт та параметри наповнення.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="productId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Продукт <span className="text-destructive">*</span></FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value ? field.value.toString() : ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Оберіть продукт" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {products?.map((product) => (
                        <SelectItem key={product.id} value={product.id.toString()}>
                          {product.name}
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
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Кількість <span className="text-destructive">*</span></FormLabel>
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
                    <FormDescription>Макс: {maxVolume}</FormDescription>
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
                      <Input {...field} readOnly />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="productionDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Дата та час виробництва <span className="text-destructive">*</span></FormLabel>
                    <DateTimePicker
                      date={field.value ? new Date(field.value) : undefined}
                      setDate={(date) => field.onChange(date ? date.toISOString() : "")}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="expirationDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Термін придатності</FormLabel>
                    <DateTimePicker
                      date={field.value ? new Date(field.value) : undefined}
                      setDate={(date) => field.onChange(date ? date.toISOString() : undefined)}
                    />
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
                Наповнити
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
