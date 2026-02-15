"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { invitationsApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createInvitationSchema, type CreateInvitationFormData } from "@/lib/validators";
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
} from "@/components/ui/form";
import { useEffect } from "react";

interface InviteUserDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function InviteUserDialog({
    open,
    onOpenChange,
}: InviteUserDialogProps) {
    const queryClient = useQueryClient();

    const form = useForm<CreateInvitationFormData>({
        resolver: zodResolver(createInvitationSchema),
        defaultValues: {
            email: "",
            role: UserRole.Operator,
        },
    });

    // Reset form when dialog opens
    useEffect(() => {
        if (open) {
            form.reset({
                email: "",
                role: UserRole.Operator,
            });
        }
    }, [open, form]);

    const onSubmit = async (data: CreateInvitationFormData) => {
        try {
            await invitationsApi.create({
                email: data.email,
                role: data.role,
            });
            toast.success("Запрошення надіслано успішно");
            // Optionally invalidate invitations query if we display them
            onOpenChange(false);
        } catch (error) {
            const validationErrors = getValidationErrors(error);
            if (validationErrors) {
                Object.entries(validationErrors).forEach(([key, messages]) => {
                    form.setError(key.toLowerCase() as keyof CreateInvitationFormData, {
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
            <DialogContent className="sm:max-w-[400px]">
                <DialogHeader>
                    <DialogTitle>Запросити користувача</DialogTitle>
                    <DialogDescription>
                        Надіслати запрошення новому користувачу на Email.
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
                                        <Input placeholder="email@example.com" {...field} />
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

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Скасувати
                            </Button>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                Надіслати
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
