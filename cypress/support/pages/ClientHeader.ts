import { BasePage } from './BasePage';

export class ClientHeader extends BasePage {
  // The root address of the Client App, which has no page of its own.
  protected readonly path = '/client';

  goToRegister(): void {
    this.registerLink().click();
  }

  logout(): void {
    this.logoutButton().click();
  }

  loginLink() {
    return this.byTestId('header-login');
  }

  registerLink() {
    return this.byTestId('header-register');
  }

  username() {
    return this.byTestId('header-username');
  }

  myPurchasesLink() {
    return this.byTestId('header-my-purchases');
  }

  logoutButton() {
    return this.byTestId('header-logout');
  }
}
