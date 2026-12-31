import { Given } from '@badeball/cypress-cucumber-preprocessor';
import { AuthApi } from '../../api';
import { registerClient } from '../../data/factories';
import { visitLoggedIn } from '../../utils/session';
import { World } from '../../world';

Given('the admin has an API token', function (this: World) {
  AuthApi.adminToken().then((token) => {
    this.adminToken = token;
  });
});

Given('the default client has an API token', function (this: World) {
  AuthApi.clientToken().then((token) => {
    this.clientToken = token;
  });
});

Given('a registered client {string}', function (this: World, alias: string) {
  registerClient(alias).then((account) => {
    this.clients[alias] = account;
  });
});

Given('the client {string} has an API token', function (this: World, alias: string) {
  const account = this.clients[alias];
  AuthApi.clientToken(account.username, account.password).then((token) => {
    this.clientToken = token;
  });
});

Given('the admin is logged in to the Admin App', function (this: World) {
  AuthApi.adminLogin(Cypress.expose('adminUsername'), Cypress.expose('adminPassword')).then((response) => {
    expect(response.status, 'admin login').to.eq(200);
    this.login = response.body.data!;
    this.adminToken = this.login.token;
    visitLoggedIn('admin', '/admin/dashboard', this.login);
  });
});

Given('the default client is logged in to the Client App', function (this: World) {
  AuthApi.clientLogin(Cypress.expose('clientUsername'), Cypress.expose('clientPassword')).then((response) => {
    expect(response.status, 'client login').to.eq(200);
    this.login = response.body.data!;
    this.clientToken = this.login.token;
    visitLoggedIn('client', '/client/plants', this.login);
  });
});

Given('the client {string} is logged in to the Client App', function (this: World, alias: string) {
  const account = this.clients[alias];
  AuthApi.clientLogin(account.username, account.password).then((response) => {
    expect(response.status, `client login as ${account.username}`).to.eq(200);
    this.login = response.body.data!;
    this.clientToken = this.login.token;
    visitLoggedIn('client', '/client/plants', this.login);
  });
});
