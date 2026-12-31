import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { SaleApi } from '../../api';
import { uniquePlantName } from '../../data/unique';
import { ConfirmDialog, PlantFormPage, SaleRow, SalesPage } from '../../pages';
import { todayInSriLanka, toSriLankaTime } from '../../utils/dates';
import { COLOURS, M5World, nameTag } from './context';

const salesPage = new SalesPage();
const plantFormPage = new PlantFormPage();
const confirmDialog = new ConfirmDialog();

function expectedSales(world: M5World, table: DataTable): SaleRow[] {
  return table.hashes().map((row) => ({
    plant: world.plants[row.plant].name,
    quantity: row.quantity,
    total: row['total price'],
    customer: world.clients[row.customer]?.username ?? row.customer,
  }));
}

When("the admin views this scenario's sales on the Sales page", function (this: M5World) {
  salesPage.open().searchFor(nameTag(this));
});

When('the admin searches all sales for {string}', function (text: string) {
  salesPage.open().searchFor(text);
});

When('the admin searches the sales for a part of the name of {string} in upper case', function (this: M5World, alias: string) {
  salesPage.open().searchFor(this.plants[alias].name.slice(2).toUpperCase());
});

When('the admin searches the sales for a name that no plant or customer has', function () {
  salesPage.open().searchFor(uniquePlantName('No such sale'));
});

When('the admin filters the sales by customer type {string}', function (label: string) {
  salesPage.filterByCustomerType(label);
});

When("the admin filters this scenario's sales from today to today in Sri Lanka", function (this: M5World) {
  const today = todayInSriLanka();
  salesPage.open().applyFilters({ search: nameTag(this), soldFrom: today, soldTo: today });
});

When('the admin filters the sales from {string} to {string}', function (soldFrom: string, soldTo: string) {
  salesPage.applyFilters({ soldFrom, soldTo });
});

When('the admin sorts the sales by {string}', function (column: string) {
  salesPage.sortBy(column);
});

When('the admin chooses to delete the sale of {string}', function (this: M5World, alias: string) {
  salesPage.deleteSale(this.plants[alias].name);
});

When('the admin confirms the deletion of the sale', function () {
  confirmDialog.confirm();
});

When('the admin changes the price of {string} to {string} on the Edit Plant page', function (this: M5World, alias: string, price: string) {
  const { id, name, categoryName, quantity } = this.plants[alias];
  plantFormPage.openForEdit(id).fill({ name, category: categoryName, price, quantity: String(quantity) }).save();
});

Then('the Sales page lists exactly these sales, in order:', function (this: M5World, table: DataTable) {
  const expected = expectedSales(this, table);
  salesPage.saleRows().should(($rows) => {
    expect(salesPage.readSales($rows), 'listed sales').to.deep.eq(expected);
  });
});

Then('the Sales page lists this sale among others:', function (this: M5World, table: DataTable) {
  const [expected] = expectedSales(this, table);
  salesPage.saleRows().should(($rows) => {
    expect(salesPage.readSales($rows), 'listed sales').to.deep.include(expected);
  });
});

Then('the sale of {string} is not listed', function (this: M5World, alias: string) {
  const { name } = this.plants[alias];
  salesPage.saleRows().should(($rows) => {
    expect(salesPage.readSales($rows).map((sale) => sale.plant), 'listed plants').not.to.include(name);
  });
});

Then('the sales table has the columns {string}', function (columns: string) {
  salesPage.columnHeaders().should(($headers) => {
    expect([...$headers].map((header) => header.textContent?.trim()), 'columns').to.deep.eq(columns.split(', '));
  });
});

Then('the sale of {string} shows its sold date in Sri Lanka time and a Delete button', function (this: M5World, alias: string) {
  const { name } = this.plants[alias];
  SaleApi.list(this.adminToken, { search: name }).then((response) => {
    salesPage.soldDateOf(name).should('have.text', toSriLankaTime(response.body.data!.content[0].soldDate));
  });
  salesPage.deleteButton(name).should('be.visible').and('contain.text', 'Delete');
});

Then('the Sales page has a {string} button and {string} is highlighted in the menu', function (button: string, menuItem: string) {
  salesPage.sellPlantButton().should('be.visible').and('contain.text', button);
  salesPage.activeMenuItem().should('have.length', 1).and('have.text', menuItem);
});

Then('the customer type filter is {string}', function (label: string) {
  salesPage.selectedCustomerType().should('have.text', label);
});

Then('the message {string} is shown in red below the Sold to field', function (message: string) {
  salesPage.soldToError().should('be.visible').and('have.text', message).and('have.css', 'color', COLOURS.red);
});

Then('the sales list is empty with the message {string}', function (message: string) {
  salesPage.emptyMessage().should('be.visible').and('have.text', message);
  salesPage.saleRows().should('have.length', 1);
});

Then('the admin is asked to confirm deleting the sale of {int} {string} to {string}', function (this: M5World, quantity: number, alias: string, customer: string) {
  const { name } = this.plants[alias];
  confirmDialog
    .message()
    .should('have.text', `Are you sure you want to delete the sale of ${quantity} × "${name}" to ${customer}? The quantity will be returned to stock.`);
});

Then('the Sales page shows the success message {string}', function (message: string) {
  cy.location('pathname').should('eq', '/admin/sales');
  salesPage.alertMessage().should('be.visible').and('have.class', 'alert-success').and('have.text', message);
});
