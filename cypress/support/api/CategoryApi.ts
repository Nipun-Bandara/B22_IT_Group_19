import { ApiClient } from './ApiClient';
import { Category, CategoryRequest, Page, Query } from './types';

const BASE = '/api/admin/categories';

export class CategoryApi {
  static list(token: string, qs?: Query) {
    return ApiClient.get<Page<Category>>(BASE, { token, qs });
  }

  static get(token: string, id: number | string) {
    return ApiClient.get<Category>(`${BASE}/${id}`, { token });
  }

  static create(token: string, request: Partial<CategoryRequest>) {
    return ApiClient.post<Category>(BASE, { token, body: request });
  }

  static update(token: string, id: number | string, request: Partial<CategoryRequest>) {
    return ApiClient.put<Category>(`${BASE}/${id}`, { token, body: request });
  }

  static remove(token: string, id: number | string) {
    return ApiClient.delete(`${BASE}/${id}`, { token });
  }

  static mainCategories(token: string, excludeId?: number) {
    return ApiClient.get<Category[]>(`${BASE}/main`, { token, qs: excludeId ? { excludeId } : undefined });
  }

  static subCategories(token: string) {
    return ApiClient.get<Category[]>(`${BASE}/sub`, { token });
  }
}
