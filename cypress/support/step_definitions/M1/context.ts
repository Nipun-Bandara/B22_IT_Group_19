import { RegisterRequest } from '../../api';
import { uniqueEmail, uniqueUsername } from '../../data/unique';
import { World } from '../../world';

export interface M1World extends World {
  registration: RegisterRequest;
}

export const ERROR_RED = 'rgb(220, 53, 69)';

export function validRegistration(changes: Partial<RegisterRequest> = {}): RegisterRequest {
  return {
    fullName: 'Kamal Perera',
    email: uniqueEmail('kamal'),
    username: uniqueUsername('kamal'),
    password: 'Kamal@2026',
    confirmPassword: 'Kamal@2026',
    ...changes,
  };
}
