import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { MyPurchasesPage } from '../../pages';
import { M2World, plantName } from './context';

const purchases = new MyPurchasesPage();

When('the client chooses My Purchases in the header', function () {
  purchases.openFromHeader();
});

When('the client refreshes My Purchases', function () {
  cy.reload();
});

When('a guest opens the address of My Purchases', function () {
  purchases.open();
});

Then('My Purchases has the columns {string}', function (columns: string) {
  purchases.columnHeaders().should(($headers) => {
    expect([...$headers].map((header) => header.textContent!.trim()), 'columns').to.deep.eq(columns.split(', '));
  });
});

Then('My Purchases shows exactly these purchases, in order:', function (this: M2World, table: DataTable) {
  const expected = table.hashes().map((row) => ({
    plant: plantName(this, row.plant),
    quantity: row.quantity,
    unitPrice: row['unit price'],
    total: row.total,
  }));
  purchases.purchaseRows().should(($rows) => {
    expect(purchases.readPurchases($rows), 'purchases').to.deep.eq(expected);
  });
});

Then('every purchase shows its date but no action to change it', function () {
  purchases.purchaseDates().each(($date) => {
    expect($date.text(), 'purchase date').to.match(/^\d{2} [A-Z][a-z]{2,3} \d{4}, \d{2}:\d{2}$/);
  });
  purchases.rowActions().should('not.exist');
});

Then('My Purchases is empty with the message {string}', function (message: string) {
  purchases.emptyMessage().should('be.visible').and('have.text', message);
  purchases.purchaseRows().should('not.exist');
});

Then('My Purchases includes {string}', function (this: M2World, alias: string) {
  purchases.purchaseRow(plantName(this, alias)).should('be.visible');
});

Then('My Purchases includes {string} but no longer {string}', function (this: M2World, listed: string, deleted: string) {
  purchases.purchaseRow(plantName(this, listed)).should('be.visible');
  purchases.purchaseRow(plantName(this, deleted)).should('not.exist');
});

Then('the guest is sent to the Client login page to return to My Purchases', function () {
  cy.location('pathname').should('eq', '/client/login');
  cy.location('search').should((search) => {
    expect(new URLSearchParams(search).get('returnTo'), 'returnTo').to.eq('/client/purchases');
  });
});

Then('the My Purchases page is not shown', function () {
  purchases.table().should('not.exist');
});
