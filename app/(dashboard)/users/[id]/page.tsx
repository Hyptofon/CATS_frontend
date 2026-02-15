"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { usersApi, getApiErrorMessage } from "@/lib/api";
import { useBreadcrumbs } from "@/lib/breadcrumbs-context";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { UserRole } from "@/types";
import { EditUserDialog } from "@/components/users/edit-user-dialog";

export default function UserDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const queryClient = useQueryClient();
    const idString = String(params.id);

    // Parse ID from "pretty" URL (e.g., "uuid-name")
    // For UUIDs, we assume the first 36 chars are the ID if it's a UUID
    // But wait, our user IDs are GUIDs (UUIDs), so they are fixed length.
    // Let's assume the ID is the first part before the first hyphen IF it was an integer, 
    // BUT for UUIDs it's trickier because UUIDs have hyphens.
    // Actually, for UUIDs, usually we don't do "pretty" URLs mixed with the ID in the same segment easily unless we use a separator that isn't in UUID (not hyphen).
    // OR we just use the ID. The user asked for "pretty URLs logic like products".
    // Product logic was `parseInt`. User IDs are strings (UUIDs).
    // Let's check how `products-list.tsx` constructs the URL: `${product.id}-${product.name...}`.
    // If we do `${user.id}-${user.name}`, the UUID has hyphens, so splitting by `-` is ambiguous.
    // STRATEGY: We will assume the ID is the first 36 characters (standard UUID length).

    const userId = idString.length >= 36 ? idString.substring(0, 36) : idString;

    const { setLabel } = useBreadcrumbs();
    const [editOpen, setEditOpen] = useState(false);

    const { data: user, isLoading, error } = useQuery({
        queryKey: ["users", userId],
        queryFn: () => usersApi.getById(userId),
        enabled: !!userId,
    });

    useEffect(() => {
        if (user) {
            setLabel(idString, `${user.firstName} ${user.lastName}`);
        }
    }, [user, idString, setLabel]);

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <p className="text-destructive font-medium">Користувача не знайдено</p>
                <Button variant="outline" onClick={() => router.push("/users")}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Назад до списку
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => router.push("/users")}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <h1 className="text-3xl font-bold tracking-tight">{user.firstName} {user.lastName}</h1>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setEditOpen(true)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Редагувати
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Основна інформація</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <span className="text-muted-foreground">Email:</span>
                            <span className="font-medium">{user.email}</span>

                            <span className="text-muted-foreground">Роль:</span>
                            <span className="font-medium">
                                {user.role === UserRole.Admin ? "Адміністратор" : "Оператор"}
                            </span>

                            <span className="text-muted-foreground">Статус:</span>
                            <span>
                                <Badge variant={user.isActive ? "default" : "destructive"}>
                                    {user.isActive ? "Активний" : "Заблокований"}
                                </Badge>
                            </span>

                            <span className="text-muted-foreground">Прізвище:</span>
                            <span className="font-medium">{user.lastName}</span>

                            <span className="text-muted-foreground">Ім'я:</span>
                            <span className="font-medium">{user.firstName}</span>

                            <span className="text-muted-foreground">По-батькові:</span>
                            <span className="font-medium">{user.middleName || "-"}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <EditUserDialog
                open={editOpen}
                onOpenChange={setEditOpen}
                user={user}
            />
        </div>
    );
}
