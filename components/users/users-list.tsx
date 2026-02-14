"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, UserCheck, UserX } from "lucide-react";
import { usersApi, getApiErrorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { UserRole, type UserDto } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { EditUserDialog } from "./edit-user-dialog";

interface UsersListProps {
  users: UserDto[];
}

export function UsersList({ users }: UsersListProps) {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [editTarget, setEditTarget] = useState<UserDto | null>(null);
  const [toggleTarget, setToggleTarget] = useState<UserDto | null>(null);
  const [toggling, setToggling] = useState(false);

  const handleToggleActive = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      if (toggleTarget.isActive) {
        await usersApi.deactivate(toggleTarget.id);
        toast.success("Користувача деактивовано");
      } else {
        await usersApi.activate(toggleTarget.id);
        toast.success("Користувача активовано");
      }
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setToggleTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setToggling(false);
    }
  };

  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-muted-foreground text-lg">Користувачів не знайдено</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">{"Ім'я"}</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Прізвище</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Роль</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Статус</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">Дії</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = currentUser?.id === u.id;
              return (
                <tr key={u.id} className="border-b transition-colors hover:bg-muted/50">
                  <td className="px-4 py-3 font-mono text-sm">{u.email}</td>
                  <td className="px-4 py-3">{u.firstName}</td>
                  <td className="px-4 py-3">{u.lastName}</td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === UserRole.Admin ? "default" : "secondary"}>
                      {u.role === UserRole.Admin ? "Admin" : "Operator"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.isActive ? "success" : "destructive"}>
                      {u.isActive ? "Активний" : "Неактивний"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {!isSelf && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Редагувати"
                            onClick={() => setEditTarget(u)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={u.isActive ? "Деактивувати" : "Активувати"}
                            onClick={() => setToggleTarget(u)}
                          >
                            {u.isActive ? (
                              <UserX className="h-4 w-4 text-destructive" />
                            ) : (
                              <UserCheck className="h-4 w-4 text-green-600" />
                            )}
                          </Button>
                        </>
                      )}
                      {isSelf && (
                        <span className="text-xs text-muted-foreground italic">Це ви</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {users.map((u) => {
          const isSelf = currentUser?.id === u.id;
          return (
            <div key={u.id} className="rounded-lg border bg-card p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-foreground">
                    {u.firstName} {u.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground font-mono">{u.email}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant={u.role === UserRole.Admin ? "default" : "secondary"}>
                    {u.role === UserRole.Admin ? "Admin" : "Operator"}
                  </Badge>
                  <Badge variant={u.isActive ? "success" : "destructive"}>
                    {u.isActive ? "Активний" : "Неактивний"}
                  </Badge>
                </div>
              </div>
              {!isSelf && (
                <div className="mt-3 flex items-center gap-2 border-t pt-3">
                  <Button variant="outline" size="sm" onClick={() => setEditTarget(u)}>
                    <Pencil className="h-3.5 w-3.5 mr-1" />
                    Редагувати
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setToggleTarget(u)}
                  >
                    {u.isActive ? (
                      <>
                        <UserX className="h-3.5 w-3.5 mr-1 text-destructive" />
                        Деактивувати
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5 mr-1 text-green-600" />
                        Активувати
                      </>
                    )}
                  </Button>
                </div>
              )}
              {isSelf && (
                <p className="mt-2 text-xs text-muted-foreground italic">Це ваш обліковий запис</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Edit dialog */}
      {editTarget && (
        <EditUserDialog
          open={!!editTarget}
          onOpenChange={(open) => !open && setEditTarget(null)}
          user={editTarget}
        />
      )}

      {/* Toggle active dialog */}
      <Dialog open={!!toggleTarget} onOpenChange={() => setToggleTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {toggleTarget?.isActive ? "Деактивувати" : "Активувати"} користувача
            </DialogTitle>
            <DialogDescription>
              Ви впевнені, що хочете{" "}
              {toggleTarget?.isActive ? "деактивувати" : "активувати"} користувача{" "}
              {toggleTarget?.email}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToggleTarget(null)}>
              Скасувати
            </Button>
            <Button
              variant={toggleTarget?.isActive ? "destructive" : "default"}
              onClick={handleToggleActive}
              disabled={toggling}
            >
              {toggling
                ? "Обробка..."
                : toggleTarget?.isActive
                ? "Деактивувати"
                : "Активувати"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
