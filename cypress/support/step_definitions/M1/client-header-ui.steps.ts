import { Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { CatalogPage, ClientHeader, ClientLoginPage } from '../../pages';
import { M1World } from './context';

const header = new ClientHeader();
const catalog = new CatalogPage();
const loginPage = new ClientLoginPage();

function expectClientHeader(username: string): void {
  header.username().should('be.visible').and('have.text', username);
  header.myPurchasesLink().should('be.visible').and('have.text', 'My Purchases');
  header.logoutButton().should('be.visible').and('have.text', 'Logout');
  header.loginLink().should('not.exist');
  header.registerLink().should('not.exist');
}

When('a guest opens the root address of the Client App', function () {
  header.open();
});

When('a guest opens the Plant Catalog', function () {
  catalog.open();
});

When('the guest clicks Register in the header', function () {
  header.goToRegister();
});

When('the default client logs in on the Client login page', function () {
  loginPage.open().loginAs(Cypress.expose('clientUsername'), Cypress.expose('clientPassword'));
});

When('the client logs out from the header', function () {
  header.logout();
});

Then('the Plant Catalog is shown', function () {
  cy.location('pathname').should('eq', '/client/plants');
  catalog.heading().should('be.visible').and('have.text', 'Plant Catalog');
});

Then('the Plant Catalog is shown with the message {string}', function (message: string) {
  cy.location('pathname').should('eq', '/client/plants');
  catalog.alertMessage().should('be.visible').and('have.text', message);
});

Then('the header shows only the guest links Login and Register', function () {
  header.loginLink().should('be.visible').and('have.text', 'Login');
  header.registerLink().should('be.visible').and('have.text', 'Register');
  header.username().should('not.exist');
  header.myPurchasesLink().should('not.exist');
  header.logoutButton().should('not.exist');
});

Then('the header shows the username of the default client, My Purchases and Logout', function () {
  expectClientHeader(Cypress.expose('clientUsername'));
});

Then('the header shows the username of the new client, My Purchases and Logout', function (this: M1World) {
  expectClientHeader(this.registration.username);
});
