import { z } from "zod";
import { UserRole } from "@/types";

// ===== Helper: JSON validator =====
// ===== Helper: JSON validator =====
const optionalJsonString = z.any().optional().nullable(); // Allow valid JSON object or string


// ===== Container validators (matches CreateContainerDtoValidator / UpdateContainerDtoValidator) =====
export const createContainerSchema = z.object({
  code: z
    .string()
    .max(50, "Код тари не може перевищувати 50 символів")
    .optional()
    .nullable()
    .or(z.literal("")),
  name: z
    .string()
    .min(1, "Назва тари обов'язкова")
    .max(100, "Назва тари не може перевищувати 100 символів"),
  volume: z.coerce
    .number()
    .gt(0, "Об'єм має бути більше 0"),
  unit: z
    .string()
    .min(1, "Одиниця виміру обов'язкова")
    .max(20, "Одиниця виміру не може перевищувати 20 символів"),
  containerTypeId: z.coerce
    .number()
    .min(1, "Тип тари обов'язковий"),
  meta: optionalJsonString,
});

export const updateContainerSchema = z.object({
  name: z
    .string()
    .min(1, "Назва тари обов'язкова")
    .max(100, "Назва тари не може перевищувати 100 символів"),
  volume: z.coerce
    .number()
    .gt(0, "Об'єм має бути більше 0"),
  unit: z
    .string()
    .min(1, "Одиниця виміру обов'язкова")
    .max(20, "Одиниця виміру не може перевищувати 20 символів"),
  containerTypeId: z.coerce
    .number()
    .min(1, "Тип тари обов'язковий"),
  meta: optionalJsonString,
});

// ===== Fill Container validators (matches FillContainerDtoValidator) =====
export const fillContainerSchema = z
  .object({
    productId: z.coerce
      .number()
      .gt(0, "Оберіть продукт"),
    quantity: z.coerce
      .number()
      .gt(0, "Кількість має бути більше 0"),
    unit: z
      .string()
      .min(1, "Одиниця виміру обов'язкова")
      .max(50, "Одиниця виміру не може перевищувати 50 символів"),
    productionDate: z
      .string()
      .min(1, "Дата виробництва обов'язкова"),
    expirationDate: z
      .string()
      .optional()
      .nullable(),
  })
  .refine(
    (data) => {
      if (!data.productionDate) return true;
      return new Date(data.productionDate) <= new Date();
    },
    { message: "Дата виробництва не може бути в майбутньому", path: ["productionDate"] }
  )
  .refine(
    (data) => {
      if (!data.expirationDate || !data.productionDate) return true;
      return new Date(data.expirationDate) > new Date(data.productionDate);
    },
    { message: "Термін придатності має бути після дати виробництва", path: ["expirationDate"] }
  );

// ===== Update Container Fill validators (matches UpdateContainerFillDtoValidator) =====
export const updateContainerFillSchema = z
  .object({
    productId: z.coerce
      .number()
      .gt(0, "Оберіть продукт")
      .optional()
      .nullable(),
    quantity: z.coerce
      .number()
      .gt(0, "Кількість має бути більше 0"),
    unit: z
      .string()
      .min(1, "Одиниця виміру обов'язкова")
      .max(50, "Одиниця виміру не може перевищувати 50 символів"),
    productionDate: z
      .string()
      .min(1, "Дата виробництва обов'язкова"),
    expirationDate: z
      .string()
      .min(1, "Термін придатності обов'язковий"),
  })
  .refine(
    (data) => {
      if (!data.productionDate) return true;
      return new Date(data.productionDate) <= new Date();
    },
    { message: "Дата виробництва не може бути в майбутньому", path: ["productionDate"] }
  )
  .refine(
    (data) => {
      if (!data.expirationDate || !data.productionDate) return true;
      return new Date(data.expirationDate) > new Date(data.productionDate);
    },
    { message: "Термін придатності має бути після дати виробництва", path: ["expirationDate"] }
  );

// ===== Container Type validators (matches CreateContainerTypeDtoValidator / UpdateContainerTypeDtoValidator) =====
export const createContainerTypeSchema = z.object({
  name: z
    .string()
    .min(1, "Назва типу тари обов'язкова")
    .max(100, "Назва типу тари не може перевищувати 100 символів"),
  codePrefix: z
    .string()
    .min(1, "Префікс коду обов'язковий")
    .max(20, "Префікс коду не може перевищувати 20 символів"),
  defaultUnit: z
    .string()
    .min(1, "Одиниця виміру за замовчуванням обов'язкова")
    .max(20, "Одиниця виміру не може перевищувати 20 символів"),
  meta: optionalJsonString,
  allowedProductTypeIds: z.array(z.number()).default([]),
});

export const updateContainerTypeSchema = createContainerTypeSchema;

