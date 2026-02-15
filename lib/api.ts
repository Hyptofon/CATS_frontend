import axios, { AxiosError } from "axios";
import type {
  ContainerDto,
  ContainerFillDto,
  ContainerTypeDto,
  CreateContainerDto,
  CreateContainerTypeDto,
  CreateInvitationDto,
  CreateProductDto,
  CreateProductTypeDto,
  CreateUserDto,
  FillContainerDto,
  InvitationDto,
  ProductDto,
  ProductTypeDto,
  SearchContainersDto,
  SearchContainerFillsDto,
  UpdateContainerDto,
  UpdateContainerFillDto,
  UpdateContainerTypeDto,
  UpdateProductDto,
  UpdateProductTypeDto,
  UpdateProfileDto,
  UpdateUserDto,
  UserDto,
  ValidationProblemDetails,
} from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5208";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("cats_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ValidationProblemDetails>) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("cats_token");
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// Helper to extract error message
// Helper to translate known error messages
function tryTranslateError(message: string): string | null {
  if (!message) return null;

  // Translation: "Product type 'X' is not allowed in container type 'Y'"
  const productTypeMatch = message.match(/Product type '(.*?)' is not allowed in container type '(.*?)'/);
  if (productTypeMatch) {
    return `Тип продукту '${productTypeMatch[1]}' не дозволений для типу тари '${productTypeMatch[2]}'`;
  }

  // Translation: "User with email ... already exists."
  const userExistsMatch = message.match(/User with email (.*?) already exists/i);
  if (userExistsMatch) {
    return `Користувач з email '${userExistsMatch[1]}' вже існує`;
  }

  // Translation: "You cannot deactivate your own account."
  if (message.match(/You cannot deactivate your own account/i)) {
    return "Ви не можете деактивувати власний акаунт";
  }

  return null;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    // 1. Check 'detail' field
    if (data?.detail) {
      const translated = tryTranslateError(data.detail);
      if (translated) return translated;
      return data.detail;
    }

    // 2. Check 'title' field
    if (data?.title) {
      const translated = tryTranslateError(data.title);
      if (translated) return translated;
      return data.title;
    }

    // 3. Check if data is a raw string
    if (typeof data === "string") {
      const translated = tryTranslateError(data);
      if (translated) return translated;
      return data;
    }

    // 4. Fallback based on status code
    switch (error.response?.status) {
      case 400:
        return "Невалідні дані запиту";
      case 401:
        return "Необхідна авторизація";
      case 403:
        return "У вас немає доступу до цієї дії";
      case 404:
        return "Запис не знайдено";
      case 409:
        // Try to verify if there is any other info in data even if structural checks failed? 
        // Usually 409 comes with a detail. If we reached here, it means we didn't find specific detail/title.
        return "Конфлікт даних";
      case 500:
        return "Виникла помилка на сервері. Спробуйте пізніше";
      default:
        return "Виникла невідома помилка";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Виникла невідома помилка";
}

export function getValidationErrors(error: unknown): Record<string, string[]> | null {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ValidationProblemDetails;
    if (data?.errors) return data.errors;
  }
  return null;
}

// ===== Containers API =====
export const containersApi = {
  getAll: () => api.get<ContainerDto[]>("/containers").then((r) => r.data),

  search: (params: SearchContainersDto) =>
    api.get<ContainerDto[]>("/containers/search", { params }).then((r) => r.data),

  getById: (id: number) => api.get<ContainerDto>(`/containers/${id}`).then((r) => r.data),

  getByCode: (code: string) =>
    api.get<ContainerDto>(`/containers/code/${code}`).then((r) => r.data),

  create: (data: CreateContainerDto) =>
    api.post<ContainerDto>("/containers", data).then((r) => r.data),

  update: (id: number, data: UpdateContainerDto) =>
    api.put<ContainerDto>(`/containers/${id}`, data).then((r) => r.data),

  delete: (id: number) => api.delete<ContainerDto>(`/containers/${id}`).then((r) => r.data),

  fill: (id: number, data: FillContainerDto) =>
    api.post<ContainerDto>(`/containers/${id}/fill`, data).then((r) => r.data),

  empty: (id: number) => api.post<ContainerDto>(`/containers/${id}/empty`).then((r) => r.data),

  updateFill: (id: number, data: UpdateContainerFillDto) =>
    api.put<ContainerDto>(`/containers/${id}/fill`, data).then((r) => r.data),

  getHistory: (id: number) =>
    api.get<ContainerFillDto[]>(`/containers/${id}/history`).then((r) => r.data),

  searchFills: (params: SearchContainerFillsDto) =>
    api.get<ContainerFillDto[]>("/containers/fills/search", { params }).then((r) => r.data),
};

