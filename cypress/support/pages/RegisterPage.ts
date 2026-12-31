import { RegisterRequest } from '../api';
import { BasePage } from './BasePage';

const FIELDS = {
  'Full Name': 'register-full-name',
  Email: 'register-email',
  Username: 'register-username',
  Password: 'register-password',
  'Confirm Password': 'register-confirm-password',
} as const;

export type RegisterField = keyof typeof FIELDS;

export class RegisterPage extends BasePage {
  protected readonly path = '/client/register';

  enter(field: RegisterField, value: string): this {
    this.field(field).clear().type(value);
    return this;
  }

  submit(): void {
    this.byTestId('register-submit').click();
  }

  registerWith(details: RegisterRequest): void {
    this.enter('Full Name', details.fullName)
      .enter('Email', details.email)
      .enter('Username', details.username)
      .enter('Password', details.password)
      .enter('Confirm Password', details.confirmPassword)
      .submit();
  }

  goToLogin(): void {
    this.byTestId('login-link').click();
  }

  title() {
    return this.byTestId('register-title');
  }

  form() {
    return this.byTestId('register-form');
  }

  field(field: RegisterField) {
    return this.byTestId(FIELDS[field]);
  }

  label(field: RegisterField) {
    return this.form().contains('label', new RegExp(`^${field}`));
  }

  errorBelow(field: RegisterField) {
    return this.byTestId(`${FIELDS[field]}-error`);
  }
}
