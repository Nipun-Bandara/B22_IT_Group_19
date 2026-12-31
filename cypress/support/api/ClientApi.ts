import { ApiClient } from './ApiClient';
import { CatalogPlant, Page, Purchase, Query, User } from './types';

export interface BuyInfo {
  plantId: number;
  plantName: string;
  unitPrice: number;
  availableStock: number;
  outOfStock: boolean;
}

export interface CatalogCategory {
  id: number;
  name: string;
  subCategories: Array<{ id: number; name: string }>;
}

export class CatalogApi {
  static list(qs?: Query, token?: string) {
    return ApiClient.get<Page<CatalogPlant>>('/api/client/public/plants', { qs, token });
  }

  static get(id: number | string, token?: string) {
    return ApiClient.get<CatalogPlant>(`/api/client/public/plants/${id}`, { token });
  }

  static categories() {
    return ApiClient.get<CatalogCategory[]>('/api/client/public/categories');
  }
}

export class PurchaseApi {
  static buy(token: string | undefined, plantId: unknown, quantity: unknown) {
    return ApiClient.post<Purchase>('/api/client/purchases', { token, body: { plantId, quantity } });
  }

  static list(token: string | undefined, qs?: Query) {
    return ApiClient.get<Page<Purchase>>('/api/client/purchases', { token, qs });
  }

  static buyInfo(token: string | undefined, plantId: number | string) {
    return ApiClient.get<BuyInfo>(`/api/client/plants/${plantId}/buy-info`, { token });
  }

  static me(token: string | undefined) {
    return ApiClient.get<User>('/api/client/me', { token });
  }
}
