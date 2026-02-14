"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { invitationsApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createInvitationSchema, type CreateInvitationFormData } from "@/lib/validators";
import { UserRole } from "@/types";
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
import { Copy, Check } from "lucide-react";

interface CreateInvitationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateInvitationDialog({ open, onOpenChange }: CreateInvitationDialogProps) {
  const [invitationLink, setInvitationLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<CreateInvitationFormData>({
    resolver: zodResolver(createInvitationSchema),
    defaultValues: {
      email: "",
      role: UserRole.Operator,
    },
  });

  const selectedRole = watch("role");

  const onSubmit = async (data: CreateInvitationFormData) => {
    try {
      const result = await invitationsApi.create({
        email: data.email,
        role: data.role,
      });
      const link = `${window.location.origin}/register?token=${result.id}`;
      setInvitationLink(link);
      toast.success("Запрошення створено успішно");
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          setError(key.toLowerCase() as keyof CreateInvitationFormData, {
            message: messages[0],
          });
        });
      } else {
        toast.error(getApiErrorMessage(error));
      }
    }
  };

  const handleCopy = async () => {
    if (!invitationLink) return;
    await navigator.clipboard.writeText(invitationLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      reset();
      setInvitationLink(null);
      setCopied(false);
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Запросити користувача</DialogTitle>
          <DialogDescription>
            Створіть запрошення для нового користувача
          </DialogDescription>
        </DialogHeader>

        {invitationLink ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
              Запрошення успішно створено. Надішліть це посилання користувачу:
            </p>
            <div className="flex items-center gap-2">
              <Input value={invitationLink} readOnly className="font-mono text-xs" />
              <Button variant="outline" size="icon" onClick={handleCopy}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <DialogFooter>
              <Button onClick={() => handleClose(false)}>Закрити</Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="inv-email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="inv-email"
                type="email"
                placeholder="user@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>
                Роль <span className="text-destructive">*</span>
              </Label>
              <Select
                value={selectedRole.toString()}
                onValueChange={(v) => setValue("role", Number(v))}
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

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleClose(false)}>
                Скасувати
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Створення..." : "Створити запрошення"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
