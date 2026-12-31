import { ApiClient } from './ApiClient';
import { Page, Query, Sale } from './types';

const BASE = '/api/admin/sales';

export class SaleApi {
  static list(token: string, qs?: Query) {
    return ApiClient.get<Page<Sale>>(BASE, { token, qs });
  }

  static create(token: string, plantId: unknown, quantity: unknown) {
    return ApiClient.post<Sale>(BASE, { token, body: { plantId, quantity } });
  }

  static remove(token: string, id: number | string) {
    return ApiClient.delete(`${BASE}/${id}`, { token });
  }
}
