import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { uniqueCategoryName } from '../../data/unique';
import { CategoriesPage, ConfirmDialog } from '../../pages';
import { M3World } from './context';

const categoriesPage = new CategoriesPage();
const confirmDialog = new ConfirmDialog();

When('the admin searches the category list for the scenario tag', function (this: M3World) {
  categoriesPage.open().searchFor(this.categoryTag);
});

When('the admin searches the category list for a name that no category has', function () {
  categoriesPage.open().searchFor(uniqueCategoryName('Tulip'));
});

When('the admin filters the category list by the parent {string}', function (this: M3World, alias: string) {
  categoriesPage.open().filterByParent(this.categories[alias].name);
});

When('the admin sorts the category list by Parent', function () {
  categoriesPage.sortBy('Parent');
});

When('the admin goes to page {int} of the category list', function (page: number) {
  categoriesPage.goToPage(page);
});

When('the admin chooses to delete {string} in the category list', function (this: M3World, alias: string) {
  categoriesPage.deleteCategory(this.categories[alias].id);
});

When('the admin confirms the deletion of the category', function () {
  confirmDialog.confirm();
});

Then('the category list shows exactly these categories, in order:', function (this: M3World, table: DataTable) {
  const expected = table.hashes().map((row) => ({
    name: this.categories[row.name].name,
    parent: row.parent === '—' ? '—' : this.categories[row.parent].name,
  }));
  categoriesPage.rows().should(($rows) => {
    const actual = [...$rows].map((row) => ({
      name: row.querySelector('.category-name')?.textContent,
      parent: row.querySelector('.category-parent')?.textContent,
    }));
    expect(actual, 'listed categories').to.deep.eq(expected);
  });
});

Then('every listed category has an Edit and a Delete action', function () {
  categoriesPage.rows().each(($row) => {
    const id = Number($row.attr('data-id'));
    categoriesPage.editButton(id).should('be.visible').and('contain.text', 'Edit');
    categoriesPage.deleteButton(id).should('be.visible').and('be.enabled').and('contain.text', 'Delete');
  });
});

Then('the category list summary reads {string}', function (text: string) {
  categoriesPage.summary().should('have.text', text);
});

Then('the category list is empty with the message {string}', function (message: string) {
  categoriesPage.emptyMessage().should('be.visible').and('have.text', message);
  categoriesPage.rows().should('not.exist');
});

Then('the admin is asked to confirm the deletion of the category {string}', function (this: M3World, alias: string) {
  confirmDialog
    .message()
    .should('have.text', `Are you sure you want to delete the category "${this.categories[alias].name}"?`);
});

Then('the category list page shows the success message {string}', function (message: string) {
  cy.location('pathname').should('eq', '/admin/categories');
  categoriesPage.alertMessage().should('be.visible').and('have.class', 'alert-success').and('have.text', message);
});

Then('the category list page shows the error message {string}', function (message: string) {
  categoriesPage.alertMessage().should('be.visible').and('have.class', 'alert-danger').and('have.text', message);
});

Then('{string} is in the category list with the parent {string}', function (this: M3World, alias: string, parentAlias: string) {
  const { id, name } = this.categories[alias];
  categoriesPage.open().searchFor(name);
  categoriesPage.name(id).should('have.text', name);
  categoriesPage.parent(id).should('have.text', this.categories[parentAlias].name);
});
