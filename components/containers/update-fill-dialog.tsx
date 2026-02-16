"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { containersApi, productsApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { updateContainerFillSchema, type UpdateContainerFillFormData } from "@/lib/validators";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDateForInput } from "@/lib/utils";
import { useEffect } from "react";

interface UpdateFillDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    container: ContainerDto;
}

export function UpdateFillDialog({ open, onOpenChange, container }: UpdateFillDialogProps) {
    const queryClient = useQueryClient();

    const { data: products } = useQuery({
        queryKey: ["products"],
        queryFn: productsApi.getAll,
    });

    const form = useForm<UpdateContainerFillFormData>({
        resolver: zodResolver(updateContainerFillSchema),
    });

    const {
        reset,
        watch,
        setError,
        handleSubmit,
        formState: { isSubmitting },
    } = form;

    useEffect(() => {
        if (open && container) {
            reset({
                productId: container.currentProductId,
                quantity: container.currentQuantity || 0,
                unit: container.unit,
                productionDate: formatDateForInput(container.currentProductionDate),
                expirationDate: formatDateForInput(container.currentExpirationDate),
            });
        }
    }, [open, container, reset]);
    watch("productId");

    const onSubmit = async (data: UpdateContainerFillFormData) => {
        try {
            await containersApi.updateFill(container.id, {
                productId: data.productId,
                quantity: data.quantity,
                unit: data.unit,
                productionDate: new Date(data.productionDate).toISOString(),
                expirationDate: new Date(data.expirationDate).toISOString(),
            });
            toast.success("Вміст тари оновлено успішно");
            queryClient.invalidateQueries({ queryKey: ["container", container.code] });
            queryClient.invalidateQueries({ queryKey: ["container-history"] });
            queryClient.invalidateQueries({ queryKey: ["containers"] });
            onOpenChange(false);
        } catch (error) {
            const validationErrors = getValidationErrors(error);
            if (validationErrors) {
                Object.entries(validationErrors).forEach(([key, messages]) => {
                    setError(key.toLowerCase() as keyof UpdateContainerFillFormData, { message: messages[0] });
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
                    <DialogTitle>Редагувати вміст тари {container.code}</DialogTitle>
                    <DialogDescription>Змініть дані поточного наповнення</DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="productId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Продукт</FormLabel>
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
                                            {products?.map((p) => (
                                                <SelectItem key={p.id} value={p.id.toString()}>
                                                    {p.name} ({p.productTypeName})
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
                                                step="0.001"
                                                placeholder="0.000"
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
                                        <FormLabel>Одиниця</FormLabel>
                                        <FormControl>
                                            <Input {...field} disabled />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="productionDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Дата виробництва <span className="text-destructive">*</span></FormLabel>
                                    <FormControl>
                                        <Input type="date" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="expirationDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Термін придатності <span className="text-destructive">*</span></FormLabel>
                                    <FormControl>
                                        <Input type="date" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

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

