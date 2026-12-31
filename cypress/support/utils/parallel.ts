export interface ParallelRequest {
  method: string;
  path: string;
  token?: string;
  body?: unknown;
}

export interface ParallelResponse {
  status: number;
  body: { success?: boolean; message?: string; data?: any; errors?: Record<string, string> };
}

export function sendTogether(requests: ParallelRequest[]): Cypress.Chainable<ParallelResponse[]> {
  return cy.task<ParallelResponse[]>('sendTogether', { baseUrl: Cypress.config('baseUrl'), requests });
}
