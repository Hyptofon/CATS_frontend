import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { productsApi, productTypesApi, getApiErrorMessage, getValidationErrors } from "@/lib/api";
import { createProductSchema, type CreateProductFormData } from "@/lib/validators";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useEffect } from "react";
import { ProductDto } from "@/types";

interface CreateProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productToEdit?: ProductDto | null;
}

export function CreateProductDialog({
  open,
  onOpenChange,
  productToEdit,
}: CreateProductDialogProps) {
  const queryClient = useQueryClient();
  const isEditing = !!productToEdit;

  // Fetch product types for select
  const { data: productTypes } = useQuery({
    queryKey: ["productTypes"],
    queryFn: productTypesApi.getAll,
    enabled: open, // Only fetch when dialog is open
  });

  const form = useForm<CreateProductFormData>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: "",
      description: "",
      productTypeId: 0,
      shelfLifeDays: null,
      shelfLifeHours: null,
    },
  });

  // Reset form when dialog opens/closes or productToEdit changes
  useEffect(() => {
    if (open) {
      form.reset({
        name: productToEdit?.name || "",
        description: productToEdit?.description || "",
        productTypeId: productToEdit?.productTypeId || 0,
        shelfLifeDays: productToEdit?.shelfLifeDays ?? null,
        shelfLifeHours: productToEdit?.shelfLifeHours ?? null,
      });
    }
  }, [open, productToEdit, form]);

  const onSubmit = async (data: CreateProductFormData) => {
    try {
      const payload = {
        name: data.name,
        description: data.description || null,
        productTypeId: data.productTypeId,
        shelfLifeDays: data.shelfLifeDays ?? null,
        shelfLifeHours: data.shelfLifeHours ?? null,
      };

      if (isEditing && productToEdit) {
        await productsApi.update(productToEdit.id, payload);
        toast.success("Продукт оновлено успішно");
      } else {
        await productsApi.create(payload);
        toast.success("Продукт створено успішно");
      }

      queryClient.invalidateQueries({ queryKey: ["products"] });
      onOpenChange(false);
    } catch (error) {
      const validationErrors = getValidationErrors(error);
      if (validationErrors) {
        Object.entries(validationErrors).forEach(([key, messages]) => {
          form.setError(key.toLowerCase() as keyof CreateProductFormData, {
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
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Редагувати продукт" : "Створити продукт"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Оновіть дані продукту." : "Заповніть форму для створення нового продукту."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Назва <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="Назва продукту" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="productTypeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Тип продукту <span className="text-destructive">*</span></FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(Number(value))}
                    value={field.value ? field.value.toString() : ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Оберіть тип" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {productTypes?.map((type) => (
                        <SelectItem key={type.id} value={type.id.toString()}>
                          {type.name}
                        </SelectItem>
                      )) || <SelectItem value="0" disabled>Завантаження...</SelectItem>}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="shelfLifeDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Термін придатності (днів)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Необов'язково"
                        {...field}
                        value={field.value !== null ? field.value : ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === "" ? null : Number(val));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="shelfLifeHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Термін придатності (годин)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Необов'язково"
                        {...field}
                        value={field.value !== null ? field.value : ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === "" ? null : Number(val));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormDescription className="text-xs text-muted-foreground -mt-2">
              Якщо не вказано, будуть використані значення з типу продукту.
            </FormDescription>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Опис</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Опис продукту"
                      className="resize-none"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Скасувати
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {isEditing ? "Зберегти" : "Створити"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
