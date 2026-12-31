import { AuthApi, Category, CategoryApi, Plant, PlantApi, Sale, SaleApi, User } from '../api';
import { uniqueCategoryName, uniqueEmail, uniquePlantName, uniqueUsername } from './unique';

export interface ClientAccount {
  username: string;
  password: string;
  user: User;
}

export interface PlantSpec {
  name?: string;
  categoryId: number;
  price: number;
  quantity: number;
}

const WEB_PAGE_HEADERS = { 'X-Requested-With': 'XMLHttpRequest' };

export function createMainCategory(token: string, base?: string): Cypress.Chainable<Category> {
  return CategoryApi.create(token, { name: uniqueCategoryName(base), parentId: null }).then((response) => {
    expect(response.status, 'create main category').to.eq(201);
    return response.body.data!;
  });
}

export function createSubCategory(token: string, parentId: number, base?: string): Cypress.Chainable<Category> {
  return CategoryApi.create(token, { name: uniqueCategoryName(base), parentId }).then((response) => {
    expect(response.status, 'create sub-category').to.eq(201);
    return response.body.data!;
  });
}

export function createPlant(token: string, spec: PlantSpec): Cypress.Chainable<Plant> {
  const request = { ...spec, name: spec.name ?? uniquePlantName() };
  return PlantApi.create(token, request).then((response) => {
    expect(response.status, `create plant ${request.name}`).to.eq(201);
    return response.body.data!;
  });
}

export function createSale(token: string, plantId: number, quantity: number): Cypress.Chainable<Sale> {
  return SaleApi.create(token, plantId, quantity).then((response) => {
    expect(response.status, 'create sale').to.eq(201);
    return response.body.data!;
  });
}

// Registered the way the web page does it: without this header the account cannot log in (BUG-001).
export function registerClient(base = 'client', password = 'Client@123'): Cypress.Chainable<ClientAccount> {
  const username = uniqueUsername(base);
  const request = { fullName: 'Test Client', email: uniqueEmail(base), username, password, confirmPassword: password };
  return AuthApi.register(request, WEB_PAGE_HEADERS).then((response) => {
    expect(response.status, `register ${username}`).to.eq(201);
    return { username, password, user: response.body.data! };
  });
}
