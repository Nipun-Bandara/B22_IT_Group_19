import { DataTable, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { AuthApi, RegisterRequest, UserApi } from '../../api';
import { ClientLoginPage, RegisterField, RegisterPage } from '../../pages';
import { ERROR_RED, M1World, validRegistration } from './context';

const registerPage = new RegisterPage();
const loginPage = new ClientLoginPage();

const DETAIL_OF: Record<RegisterField, keyof RegisterRequest> = {
  'Full Name': 'fullName',
  Email: 'email',
  Username: 'username',
  Password: 'password',
  'Confirm Password': 'confirmPassword',
};

function register(world: M1World, changes: Partial<RegisterRequest> = {}): void {
  world.registration = validRegistration(changes);
  registerPage.open().registerWith(world.registration);
}

Given('the admin has deactivated the client {string}', function (this: M1World, alias: string) {
  UserApi.deactivate(this.adminToken, this.clients[alias].user.id).then((response) => {
    expect(response.status, `deactivate ${alias}`).to.eq(200);
  });
});

When('a guest opens the Registration page', function () {
  registerPage.open();
});

When('the logged-in client opens the Registration page', function () {
  registerPage.open();
});

When('the guest enters {string} as the password and its confirmation', function (password: string) {
  registerPage.enter('Password', password).enter('Confirm Password', password);
});

When('the guest follows the "Already have an account? Log in" link', function () {
  registerPage.goToLogin();
});

When('a guest registers with valid details', function (this: M1World) {
  register(this);
});

When('a guest submits the empty registration form', function () {
  registerPage.open().submit();
});

When('a guest registers with {string} as the {string}', function (this: M1World, value: string, field: RegisterField) {
  register(this, { [DETAIL_OF[field]]: value });
});

When('a guest registers with the password {string} confirmed as {string}', function (this: M1World, password: string, confirmPassword: string) {
  register(this, { password, confirmPassword });
});

When('a guest registers with the username of {string} starting with a capital letter', function (this: M1World, alias: string) {
  const { username } = this.clients[alias];
  register(this, { username: username[0].toUpperCase() + username.slice(1) });
});

When('the new client logs in', function (this: M1World) {
  loginPage.loginAs(this.registration.username, this.registration.password);
});

Then('these mandatory fields are shown:', function (table: DataTable) {
  table.raw().flat().forEach((field) => {
    registerPage.label(field as RegisterField).should('be.visible').and('have.text', `${field} *`);
    registerPage.field(field as RegisterField).should('be.visible').and('have.value', '');
  });
});

Then('both password fields hold {string} but mask it', function (password: string) {
  registerPage.field('Password').should('have.value', password).and('have.attr', 'type', 'password');
  registerPage.field('Confirm Password').should('have.value', password).and('have.attr', 'type', 'password');
});

Then('the Client login page opens', function () {
  cy.location('pathname').should('eq', '/client/login');
  loginPage.title().should('be.visible').and('have.text', 'Login');
});

Then('the Client login page opens with the message {string}', function (message: string) {
  cy.location('pathname').should('eq', '/client/login');
  loginPage.alertMessage().should('be.visible').and('have.text', message);
});

Then('the Registration page is shown', function () {
  cy.location('pathname').should('eq', '/client/register');
  registerPage.title().should('be.visible').and('have.text', 'Create an account');
});

Then('the registration form is not shown', function () {
  registerPage.form().should('not.exist');
});

Then('these registration errors are shown in red below their fields:', function (table: DataTable) {
  table.hashes().forEach(({ field, message }) => {
    registerPage
      .errorBelow(field as RegisterField)
      .should('be.visible')
      .and('have.text', message)
      .and('have.css', 'color', ERROR_RED);
  });
});

Then('the registration error {string} is shown in red below {string}', function (message: string, field: RegisterField) {
  registerPage.errorBelow(field).should('be.visible').and('have.text', message).and('have.css', 'color', ERROR_RED);
});

Then('no account is created with the entered email', function (this: M1World) {
  const { email } = this.registration;
  AuthApi.adminToken()
    .then((token) => UserApi.list(token, { search: email }))
    .then((response) => {
      expect(response.status, 'user search').to.eq(200);
      const emails = response.body.data!.content.map((user) => user.email);
      expect(emails, 'registered emails').not.to.include(email);
    });
});
