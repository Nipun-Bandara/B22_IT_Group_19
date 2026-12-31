import { LoginData } from '../api';

const STORAGE_KEYS = {
  admin: 'qa.admin.session',
  client: 'qa.client.session',
} as const;

export type AppName = keyof typeof STORAGE_KEYS;

export function visitLoggedIn(app: AppName, path: string, login: LoginData): Cypress.Chainable<Cypress.AUTWindow> {
  const session = {
    token: login.token,
    expiresAt: login.expiresAt,
    username: login.user.username,
    fullName: login.user.fullName,
  };
  return cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem(STORAGE_KEYS[app], JSON.stringify(session));
    },
  });
}
