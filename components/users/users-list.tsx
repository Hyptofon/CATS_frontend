"use client";

import { UserDto, UserRole } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import Link from "next/link";

interface UsersListProps {
  users: UserDto[];
  onEdit?: (user: UserDto) => void;
}

export function UsersList({ users, onEdit }: UsersListProps) {
  return (
    <>
      {/* Mobile View: Cards */}
      <div className="grid gap-4 md:hidden">
        {users.map((user) => (
          <Card key={user.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-bold">
                {user.firstName} {user.lastName}
              </CardTitle>
              <Badge variant={user.isActive ? "default" : "destructive"}>
                {user.isActive ? "Активний" : "Заблокований"}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 text-sm">
                <div>
                  <span className="text-muted-foreground mr-2">Email:</span>
                  {user.email}
                </div>
                <div>
                  <span className="text-muted-foreground mr-2">Роль:</span>
                  {user.role === UserRole.Admin ? "Адміністратор" : "Оператор"}
                </div>
                {onEdit && (
                  <Button variant="outline" size="sm" className="w-full mt-2" onClick={() => onEdit(user)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Редагувати
                  </Button>
                )}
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
              <TableHead>Ім'я</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Роль</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead className="text-right">Дії</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Немає користувачів
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/users/${user.id}-${user.firstName}-${user.lastName}`.toLowerCase()}
                      className="hover:underline text-primary"
                    >
                      {user.firstName} {user.lastName}
                    </Link>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    {user.role === UserRole.Admin ? "Адміністратор" : "Оператор"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.isActive ? "outline" : "destructive"}>
                      {user.isActive ? "Активний" : "Заблокований"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {onEdit && (
                      <Button variant="ghost" size="icon" onClick={() => onEdit(user)}>
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Редагувати</span>
                      </Button>
                    )}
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
