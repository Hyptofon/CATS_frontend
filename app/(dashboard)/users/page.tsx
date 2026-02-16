"use client";

import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/lib/api";
import { UsersList } from "@/components/users/users-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, Plus } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
import { InviteUserDialog } from "@/components/users/invite-user-dialog";
import { CreateUserDialog } from "@/components/users/create-user-dialog";
import { EditUserDialog } from "@/components/users/edit-user-dialog";
import { UserDto } from "@/types";

export default function UsersPage() {
  const { isAdmin } = useAuth();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);

  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      return usersApi.getAll();
    },
  });

  const handleEdit = (user: UserDto) => {
    setEditingUser(user);
  };

  if (!isAdmin) {
    return <div>Доступ заборонено</div>;
  }

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight"><span className="gradient-text">Користувачі</span></h1>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row">
          <Button variant="outline" onClick={() => setInviteOpen(true)} className="w-full sm:w-auto">
            <Mail className="h-4 w-4 mr-2" />
            Запросити
          </Button>
          <Button onClick={() => setCreateOpen(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Створити вручну
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <UsersList users={users || []} onEdit={handleEdit} />
      )}

      <InviteUserDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} />
      {editingUser && (
        <EditUserDialog
          open={!!editingUser}
          onOpenChange={(open) => !open && setEditingUser(null)}
          user={editingUser}
        />
      )}
    </div>
  );
}
