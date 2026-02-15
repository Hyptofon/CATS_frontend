"use client";

import { formatShelfLife } from "@/lib/utils";

import { ProductTypeDto } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface ProductTypesListProps {
  types: ProductTypeDto[];
  onDelete: (id: number) => void;
  onEdit: (type: ProductTypeDto) => void;
}

export function ProductTypesList({ types, onDelete, onEdit }: ProductTypesListProps) {
  const { isAdmin } = useAuth();

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Назва</TableHead>
            <TableHead>Термін придатності</TableHead>
            {isAdmin && <TableHead className="text-right">Дії</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {types.length === 0 ? (
            <TableRow>
              <TableCell colSpan={isAdmin ? 3 : 2} className="h-24 text-center">
                Немає типів продуктів
              </TableCell>
            </TableRow>
          ) : (
            types.map((type) => (
              <TableRow key={type.id}>
                <TableCell className="font-medium">{type.name}</TableCell>

                <TableCell>{formatShelfLife(type.shelfLifeDays, type.shelfLifeHours)}</TableCell>
                {isAdmin && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => onEdit(type)}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Редагувати</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => onDelete(type.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Видалити</span>
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
