"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { productsApi } from "@/lib/api";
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

export default function ProductDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const id = Number(params.id);
    const { isAdmin } = useAuth();

    const { data: product, isLoading } = useQuery({
        queryKey: ["products", id],
        queryFn: () => productsApi.getById(id),
        enabled: !!id,
    });

    const handleDelete = async () => {
        if (!product) return;
        if (confirm("Ви впевнені, що хочете видалити цей продукт?")) {
            try {
                await productsApi.delete(id);
                toast.success("Продукт видалено");
                router.push("/products");
            } catch (error) {
                toast.error("Помилка при видаленні продукту");
            }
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
                            <div>{product.shelfLifeDays ? `${product.shelfLifeDays} дн.` : "Необмежений"}</div>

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

                {/* Actions - Placeholder for now, maybe history later */}
                <Card>
                    <CardHeader>
                        <CardTitle>Дії</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                        {isAdmin ? (
                            <>
                                <Button variant="outline" className="justify-start">
                                    <Edit className="h-4 w-4 mr-2" />
                                    Редагувати продукт
                                </Button>
                                <Button variant="destructive" className="justify-start" onClick={handleDelete}>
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
        </div>
    );
}