// ===== Product validators (matches CreateProductDtoValidator / UpdateProductDtoValidator) =====
export const createProductSchema = z.object({
  name: z
    .string()
    .min(1, "Назва продукту обов'язкова")
    .max(200, "Назва продукту не може перевищувати 200 символів"),
  description: z
    .string()
    .max(500, "Опис не може перевищувати 500 символів")
    .optional()
    .nullable()
    .or(z.literal("")),
  productTypeId: z.coerce
    .number()
    .gt(0, "Оберіть тип продукту"),
  shelfLifeDays: z
    .number()
    .min(0, "Термін придатності не може бути від'ємним")
    .nullable(),
  shelfLifeHours: z
    .number()
    .min(0, "Термін придатності (години) не може бути від'ємним")
    .nullable(),
});

export const updateProductSchema = createProductSchema;

// ===== Product Type validators (matches CreateProductTypeDtoValidator / UpdateProductTypeDtoValidator) =====
export const createProductTypeSchema = z.object({
  name: z
    .string()
    .min(1, "Назва типу продукту обов'язкова")
    .max(100, "Назва типу продукту не може перевищувати 100 символів"),
  shelfLifeDays: z
    .number()
    .min(0, "Термін придатності не може бути від'ємним")
    .nullable(),
  shelfLifeHours: z
    .number()
    .min(0, "Термін придатності (години) не може бути від'ємним")
    .nullable(),
  meta: optionalJsonString,
});

export const updateProductTypeSchema = createProductTypeSchema;

// ===== User validators (matches CreateUserDtoValidator) =====
export const createUserSchema = z.object({
  email: z
    .string()
    .min(1, "Email обов'язковий")
    .email("Невалідний email")
    .max(200, "Email не може перевищувати 200 символів"),
  firstName: z
    .string()
    .min(1, "Ім'я обов'язкове")
    .max(100, "Ім'я не може перевищувати 100 символів"),
  lastName: z
    .string()
    .min(1, "Прізвище обов'язкове")
    .max(100, "Прізвище не може перевищувати 100 символів"),
  middleName: z
    .string()
    .max(100, "По батькові не може перевищувати 100 символів")
    .optional()
    .nullable()
    .or(z.literal("")),
  role: z.nativeEnum(UserRole, { errorMap: () => ({ message: "Невалідна роль" }) }),
  isActive: z.boolean(),
});

// ===== Update User validators (matches UpdateUserDtoValidator) =====
export const updateUserSchema = z.object({
  firstName: z
    .string()
    .max(100, "Ім'я не може перевищувати 100 символів")
    .optional()
    .nullable(),
  lastName: z
    .string()
    .max(100, "Прізвище не може перевищувати 100 символів")
    .optional()
    .nullable(),
  middleName: z
    .string()
    .max(100, "По батькові не може перевищувати 100 символів")
    .optional()
    .nullable(),
  role: z.nativeEnum(UserRole, { errorMap: () => ({ message: "Невалідна роль" }) })
    .optional()
    .nullable(),
  isActive: z.boolean().optional(),
});

// ===== Update Profile validators (matches UpdateProfileDtoValidator) =====
export const updateProfileSchema = z.object({
  firstName: z
    .string()
    .min(1, "Ім'я обов'язкове")
    .max(100, "Ім'я не може перевищувати 100 символів"),
  lastName: z
    .string()
    .min(1, "Прізвище обов'язкове")
    .max(100, "Прізвище не може перевищувати 100 символів"),
  middleName: z
    .string()
    .max(100, "По батькові не може перевищувати 100 символів")
    .optional()
    .nullable()
    .or(z.literal("")),
});

// ===== Invitation validators (matches CreateInvitationDtoValidator) =====
export const createInvitationSchema = z.object({
  email: z
    .string()
    .min(1, "Email обов'язковий")
    .email("Невалідний email")
    .max(200, "Email не може перевищувати 200 символів"),
  role: z.nativeEnum(UserRole, { errorMap: () => ({ message: "Невалідна роль" }) }),
});

// ===== Inferred types =====
export type CreateContainerFormData = z.infer<typeof createContainerSchema>;
export type UpdateContainerFormData = z.infer<typeof updateContainerSchema>;
export type FillContainerFormData = z.infer<typeof fillContainerSchema>;
export type UpdateContainerFillFormData = z.infer<typeof updateContainerFillSchema>;
export type CreateContainerTypeFormData = z.infer<typeof createContainerTypeSchema>;
export type UpdateContainerTypeFormData = z.infer<typeof updateContainerTypeSchema>;
export type CreateProductFormData = z.infer<typeof createProductSchema>;
export type UpdateProductFormData = z.infer<typeof updateProductSchema>;
export type CreateProductTypeFormData = z.infer<typeof createProductTypeSchema>;
export type UpdateProductTypeFormData = z.infer<typeof updateProductTypeSchema>;
export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
export type CreateInvitationFormData = z.infer<typeof createInvitationSchema>;
