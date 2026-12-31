import { ApiResponse, Category, LoginData, Plant, Sale } from './api';
import { ClientAccount } from './data/factories';

export interface World extends Mocha.Context {
  adminToken: string;
  clientToken: string;
  login: LoginData;
  response: ApiResponse<any>;
  responses: ApiResponse<any>[];
  categories: Record<string, Category>;
  plants: Record<string, Plant>;
  sales: Record<string, Sale>;
  clients: Record<string, ClientAccount>;
}

export function resetWorld(world: World): void {
  world.categories = {};
  world.plants = {};
  world.sales = {};
  world.clients = {};
  world.responses = [];
}
