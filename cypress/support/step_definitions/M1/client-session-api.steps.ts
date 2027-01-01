import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { AuthApi, PurchaseApi } from '../../api';
import { M1World } from './context';

When('the default client logs in through the API', function (this: M1World) {
  AuthApi.clientLogin(Cypress.expose('clientUsername'), Cypress.expose('clientPassword')).then((response) => {
    this.response = response;
  });
});

When('the client requests their account details with the returned token', function (this: M1World) {
  PurchaseApi.me(this.response.body.data.token).then((response) => {
    this.response = response;
  });
});

When('the client logs out through the API', function (this: M1World) {
  AuthApi.clientLogout(this.clientToken).then((response) => {
    this.response = response;
  });
});

When('the client requests their account details with the same token', function (this: M1World) {
  PurchaseApi.me(this.clientToken).then((response) => {
    this.response = response;
  });
});

Then('a Bearer token is returned for an active client', function (this: M1World) {
  const login = this.response.body.data;
  expect(login.token, 'token').to.be.a('string').and.not.be.empty;
  expect(login.tokenType, 'tokenType').to.eq('Bearer');
  expect(login.user.role, 'role').to.eq('CLIENT');
  expect(login.user.status, 'status').to.eq('ACTIVE');
});

Then('the account details are:', function (this: M1World, table: DataTable) {
  expect(this.response.body.data, 'account details').to.include(table.rowsHash());
});
