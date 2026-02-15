"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usersApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { updateUserSchema, type UpdateUserFormData } from "@/lib/validators";
import { UserRole, type UserDto } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserDto;
}

export function EditUserDialog({ open, onOpenChange, user }: EditUserDialogProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      middleName: user.middleName || "",
      role: user.role,
      isActive: user.isActive,
    },
  });

  const selectedRole = watch("role");

  const onSubmit = async (data: UpdateUserFormData) => {
    try {
      // 1. Update basic info
      await usersApi.update(user.id, {
        firstName: data.firstName || null,
        lastName: data.lastName || null,
        middleName: data.middleName || null,
        role: data.role ?? null,
      });

      // 2. Handle activation status change
      if (data.isActive !== user.isActive) {
        if (data.isActive) {
          await usersApi.activate(user.id);
        } else {
          await usersApi.deactivate(user.id);
        }
      }

      toast.success("Користувача оновлено успішно");
      queryClient.invalidateQueries({ queryKey: ["users"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof UpdateUserFormData, {
            message: messages[0],
          });
        });
      } else {
        toast.error(getApiErrorMessage(error));
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Редагувати користувача</DialogTitle>
          <DialogDescription>{user.email}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-user-fn">{"Ім'я"}</Label>
            <Input id="edit-user-fn" {...register("firstName")} />
            {errors.firstName && (
              <p className="text-xs text-destructive">{errors.firstName.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-user-ln">Прізвище</Label>
            <Input id="edit-user-ln" {...register("lastName")} />
            {errors.lastName && (
              <p className="text-xs text-destructive">{errors.lastName.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-user-mn">По батькові</Label>
            <Input id="edit-user-mn" {...register("middleName")} />
            {errors.middleName && (
              <p className="text-xs text-destructive">{errors.middleName.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Роль</Label>
            <Select
              value={selectedRole !== null && selectedRole !== undefined ? selectedRole.toString() : ""}
              onValueChange={(v) => setValue("role", v as UserRole)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Оберіть роль" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={UserRole.Operator.toString()}>Operator</SelectItem>
                <SelectItem value={UserRole.Admin.toString()}>Admin</SelectItem>
              </SelectContent>
            </Select>
            {errors.role && <p className="text-xs text-destructive">{errors.role.message}</p>}
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="edit-user-active"
              checked={watch("isActive")}
              onCheckedChange={(checked) => setValue("isActive", checked === true)}
            />
            <Label htmlFor="edit-user-active">Активний акаунт</Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Скасувати
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Збереження..." : "Зберегти"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
