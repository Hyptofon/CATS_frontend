"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { profileApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
    CardFooter,
} from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfileSchema, type UpdateProfileFormData } from "@/lib/validators";
import { toast } from "sonner";
import { useEffect } from "react";
import { UserRole } from "@/types";

export default function ProfilePage() {
    const { user: sessionUser } = useAuth();
    const queryClient = useQueryClient();

    const { data: profile, isLoading } = useQuery({
        queryKey: ["profile"],
        queryFn: profileApi.get,
    });

    const form = useForm<UpdateProfileFormData>({
        resolver: zodResolver(updateProfileSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            middleName: "",
        },
    });

    useEffect(() => {
        if (profile) {
            form.reset({
                firstName: profile.firstName,
                lastName: profile.lastName,
                middleName: profile.middleName || "",
            });
        }
    }, [profile, form]);

    const onSubmit = async (data: UpdateProfileFormData) => {
        try {
            await profileApi.update({
                firstName: data.firstName,
                lastName: data.lastName,
                middleName: data.middleName || null,
            });
            toast.success("Профіль оновлено");
            queryClient.invalidateQueries({ queryKey: ["profile"] });
        } catch (error) {
            const validationErrors = getValidationErrors(error);
            if (validationErrors) {
                Object.entries(validationErrors).forEach(([key, messages]) => {
                    form.setError(key.toLowerCase() as keyof UpdateProfileFormData, {
                        message: messages[0],
                    });
                });
            } else {
                toast.error(getApiErrorMessage(error));
            }
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col gap-4 max-w-2xl">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-[300px] w-full" />
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
            <h1 className="text-2xl font-bold tracking-tight"><span className="gradient-text">Мій профіль</span></h1>

            <Card>
                <CardHeader>
                    <CardTitle>Особисті дані</CardTitle>
                    <CardDescription>
                        Інформація про ваш обліковий запис
                    </CardDescription>
                </CardHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col space-y-2">
                                    <span className="text-sm font-medium text-muted-foreground">Email</span>
                                    <Input value={profile?.email} disabled readOnly className="bg-muted" />
                                </div>
                                <div className="flex flex-col space-y-2">
                                    <span className="text-sm font-medium text-muted-foreground">Роль</span>
                                    <Input
                                        value={profile?.role === UserRole.Admin ? "Адміністратор" : "Оператор"}
                                        disabled
                                        readOnly
                                        className="bg-muted"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                            </div>

                            <FormField
                                control={form.control}
                                name="middleName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>По батькові</FormLabel>
                                        <FormControl>
                                            <Input {...field} value={field.value || ""} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                        <CardFooter className="flex justify-end">
                            <Button type="submit" disabled={form.formState.isSubmitting || !form.formState.isDirty}>
                                {form.formState.isSubmitting ? "Збереження..." : "Зберегти зміни"}
                            </Button>
                        </CardFooter>
                    </form>
                </Form>
            </Card>
        </div>
    );
}
