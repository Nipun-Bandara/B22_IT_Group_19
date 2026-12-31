import { Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { BuyPlantPage, CatalogPage, MyPurchasesPage, SalesPage } from '../../pages';
import { COLOURS, M6World, plantName } from './context';

const catalog = new CatalogPage();
const buyPage = new BuyPlantPage();
const purchases = new MyPurchasesPage();
const sales = new SalesPage();

When('a guest clicks Buy on the catalog card for {string}', function (this: M6World, alias: string) {
  const name = plantName(this, alias);
  catalog.open().searchFor(name);
  catalog.buyButton(name).click();
});

When('the client opens the Buy Plant page of {string}', function (this: M6World, alias: string) {
  buyPage.openFor(this.plants[alias].id);
});

When('the client changes the quantity to {int}', function (this: M6World, quantity: number) {
  buyPage.enterQuantity(String(quantity));
});

When('the client confirms a purchase of {int}', function (this: M6World, quantity: number) {
  buyPage.enterQuantity(String(quantity)).confirmPurchase();
});

When('the admin opens the Sales page and searches for {string}', function (this: M6World, alias: string) {
  sales.open().searchFor(plantName(this, alias));
});

Then('the guest is sent to the Client login page to return to the Buy Plant page of {string}', function (this: M6World, alias: string) {
  cy.location('pathname').should('eq', '/client/login');
  cy.location('search').should((search) => {
    expect(new URLSearchParams(search).get('returnTo'), 'returnTo').to.eq(`/client/plants/${this.plants[alias].id}/buy`);
  });
  buyPage.card().should('not.exist');
});

Then('the Buy Plant page shows {string} at {string} with {string} available', function (this: M6World, alias: string, price: string, stock: string) {
  buyPage.plantName().should('have.text', plantName(this, alias));
  buyPage.unitPrice().should('have.text', price);
  buyPage.availableStock().should('have.text', stock);
});

Then('the quantity is {string} and the Total Price is {string}', function (this: M6World, quantity: string, total: string) {
  buyPage.quantity().should('have.value', quantity);
  buyPage.totalPrice().should('have.text', total);
});

Then('the Total Price is {string}', function (this: M6World, total: string) {
  buyPage.totalPrice().should('have.text', total);
});

Then('the banner {string} is shown in {word} inside the card', function (this: M6World, text: string, colour: string) {
  buyPage.outOfStockBanner().should('be.visible').and('have.css', 'background-color', COLOURS[colour]);
  buyPage.outOfStockBanner().invoke('text').invoke('trim').should('eq', text);
});

Then('Confirm Purchase is disabled', function (this: M6World) {
  buyPage.confirmButton().should('be.disabled');
});

Then('the quantity error {string} is shown in {word}', function (this: M6World, text: string, colour: string) {
  buyPage.quantityError().should('be.visible').and('have.text', text).and('have.css', 'color', COLOURS[colour]);
});

Then('the client stays on the Buy Plant page of {string}', function (this: M6World, alias: string) {
  cy.location('pathname').should('eq', `/client/plants/${this.plants[alias].id}/buy`);
});

Then('the client is taken to My Purchases with the message {string}', function (this: M6World, message: string) {
  cy.location('pathname').should('eq', '/client/purchases');
  purchases.alertMessage().should('contain.text', message);
});

Then(
  'My Purchases lists {string} with quantity {string}, unit price {string} and total {string}',
  function (this: M6World, alias: string, quantity: string, unitPrice: string, total: string) {
    const name = plantName(this, alias);
    purchases.quantityOf(name).should('have.text', quantity);
    purchases.unitPriceOf(name).should('have.text', unitPrice);
    purchases.totalOf(name).should('have.text', total);
  },
);

Then(
  'the only sale listed is {string} with quantity {string}, total price {string} and customer {string}',
  function (this: M6World, alias: string, quantity: string, total: string, client: string) {
    const name = plantName(this, alias);
    sales.saleRows().should('have.length', 1);
    sales.plantOf(name).should('have.text', name);
    sales.quantityOf(name).should('have.text', quantity);
    sales.totalOf(name).should('have.text', total);
    sales.customerOf(name).should('have.text', this.clients[client].username);
  },
);
