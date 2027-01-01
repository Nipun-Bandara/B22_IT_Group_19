import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { uniqueSuffix } from '../../data/unique';
import { ClientLoginPage, ConfirmDialog, UsersPage, UserStatusFilter } from '../../pages';
import { COLOURS, M2World, nameTag } from './context';

const users = new UsersPage();
const dialog = new ConfirmDialog();
const clientLoginPage = new ClientLoginPage();

const texts = ($elements: JQuery<HTMLElement>) => [...$elements].map((element) => element.textContent!.trim());

function username(world: M2World, alias: string): string {
  return world.clients[alias].username;
}

When('the admin opens the user list', function () {
  users.open();
});

When('the admin searches the user list for the scenario tag', function (this: M2World) {
  users.open().searchFor(nameTag(this));
});

When('the admin searches the user list for {string}', function (text: string) {
  users.open().searchFor(text);
});

When('the admin searches the user list for a name that no user has', function () {
  users.open().searchFor(`nobody${uniqueSuffix(8)}`);
});

When('the admin filters the user list by status {string}', function (status: UserStatusFilter) {
  users.filterByStatus(status);
});

When('the admin goes to page {int} of the user list', function (page: number) {
  users.goToPage(page);
});

When('the admin chooses to deactivate {string} in the user list', function (this: M2World, alias: string) {
  users.open().searchFor(username(this, alias)).deactivate(username(this, alias));
});

When('the admin cancels the deactivation', function () {
  dialog.cancel();
  users.waitUntilPromptCloses();
});

When('the admin confirms the deactivation', function () {
  dialog.confirm();
});

When('the admin activates {string} in the user list', function (this: M2World, alias: string) {
  users.open().searchFor(username(this, alias)).activate(username(this, alias));
});

Then('the user list has the columns {string}', function (columns: string) {
  users.columnHeaders().should(($headers) => {
    expect(texts($headers), 'columns').to.deep.eq(columns.split(', '));
  });
});

Then('the user list shows exactly these clients, in order:', function (this: M2World, table: DataTable) {
  const expected = table.raw().flat().map((alias) => username(this, alias));
  users.usernames().should(($names) => {
    expect(texts($names), 'listed users').to.deep.eq(expected);
  });
});

Then(
  'the user list shows {string} as {string} in {word} with only the action {string}',
  function (this: M2World, alias: string, status: string, colour: string, action: string) {
    const name = username(this, alias);
    users.statusBadgeOf(name).should('have.text', status).and('have.css', 'background-color', COLOURS[colour]);
    users.actionsOf(name).should(($buttons) => {
      expect(texts($buttons), 'actions').to.deep.eq([action]);
    });
  },
);

Then('the user list still shows {string} as {string} after it is reopened', function (this: M2World, alias: string, status: string) {
  const name = username(this, alias);
  users.searchFor(name);
  users.open().searchFor(name);
  users.statusBadgeOf(name).should('have.text', status);
});

Then('the user list is empty with the message {string}', function (message: string) {
  users.emptyMessage().should('be.visible').and('have.text', message);
  users.usernames().should('not.exist');
});

Then('every listed user has {string} in the email', function (text: string) {
  users.emails().should(($emails) => {
    texts($emails).forEach((email) => expect(email.toLowerCase(), 'email').to.contain(text));
  });
});

Then('the user list includes {string} but not {string}', function (listed: string, notListed: string) {
  users.usernames().should(($names) => {
    expect(texts($names), 'listed users').to.include(listed).and.not.include(notListed);
  });
});

Then('the status filter is {string}', function (status: UserStatusFilter) {
  users.selectedStatus().should('have.text', status);
});

Then('the admin is asked to confirm the deactivation of {string}', function (this: M2World, alias: string) {
  dialog.title().should('have.text', 'Deactivate user');
  dialog.message().should('have.text', `Are you sure you want to deactivate ${username(this, alias)}?`);
  dialog.confirmButton().should('have.text', 'Deactivate');
});

Then('no confirmation was asked for', function () {
  users.confirmPrompt().should('not.exist');
});

Then('no message is shown on the Users page', function () {
  users.alertMessage().should('not.exist');
});

Then('the Users page shows the success message {string}', function (message: string) {
  users.alertMessage().should('be.visible').and('have.class', 'alert-success').and('have.text', message);
});

Then('the client is logged out to the Client login page with the message {string}', function (message: string) {
  cy.location('pathname').should('eq', '/client/login');
  clientLoginPage.alertMessage().should('be.visible').and('have.text', message);
});
