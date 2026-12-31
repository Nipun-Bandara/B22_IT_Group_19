export interface ApiBody<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>;
}

export type ApiResponse<T = unknown> = Cypress.Response<ApiBody<T>>;

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export type Query = Record<string, string | number | boolean>;

export interface LoginData {
  token: string;
  expiresAt: string;
  user: User;
}

export interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'CLIENT';
  status: 'ACTIVE' | 'INACTIVE';
  registeredAt: string;
}

export interface Category {
  id: number;
  name: string;
  parentId: number | null;
  parentName: string | null;
}

export interface Plant {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  parentCategoryId: number;
  parentCategoryName: string;
  price: number;
  quantity: number;
  lowStock: boolean;
}

export interface CatalogPlant {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  parentCategoryName: string;
  categoryPath: string;
  price: number;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  stockLabel: string;
  availableQuantity: number | null;
  canBuy: boolean;
}

export interface Sale {
  id: number;
  plantId: number;
  plantName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  soldDate: string;
  customer: string;
  customerType: 'ADMIN' | 'CLIENT';
  customerId: number | null;
}

export interface Purchase {
  id: number;
  plantId: number;
  plantName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  purchaseDate: string;
}

export interface CategoryRequest {
  name: string | null;
  parentId: number | null;
}

export interface PlantRequest {
  name: string;
  categoryId: number;
  price: number | string;
  quantity: number | string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}
