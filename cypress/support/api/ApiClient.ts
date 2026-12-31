import { ApiBody, ApiResponse, Query } from './types';

export interface RequestOptions {
  token?: string;
  body?: Cypress.RequestBody;
  qs?: Query;
  headers?: Record<string, string>;
}

export class ApiClient {
  static send<T = unknown>(method: string, path: string, options: RequestOptions = {}): Cypress.Chainable<ApiResponse<T>> {
    const headers: Record<string, string> = { ...options.headers };
    if (options.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    return cy.request<ApiBody<T>>({
      method,
      url: path,
      body: options.body,
      qs: options.qs,
      headers,
      failOnStatusCode: false,
    });
  }

  static get<T = unknown>(path: string, options?: RequestOptions) {
    return ApiClient.send<T>('GET', path, options);
  }

  static post<T = unknown>(path: string, options?: RequestOptions) {
    return ApiClient.send<T>('POST', path, options);
  }

  static put<T = unknown>(path: string, options?: RequestOptions) {
    return ApiClient.send<T>('PUT', path, options);
  }

  static patch<T = unknown>(path: string, options?: RequestOptions) {
    return ApiClient.send<T>('PATCH', path, options);
  }

  static delete<T = unknown>(path: string, options?: RequestOptions) {
    return ApiClient.send<T>('DELETE', path, options);
  }
}
