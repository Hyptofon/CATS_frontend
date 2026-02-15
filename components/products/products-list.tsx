"use client";

import { formatShelfLife } from "@/lib/utils";

import { ProductDto } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

interface ProductsListProps {
  products: ProductDto[];
  onEdit?: (product: ProductDto) => void;
  onDelete?: (id: number) => void;
}

export function ProductsList({ products, onEdit, onDelete }: ProductsListProps) {
  const { isAdmin } = useAuth();

  return (
    <>
      {/* Mobile View: Cards */}
      <div className="grid gap-4 md:hidden">
        {products.map((product) => (
          <Card key={product.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-bold">
                <Link href={`/products/${product.id}-${product.name.replace(/\s+/g, '-').toLowerCase()}`} className="hover:underline">
                  {product.name}
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Тип:</span>
                  <span>{product.productTypeName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Термін придатності:</span>
                  <span>{formatShelfLife(product.shelfLifeDays, product.shelfLifeHours)}</span>
                </div>
                {product.description && (
                  <div className="flex flex-col gap-1">
                    <span className="text-muted-foreground">Опис:</span>
                    <span className="text-xs text-muted-foreground/80 line-clamp-2">{product.description}</span>
                  </div>
                )}
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/products/${product.id}-${product.name.replace(/\s+/g, '-').toLowerCase()}`}>
                      <Eye className="h-4 w-4 mr-1" />
                      Переглянути
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Desktop View: Table */}
      <div className="hidden md:block rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Назва</TableHead>
              <TableHead>Тип</TableHead>
              <TableHead>Термін придатності</TableHead>
              <TableHead>Опис</TableHead>
              <TableHead className="text-right">Дії</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Немає даних
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/products/${product.id}-${product.name.replace(/\s+/g, '-').toLowerCase()}`}
                      className="hover:underline text-primary"
                    >
                      {product.name}
                    </Link>
                  </TableCell>
                  <TableCell>{product.productTypeName}</TableCell>

                  <TableCell>
                    {formatShelfLife(product.shelfLifeDays, product.shelfLifeHours)}
                  </TableCell>
                  <TableCell className="max-w-[300px] truncate" title={product.description || ""}>
                    {product.description || "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/products/${product.id}-${product.name.replace(/\s+/g, '-').toLowerCase()}`}>
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">Переглянути</span>
                        </Link>
                      </Button>
                      {isAdmin && (
                        <>
                          <Button variant="ghost" size="icon" onClick={() => onEdit && onEdit(product)}>
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Редагувати</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => onDelete && onDelete(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Видалити</span>
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
