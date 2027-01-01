import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { DashboardApi, DashboardSummary } from '../../api';
import { DashboardCard, DashboardPage, UsersPage } from '../../pages';
import { M2World } from './context';

const dashboard = new DashboardPage();
const users = new UsersPage();

const MONEY = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

const FIGURES: Array<{ card: DashboardCard; label: string; read: (summary: DashboardSummary) => string }> = [
  { card: 'Categories', label: 'Main categories', read: (s) => s.categories.mainCategories.toLocaleString('en-US') },
  { card: 'Categories', label: 'Sub-categories', read: (s) => s.categories.subCategories.toLocaleString('en-US') },
  { card: 'Plants', label: 'Total plants', read: (s) => s.plants.total.toLocaleString('en-US') },
  { card: 'Plants', label: 'Low stock', read: (s) => s.plants.lowStock.toLocaleString('en-US') },
  { card: 'Sales', label: 'Total sales', read: (s) => s.sales.total.toLocaleString('en-US') },
  { card: 'Sales', label: 'Total revenue', read: (s) => s.sales.revenue.toLocaleString('en-US', MONEY) },
  { card: 'Client Users', label: 'Total', read: (s) => s.users.total.toLocaleString('en-US') },
  { card: 'Client Users', label: 'Active', read: (s) => s.users.active.toLocaleString('en-US') },
  { card: 'Client Users', label: 'Inactive', read: (s) => s.users.inactive.toLocaleString('en-US') },
];

const toNumber = (text: string) => Number(text.replace(/,/g, ''));

When('the admin goes from the Users page to the Dashboard with the menu', function () {
  users.open();
  dashboard.openFromMenu();
});

When('the admin notes the Dashboard figures', function (this: M2World) {
  dashboard.open();
  FIGURES.forEach(({ card, label }) => {
    dashboard.figure(card, label).invoke('text').then((text) => {
      this.figures[`${card}/${label}`] = toNumber(text);
    });
  });
});

Then('the Dashboard shows these figures with their current values:', function (this: M2World, table: DataTable) {
  cy.location('pathname').should('eq', '/admin/dashboard');
  DashboardApi.summary(this.adminToken).then((response) => {
    const expected = FIGURES.map(({ card, label, read }) => ({ card, label, value: read(response.body.data!) }));
    table.hashes().forEach(({ card, figure }) => {
      const { value } = expected.find((entry) => entry.card === card && entry.label === figure)!;
      dashboard.cardTitle(card as DashboardCard).should('have.text', card);
      dashboard.figure(card as DashboardCard, figure).should('be.visible').and('have.text', value);
    });
  });
});

Then('{string} is highlighted as the current page in the menu', function (menuItem: string) {
  dashboard.activeMenuItem().should('have.length', 1).and('have.text', menuItem);
});

Then('the user list has as many users as the noted {string} client count', function (this: M2World, figure: string) {
  const count = this.figures[`Client Users/${figure}`];
  users.summary().should(($summary) => {
    expect($summary.text(), 'user list summary').to.match(new RegExp(` of ${count} users?$`));
  });
});

Then('the noted Total client count is the sum of Active and Inactive', function (this: M2World) {
  const sum = this.figures['Client Users/Active'] + this.figures['Client Users/Inactive'];
  expect(this.figures['Client Users/Total'], 'Total client users').to.eq(sum);
});

Then('the Dashboard figures have gone up by:', function (this: M2World, table: DataTable) {
  dashboard.open();
  table.hashes().forEach(({ card, figure, increase }) => {
    dashboard.figure(card as DashboardCard, figure).invoke('text').then((text) => {
      const change = toNumber(text) - this.figures[`${card}/${figure}`];
      expect(change, `increase of ${figure}`).to.be.closeTo(Number(increase), 0.001);
    });
  });
});

Then('the Total revenue is shown with two decimal places', function () {
  dashboard.figure('Sales', 'Total revenue').invoke('text').should('match', /^\d{1,3}(,\d{3})*\.\d{2}$/);
});
