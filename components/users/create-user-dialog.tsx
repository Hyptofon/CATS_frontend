"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usersApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createUserSchema, type CreateUserFormData } from "@/lib/validators";
import { UserRole } from "@/types";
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
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect } from "react";

interface CreateUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateUserDialog({ open, onOpenChange }: CreateUserDialogProps) {
    const queryClient = useQueryClient();

    const form = useForm<CreateUserFormData>({
        resolver: zodResolver(createUserSchema),
        defaultValues: {
            email: "",
            firstName: "",
            lastName: "",
            middleName: "",
            role: UserRole.Operator,
            isActive: true,
        },
    });

    useEffect(() => {
        if (open) {
            form.reset({
                email: "",
                firstName: "",
                lastName: "",
                middleName: "",
                role: UserRole.Operator,
                isActive: true,
            });
        }
    }, [open, form]);

    const onSubmit = async (data: CreateUserFormData) => {
        try {
            await usersApi.create(data);
            toast.success("Користувача створено успішно");
            queryClient.invalidateQueries({ queryKey: ["users"] });
            onOpenChange(false);
        } catch (error) {
            const validationErrors = getValidationErrors(error);
            if (validationErrors) {
                Object.entries(validationErrors).forEach(([key, messages]) => {
                    form.setError(key.toLowerCase() as keyof CreateUserFormData, {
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
                    <DialogTitle>Створити користувача</DialogTitle>
                    <DialogDescription>
                        Створіть користувача вручну. Він зможе увійти через Google з цим Email.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email <span className="text-destructive">*</span></FormLabel>
                                    <FormControl>
                                        <Input placeholder="user@company.com" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="lastName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Прізвище <span className="text-destructive">*</span></FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="firstName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Ім'я <span className="text-destructive">*</span></FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="middleName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>По-батькові</FormLabel>
                                    <FormControl>
                                        <Input {...field} value={field.value || ""} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="role"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Роль <span className="text-destructive">*</span></FormLabel>
                                    <Select
                                        onValueChange={(value) => field.onChange(value as UserRole)}
                                        value={field.value.toString()}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Оберіть роль" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value={UserRole.Operator.toString()}>Оператор</SelectItem>
                                            <SelectItem value={UserRole.Admin.toString()}>Адміністратор</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="isActive"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                                    <FormControl>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                        <FormLabel>
                                            Активний акаунт
                                        </FormLabel>
                                        <FormDescription>
                                            Користувач зможе увійти в систему відразу після створення.
                                        </FormDescription>
                                    </div>
                                </FormItem>
                            )}
                        />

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
