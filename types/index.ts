// ===== Enums =====
export enum UserRole {
  Operator = "Operator",
  Admin = "Admin",
}

export enum ContainerStatus {
  Empty = "Empty",
  Full = "Full",
}

// ===== User DTOs =====
export interface UserDto {
  id: string;
  email: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  role: UserRole;
  isActive: boolean;
}

export interface CreateUserDto {
  email: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  role: UserRole;
  isActive: boolean;
}

export interface UpdateUserDto {
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  role?: UserRole | null;
  isActive?: boolean;
}

export interface UpdateProfileDto {
  firstName: string;
  middleName?: string | null;
  lastName: string;
}

// ===== Invitation DTOs =====
export interface CreateInvitationDto {
  email: string;
  role: UserRole;
}

export interface InvitationDto {
  id: string;
  email: string;
  role: UserRole;
  expiresAt: string;
  isUsed: boolean;
  createdAt: string;
}

// ===== Product Type DTOs =====
export interface ProductTypeDto {
  id: number;
  name: string;
  shelfLifeDays: number | null;
  shelfLifeHours: number | null;
  meta: any;
  createdAt: string;
}

export interface CreateProductTypeDto {
  name: string;
  shelfLifeDays?: number | null;
  shelfLifeHours?: number | null;
  meta?: any;
}

export interface UpdateProductTypeDto {
  name: string;
  shelfLifeDays?: number | null;
  shelfLifeHours?: number | null;
  meta?: any;
}

// ===== Product DTOs =====
export interface ProductDto {
  id: number;
  name: string;
  description: string | null;
  productTypeId: number;
  productTypeName: string;
  shelfLifeDays: number | null;
  shelfLifeHours: number | null;
  createdAt: string;
}

export interface CreateProductDto {
  name: string;
  description?: string | null;
  productTypeId: number;
  shelfLifeDays?: number | null;
  shelfLifeHours?: number | null;
}

export interface UpdateProductDto {
  name: string;
  description?: string | null;
  productTypeId: number;
  shelfLifeDays?: number | null;
  shelfLifeHours?: number | null;
}

// ===== Container Type DTOs =====
export interface ContainerTypeDto {
  id: number;
  name: string;
  codePrefix: string;
  defaultUnit: string;
  meta: any; // Can be object from backend
  createdAt: string;
  allowedProductTypeNames: string[];
}

export interface CreateContainerTypeDto {
  name: string;
  codePrefix: string;
  defaultUnit: string;
  meta?: any; // Allow object
  allowedProductTypeIds: number[];
}

export interface UpdateContainerTypeDto {
  name: string;
  codePrefix: string;
  defaultUnit: string;
  meta?: any; // Allow object
  allowedProductTypeIds: number[];
}

// ===== Container DTOs =====
export interface ContainerDto {
  id: number;
  code: string;
  name: string;
  volume: number;
  unit: string;
  containerTypeId: number;
  containerTypeName: string;
  status: string;
  currentProductId: number | null;
  currentProductName: string | null;
  currentQuantity: number | null;
  currentProductionDate: string | null;
  currentExpirationDate: string | null;
  currentFilledAt: string | null;
  meta: any;
  createdAt: string;
}

export interface CreateContainerDto {
  code?: string | null;
  name: string;
  volume: number;
  unit: string;
  containerTypeId: number;
  meta?: any;
}

export interface UpdateContainerDto {
  name: string;
  volume: number;
  unit: string;
  containerTypeId: number;
  meta?: any;
}

export interface SearchContainersDto {
  searchTerm?: string;
  containerTypeId?: number;
  status?: ContainerStatus;
  productionDate?: string;
  currentProductId?: number;
  currentProductTypeId?: number;
  lastProductId?: number;
  showExpired?: boolean;
  filledToday?: string;
}

// ===== Container Fill DTOs =====
export interface FillContainerDto {
  productId: number;
  quantity: number;
  unit: string;
  productionDate: string;
  expirationDate?: string | null;
}

export interface UpdateContainerFillDto {
  productId?: number | null;
  quantity: number;
  unit: string;
  productionDate: string;
  expirationDate: string;
}

export interface ContainerFillDto {
  id: number;
  containerId: number;
  containerCode: string | null;
  productId: number;
  productName: string;
  quantity: number;
  unit: string;
  productionDate: string;
  filledDate: string;
  expirationDate: string;
  emptiedDate: string | null;
  filledByUserId: string;
  emptiedByUserId: string | null;
}

export interface SearchContainerFillsDto {
  productId?: number;
  productTypeId?: number;
  containerId?: number;
  fromDate?: string;
  toDate?: string;
  onlyActive?: boolean;
}

// ===== API Error =====
export interface ValidationProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  errors?: Record<string, string[]>;
}
