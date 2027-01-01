import { BasePage } from './BasePage';

export type UserStatusFilter = 'All' | 'Active' | 'Inactive';

export class UsersPage extends BasePage {
  protected readonly path = '/admin/users';

  // The first list request must finish before a search or filter, or its late answer can replace the filtered rows.
  open(): this {
    super.open();
    this.table().should('not.contain.text', 'Loading');
    return this;
  }

  searchFor(text: string): this {
    cy.intercept({ method: 'GET', pathname: '/api/admin/users' }).as('userList');
    this.byTestId('user-search').clear().type(text);
    this.byTestId('user-search-button').click();
    cy.wait('@userList');
    return this;
  }

  filterByStatus(status: UserStatusFilter): this {
    this.byTestId('user-status-filter').select(status);
    return this;
  }

  goToPage(page: number): this {
    this.byTestId('pagination').find(`button[aria-label="Page ${page}"]`).click();
    return this;
  }

  // The dialog ignores clicks until its opening animation ends, which is when it takes the focus.
  deactivate(username: string): void {
    this.actionsOf(username).filter('.btn-deactivate').click();
    this.confirmPrompt().should('have.focus');
  }

  // The page acts on the answer only when the closing animation ends, so leaving earlier would hide what it does.
  waitUntilPromptCloses(): this {
    cy.get('body').should('not.have.class', 'modal-open');
    return this;
  }

  activate(username: string): void {
    this.actionsOf(username).filter('.btn-activate').click();
  }

  columnHeaders() {
    return this.table().find('thead th');
  }

  usernames() {
    return this.table().find('.user-username');
  }

  emails() {
    return this.table().find('.user-email');
  }

  statusBadgeOf(username: string) {
    return this.userRow(username).find('.user-status .badge');
  }

  actionsOf(username: string) {
    return this.userRow(username).find('button');
  }

  selectedStatus() {
    return this.byTestId('user-status-filter').find('option:selected');
  }

  summary() {
    return this.byTestId('list-summary');
  }

  emptyMessage() {
    return this.byTestId('users-empty');
  }

  confirmPrompt() {
    return this.byTestId('confirm-dialog');
  }

  private userRow(username: string) {
    return this.table().contains('tbody tr', username);
  }

  private table() {
    return this.byTestId('users-table');
  }
}
