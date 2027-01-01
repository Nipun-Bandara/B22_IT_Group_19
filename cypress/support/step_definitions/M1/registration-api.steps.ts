import { Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { ApiClient, AuthApi, RegisterRequest, UserApi } from '../../api';
import { sendTogether } from '../../utils/parallel';
import { emailOfLength, M1World, usernameOfLength, validRegistration } from './context';

const REGISTER_PATH = '/api/client/public/auth/register';

function sendRegistration(world: M1World, changes: Partial<RegisterRequest> = {}): void {
  world.registration = validRegistration(changes);
  AuthApi.register(world.registration).then((response) => {
    world.response = response;
  });
}

When('a valid registration is sent', function (this: M1World) {
  sendRegistration(this);
});

When('a registration is sent with no fields', function (this: M1World) {
  AuthApi.register({}).then((response) => {
    this.response = response;
  });
});

When(
  'a registration is sent with the extra fields role {string}, status {string} and the id of the admin account',
  function (this: M1World, role: string, status: string) {
    AuthApi.adminLogin(Cypress.expose('adminUsername'), Cypress.expose('adminPassword')).then((login) => {
      expect(login.status, 'admin login').to.eq(200);
      this.adminAccount = login.body.data!.user;
      const extraFields = { role, status, id: this.adminAccount.id };
      sendRegistration(this, extraFields as Partial<RegisterRequest>);
    });
  },
);

When('a registration is sent with a username of {int} characters', function (this: M1World, length: number) {
  sendRegistration(this, { username: usernameOfLength(length) });
});

When('a registration is sent with an email of {int} characters', function (this: M1World, length: number) {
  sendRegistration(this, { email: emailOfLength(length) });
});

When('a registration is sent with the username {string}', function (this: M1World, username: string) {
  sendRegistration(this, { username });
});

When('a registration is sent with the full name {string}', function (this: M1World, fullName: string) {
  sendRegistration(this, { fullName });
});

When('a registration is sent with the email {string}', function (this: M1World, email: string) {
  sendRegistration(this, { email });
});

When('a registration is sent with the username of {string} in capitals with spaces around it', function (this: M1World, alias: string) {
  sendRegistration(this, { username: `  ${this.clients[alias].username.toUpperCase()}  ` });
});

When('a registration is sent with the username of {string} and the password {string}', function (this: M1World, alias: string, password: string) {
  sendRegistration(this, { username: this.clients[alias].username, password, confirmPassword: password });
});

When('the same registration is sent {int} times at the same moment', function (this: M1World, count: number) {
  this.registration = validRegistration();
  const request = { method: 'POST', path: REGISTER_PATH, body: this.registration };
  sendTogether(Array.from({ length: count }, () => request)).then((responses) => {
    this.parallelResponses = responses;
  });
});

When('a valid registration is sent with the Content-Type {string}', function (this: M1World, contentType: string) {
  this.registration = validRegistration();
  ApiClient.post(REGISTER_PATH, {
    headers: { 'Content-Type': contentType },
    body: JSON.stringify(this.registration),
  }).then((response) => {
    this.response = response;
  });
});

When('the registration endpoint is called with GET', function (this: M1World) {
  ApiClient.get(REGISTER_PATH).then((response) => {
    this.response = response;
  });
});

Then('the new account is an active client and no token is returned', function (this: M1World) {
  const account = this.response.body.data;
  expect(account.username, 'username').to.eq(this.registration.username);
  expect(account.fullName, 'fullName').to.eq(this.registration.fullName);
  expect(account.email, 'email').to.eq(this.registration.email);
  expect(account.role, 'role').to.eq('CLIENT');
  expect(account.status, 'status').to.eq('ACTIVE');
  expect(account, 'account').not.to.have.property('token');
});

Then('the new client can log in to the Client App', function (this: M1World) {
  AuthApi.clientLogin(this.registration.username, this.registration.password).then((response) => {
    expect(response.status, 'login status').to.eq(200);
    expect(response.body.message, 'login message').to.eq('Login successful');
    expect(response.body.data!.token, 'token').to.be.a('string').and.not.be.empty;
  });
});

Then('the new client is refused by the Admin App with {string}', function (this: M1World, message: string) {
  AuthApi.adminLogin(this.registration.username, this.registration.password).then((response) => {
    expect(response.status, 'admin login status').to.eq(403);
    expect(response.body.success, 'success').to.eq(false);
    expect(response.body.message, 'message').to.eq(message);
  });
});

Then('the admin account is unchanged', function (this: M1World) {
  AuthApi.adminLogin(Cypress.expose('adminUsername'), Cypress.expose('adminPassword')).then((response) => {
    expect(response.status, 'admin login').to.eq(200);
    expect(response.body.data!.user, 'admin account').to.deep.eq(this.adminAccount);
  });
});

Then('exactly {int} response is 201 with the message {string}', function (this: M1World, count: number, message: string) {
  const created = this.parallelResponses.filter((response) => response.status === 201);
  expect(created.map((response) => response.body.message), 'messages of the 201 responses').to.deep.eq(Array(count).fill(message));
});

Then('the other {int} responses are normal duplicate errors for the username and the email', function (this: M1World, count: number) {
  const rejected = this.parallelResponses.filter((response) => response.status !== 201);
  const duplicateError = {
    status: 409,
    body: {
      success: false,
      message: 'Validation failed',
      errors: { username: 'Username is already taken', email: 'Email is already registered' },
    },
  };
  expect(rejected, 'rejected responses').to.deep.eq(Array(count).fill(duplicateError));
});

Then('exactly {int} account(s) exist(s) with the entered username', function (this: M1World, count: number) {
  const { username } = this.registration;
  AuthApi.adminToken()
    .then((token) => UserApi.list(token, { search: username }))
    .then((response) => {
      expect(response.status, 'user search').to.eq(200);
      const usernames = response.body.data!.content.map((user) => user.username);
      expect(usernames, 'accounts found').to.deep.eq(Array(count).fill(username));
    });
});
