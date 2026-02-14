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
export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data?.detail) return data.detail;
    if (data?.title) return data.title;
    if (typeof data === "string") return data;
    switch (error.response?.status) {
      case 400:
        return "Невалідні дані запиту";
      case 403:
        return "У вас немає доступу до цієї дії";
      case 404:
        return "Запис не знайдено";
      case 409:
        return "Конфлікт даних";
      case 500:
        return "Виникла помилка на сервері. Спробуйте пізніше";
      default:
        return "Виникла невідома помилка";
    }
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