// ===== Container Types API =====
export const containerTypesApi = {
  getAll: () => api.get<ContainerTypeDto[]>("/container-types").then((r) => r.data),

  getById: (id: number) =>
    api.get<ContainerTypeDto>(`/container-types/${id}`).then((r) => r.data),

  create: (data: CreateContainerTypeDto) =>
    api.post<ContainerTypeDto>("/container-types", data).then((r) => r.data),

  update: (id: number, data: UpdateContainerTypeDto) =>
    api.put<ContainerTypeDto>(`/container-types/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete<ContainerTypeDto>(`/container-types/${id}`).then((r) => r.data),
};

// ===== Products API =====
export const productsApi = {
  getAll: () => api.get<ProductDto[]>("/products").then((r) => r.data),

  search: (search?: string, productTypeId?: number) =>
    api
      .get<ProductDto[]>("/products/search", { params: { search, productTypeId } })
      .then((r) => r.data),

  getById: (id: number) => api.get<ProductDto>(`/products/${id}`).then((r) => r.data),

  create: (data: CreateProductDto) =>
    api.post<ProductDto>("/products", data).then((r) => r.data),

  update: (id: number, data: UpdateProductDto) =>
    api.put<ProductDto>(`/products/${id}`, data).then((r) => r.data),

  delete: (id: number) => api.delete<ProductDto>(`/products/${id}`).then((r) => r.data),
};

// ===== Product Types API =====
export const productTypesApi = {
  getAll: () => api.get<ProductTypeDto[]>("/product-types").then((r) => r.data),

  getById: (id: number) =>
    api.get<ProductTypeDto>(`/product-types/${id}`).then((r) => r.data),

  create: (data: CreateProductTypeDto) =>
    api.post<ProductTypeDto>("/product-types", data).then((r) => r.data),

  update: (id: number, data: UpdateProductTypeDto) =>
    api.put<ProductTypeDto>(`/product-types/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete<ProductTypeDto>(`/product-types/${id}`).then((r) => r.data),
};

// ===== Users API =====
export const usersApi = {
  getAll: () => api.get<UserDto[]>("/users").then((r) => r.data),

  getById: (id: string) => api.get<UserDto>(`/users/${id}`).then((r) => r.data),

  create: (data: CreateUserDto) => api.post<UserDto>("/users", data).then((r) => r.data),

  update: (id: string, data: UpdateUserDto) =>
    api.put<UserDto>(`/users/${id}`, data).then((r) => r.data),

  activate: (id: string) => api.post(`/users/${id}/activate`).then((r) => r.data),

  deactivate: (id: string) => api.post(`/users/${id}/deactivate`).then((r) => r.data),
};

// ===== Profile API =====
export const profileApi = {
  get: () => api.get<UserDto>("/profile").then((r) => r.data),

  update: (data: UpdateProfileDto) => api.put<UserDto>("/profile", data).then((r) => r.data),
};

// ===== Invitations API =====
export const invitationsApi = {
  create: (data: CreateInvitationDto) =>
    api.post<InvitationDto>("/invitations", data).then((r) => r.data),

  verify: (token: string) =>
    api.get<InvitationDto>(`/invitations/verify/${token}`).then((r) => r.data),
};

export default api;
