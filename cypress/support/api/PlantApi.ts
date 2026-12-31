import { ApiClient } from './ApiClient';
import { Page, Plant, PlantRequest, Query } from './types';

const BASE = '/api/admin/plants';

export class PlantApi {
  static list(token: string, qs?: Query) {
    return ApiClient.get<Page<Plant>>(BASE, { token, qs });
  }

  static get(token: string, id: number | string) {
    return ApiClient.get<Plant>(`${BASE}/${id}`, { token });
  }

  static create(token: string, request: Partial<PlantRequest>) {
    return ApiClient.post<Plant>(BASE, { token, body: request });
  }

  static update(token: string, id: number | string, request: Partial<PlantRequest>) {
    return ApiClient.put<Plant>(`${BASE}/${id}`, { token, body: request });
  }

  static remove(token: string, id: number | string) {
    return ApiClient.delete(`${BASE}/${id}`, { token });
  }

  static inStock(token: string) {
    return ApiClient.get<Array<Pick<Plant, 'id' | 'name' | 'price' | 'quantity'> & { label: string }>>(`${BASE}/in-stock`, { token });
  }
}
