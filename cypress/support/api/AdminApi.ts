import { ApiClient } from './ApiClient';
import { Page, Query, User } from './types';

export interface DashboardSummary {
  categories: { mainCategories: number; subCategories: number };
  plants: { total: number; lowStock: number };
  sales: { total: number; revenue: number };
  users: { total: number; active: number; inactive: number };
}

export class UserApi {
  static list(token: string, qs?: Query) {
    return ApiClient.get<Page<User>>('/api/admin/users', { token, qs });
  }

  static activate(token: string, id: number | string) {
    return ApiClient.patch<User>(`/api/admin/users/${id}/activate`, { token });
  }

  static deactivate(token: string, id: number | string) {
    return ApiClient.patch<User>(`/api/admin/users/${id}/deactivate`, { token });
  }
}

export class DashboardApi {
  static summary(token: string) {
    return ApiClient.get<DashboardSummary>('/api/admin/dashboard/summary', { token });
  }
}

export class HealthApi {
  static check() {
    return ApiClient.get<{ status: string; database: string }>('/api/health');
  }
}
