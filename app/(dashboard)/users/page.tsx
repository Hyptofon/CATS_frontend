"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/lib/api";
import { UsersList } from "@/components/users/users-list";
import { CreateInvitationDialog } from "@/components/users/create-invitation-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";

export default function UsersPage() {
  const [inviteOpen, setInviteOpen] = useState(false);

  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: usersApi.getAll,
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-balance">
          Користувачі
          {users && (
            <span className="text-muted-foreground font-normal text-lg ml-2">
              ({users.length})
            </span>
          )}
        </h1>
        <Button onClick={() => setInviteOpen(true)} className="hidden md:flex">
          <Plus className="h-4 w-4 mr-2" />
          Запросити
        </Button>
        <button
          onClick={() => setInviteOpen(true)}
          className="fixed bottom-20 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg lg:hidden md:hidden"
          aria-label="Запросити користувача"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <UsersList users={users || []} />
      )}

      <CreateInvitationDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </div>
  );
}
