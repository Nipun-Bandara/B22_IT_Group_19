import { Given, Then } from '@badeball/cypress-cucumber-preprocessor';
import { AuthApi, PurchaseApi, SaleApi } from '../../api';
import { M5World } from './context';

Given('the client {string} has already bought {int} of {string}', function (this: M5World, client: string, quantity: number, alias: string) {
  const { username, password } = this.clients[client];
  AuthApi.clientToken(username, password)
    .then((token) => PurchaseApi.buy(token, this.plants[alias].id, quantity))
    .its('status')
    .should('eq', 201);
});

Then('no sale of {string} is recorded', function (this: M5World, alias: string) {
  SaleApi.list(this.adminToken, { search: this.plants[alias].name }).then((response) => {
    expect(response.status, 'list sales').to.eq(200);
    expect(response.body.data!.content, `sales of ${alias}`).to.deep.eq([]);
  });
});
