import { RegisterRequest, User } from '../../api';
import { uniqueEmail, uniqueSuffix, uniqueUsername } from '../../data/unique';
import { ParallelResponse } from '../../utils/parallel';
import { World } from '../../world';

export interface M1World extends World {
  registration: RegisterRequest;
  adminAccount: User;
  parallelResponses: ParallelResponse[];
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

export function usernameOfLength(length: number): string {
  return uniqueSuffix(Math.min(length, 5)).padStart(length, 'u');
}

export function emailOfLength(length: number): string {
  const localPart = uniqueSuffix(8).padStart(60, 'b');
  const ending = '.com';
  return `${localPart}@`.padEnd(length - ending.length, 'c') + ending;
}
