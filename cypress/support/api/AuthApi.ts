import { ApiClient } from './ApiClient';
import { LoginData, RegisterRequest, User } from './types';

export class AuthApi {
  static adminLogin(username: string, password: string) {
    return ApiClient.post<LoginData>('/api/admin/auth/login', { body: { username, password } });
  }

  static clientLogin(username: string, password: string) {
    return ApiClient.post<LoginData>('/api/client/public/auth/login', { body: { username, password } });
  }

  static register(request: Partial<RegisterRequest>, headers?: Record<string, string>) {
    return ApiClient.post<User>('/api/client/public/auth/register', { body: request, headers });
  }

  static adminLogout(token: string) {
    return ApiClient.post('/api/admin/auth/logout', { token });
  }

  static clientLogout(token: string) {
    return ApiClient.post('/api/client/auth/logout', { token });
  }

  static adminToken(): Cypress.Chainable<string> {
    return AuthApi.adminLogin(Cypress.expose('adminUsername'), Cypress.expose('adminPassword')).then((response) => {
      expect(response.status, 'admin login').to.eq(200);
      return response.body.data!.token;
    });
  }

  static clientToken(username = Cypress.expose('clientUsername'), password = Cypress.expose('clientPassword')): Cypress.Chainable<string> {
    return AuthApi.clientLogin(username, password).then((response) => {
      expect(response.status, `client login as ${username}`).to.eq(200);
      return response.body.data!.token;
    });
  }
}
