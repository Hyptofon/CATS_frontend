"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { productsApi, getApiErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";
import { uk } from "date-fns/locale";
import { useBreadcrumbs } from "@/lib/breadcrumbs-context";
import { useEffect, useState } from "react";
import { CreateProductDialog } from "@/components/products/create-product-dialog";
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

export default function ProductDetailsPage() {
    const params = useParams();
    const router = useRouter();
    // Parse ID from potentially "4-milk" string
    const id = parseInt(String(params.id), 10);
    const { isAdmin } = useAuth();
    const { setLabel } = useBreadcrumbs();
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const queryClient = useQueryClient();

    const { data: product, isLoading } = useQuery({
        queryKey: ["products", id],
        queryFn: () => productsApi.getById(id),
        enabled: !!id && !isNaN(id),
    });

    useEffect(() => {
        if (product) {
            // Set breadcrumb label for this segment (e.g., "4-milk" or "4")
            setLabel(String(params.id), product.name);
        }
    }, [product, params.id, setLabel]);

    const handleDelete = async () => {
        if (!product) return;
        try {
            await productsApi.delete(id);
            toast.success("Продукт видалено");
            queryClient.invalidateQueries({ queryKey: ["products"] });
            router.push("/products");
        } catch (error) {
            toast.error(getApiErrorMessage(error));
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col gap-4">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-[200px] w-full" />
            </div>
        );
    }

    if (!product) {
        return <div>Продукт не знайдено</div>;
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/products">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Main Info */}
                <Card>
                    <CardHeader>
                        <CardTitle>Інформація про продукт</CardTitle>
                        <CardDescription>Основні характеристики</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="text-muted-foreground">Тип продукту:</div>
                            <div className="font-medium">{product.productTypeName}</div>

                            <div className="text-muted-foreground">Термін придатності:</div>
                            <div>
                                {product.shelfLifeDays || product.shelfLifeHours
                                    ? ((product.shelfLifeDays ? `${product.shelfLifeDays} дн. ` : "") + (product.shelfLifeHours ? `${product.shelfLifeHours} год.` : "")).trim()
                                    : "Необмежений"}
                            </div>

                            <div className="text-muted-foreground">Створено:</div>
                            <div>{format(new Date(product.createdAt), "PPP", { locale: uk })}</div>
                        </div>

                        {product.description && (
                            <div className="mt-4">
                                <div className="text-muted-foreground text-sm mb-1">Опис:</div>
                                <div className="text-sm border-l-2 pl-3 py-1">{product.description}</div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Дії</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                        {isAdmin ? (
                            <>
                                <Button variant="outline" className="justify-start" onClick={() => setEditOpen(true)}>
                                    <Edit className="h-4 w-4 mr-2" />
                                    Редагувати продукт
                                </Button>
                                <Button variant="destructive" className="justify-start" onClick={() => setDeleteOpen(true)}>
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Видалити продукт
                                </Button>
                            </>
                        ) : (
                            <div className="text-muted-foreground text-sm">
                                Дії доступні лише адміністраторам
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Dialogs */}
            <CreateProductDialog
                open={editOpen}
                onOpenChange={setEditOpen}
                productToEdit={product}
            />

            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Ви впевнені?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Ви збираєтесь видалити продукт "{product.name}". Цю дію не можна скасувати.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Скасувати</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Видалити
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
