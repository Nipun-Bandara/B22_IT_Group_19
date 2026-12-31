import { BasePage } from './BasePage';

abstract class LoginPage extends BasePage {
  loginAs(username: string, password: string): void {
    this.byTestId('login-username').clear();
    if (username) this.byTestId('login-username').type(username);
    this.byTestId('login-password').clear();
    if (password) this.byTestId('login-password').type(password, { log: false });
    this.byTestId('login-submit').click();
  }

  title() {
    return this.byTestId('login-title');
  }

  brandName() {
    return this.byTestId('brand-name');
  }

  alertMessage() {
    return this.byTestId('login-alert').find('.alert');
  }

  usernameError() {
    return this.byTestId('login-username-error');
  }

  passwordError() {
    return this.byTestId('login-password-error');
  }

  passwordField() {
    return this.byTestId('login-password');
  }
}

export class AdminLoginPage extends LoginPage {
  protected readonly path = '/admin/login';
}

export class ClientLoginPage extends LoginPage {
  protected readonly path = '/client/login';

  openWithReturnTo(returnTo: string): this {
    cy.visit(`${this.path}?returnTo=${encodeURIComponent(returnTo)}`);
    return this;
  }

  continueAsGuest(): void {
    this.byTestId('continue-as-guest').click();
  }

  goToRegister(): void {
    this.byTestId('register-link').click();
  }
}
