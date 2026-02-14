"use client";

import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/lib/api";
import { UsersList } from "@/components/users/users-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
import { InviteUserDialog } from "@/components/users/invite-user-dialog";

export default function UsersPage() {
  const { isAdmin } = useAuth();
  const [inviteOpen, setInviteOpen] = useState(false);

  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      return usersApi.getAll();
    },
  });

  if (!isAdmin) {
    return <div>Доступ заборонено</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Користувачі</h1>
        <Button onClick={() => setInviteOpen(true)}>
          <Mail className="h-4 w-4 mr-2" />
          Запросити користувача
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <UsersList users={users || []} />
      )}

      <InviteUserDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </div>
  );
}
