import { DataTable, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { uniqueCategoryName } from '../../data/unique';
import { CategoriesPage, CategoryFormField, CategoryFormPage } from '../../pages';
import { M3World } from './context';

const NO_PARENT = 'None (main category)';
const ERROR_RED = 'rgb(220, 53, 69)';

const categoriesPage = new CategoriesPage();
const categoryFormPage = new CategoryFormPage();

function parentLabel(world: M3World, parent: string): string {
  return parent === NO_PARENT ? NO_PARENT : world.categories[parent].name;
}

Given('the admin is on the Add Category page', function () {
  categoryFormPage.open();
});

Given('the admin goes from the category list to the Add Category page', function () {
  categoriesPage.open().goToAddCategory();
  cy.location('pathname').should('eq', '/admin/categories/add');
});

When('the admin saves a new category {string} without choosing a parent', function (this: M3World, base: string) {
  this.newCategoryName = uniqueCategoryName(base);
  categoryFormPage.enterName(this.newCategoryName).save();
});

When('the admin tries to save a category named {string} with the parent {string}', function (this: M3World, name: string, parent: string) {
  categoryFormPage.enterName(name).selectParent(parentLabel(this, parent)).save();
});

When(
  'the admin tries to save a category under {string} with the name of {string} in upper case',
  function (this: M3World, parentAlias: string, alias: string) {
    const name = this.categories[alias].name.toUpperCase();
    categoryFormPage.enterName(name).selectParent(this.categories[parentAlias].name).save();
  },
);

When('the admin renames {string} to {string} on the Edit Category page', function (this: M3World, alias: string, base: string) {
  this.newCategoryName = uniqueCategoryName(base);
  categoryFormPage.openForEdit(this.categories[alias].id).enterName(this.newCategoryName).save();
});

When('the admin tries to make {string} a main category on the Edit Category page', function (this: M3World, alias: string) {
  categoryFormPage.openForEdit(this.categories[alias].id).selectParent(NO_PARENT).save();
});

When('the admin chooses to edit {string} in the category list', function (this: M3World, alias: string) {
  const { id, name } = this.categories[alias];
  categoriesPage.open().searchFor(name).editCategory(id);
});

When('the admin opens the Edit Category page of {string}', function (this: M3World, alias: string) {
  categoryFormPage.openForEdit(this.categories[alias].id);
});

Then('the new category is in the category list without a parent', function (this: M3World) {
  categoriesPage.searchFor(this.newCategoryName);
  categoriesPage.rows().should('have.length', 1);
  categoriesPage.rows().find('.category-name').should('have.text', this.newCategoryName);
  categoriesPage.rows().find('.category-parent').should('have.text', '—');
});

Then('the category list shows {string} with its new name and without a parent', function (this: M3World, alias: string) {
  const { id } = this.categories[alias];
  categoriesPage.searchFor(this.newCategoryName);
  categoriesPage.name(id).should('have.text', this.newCategoryName);
  categoriesPage.parent(id).should('have.text', '—');
});

Then('the category form shows {string} in red below {string}', function (message: string, field: CategoryFormField) {
  categoryFormPage.fieldError(field).should('be.visible').and('have.text', message).and('have.css', 'color', ERROR_RED);
});

Then('the Add Category page stays open', function () {
  cy.location('pathname').should('eq', '/admin/categories/add');
  categoryFormPage.form().should('be.visible');
});

Then('the Edit Category page of {string} opens with its name and the parent {string}', function (this: M3World, alias: string, parent: string) {
  const { id, name } = this.categories[alias];
  cy.location('pathname').should('eq', `/admin/categories/edit/${id}`);
  categoryFormPage.nameField().should('have.value', name);
  categoryFormPage.selectedParent().should('have.text', parentLabel(this, parent));
});

Then('the Parent Category dropdown offers:', function (this: M3World, table: DataTable) {
  const expected = table.raw().map(([parent]) => parentLabel(this, parent));
  categoryFormPage.parentOptions().should(($options) => {
    expect([...$options].map((option) => option.textContent), 'dropdown options').to.include.members(expected);
  });
});

// Checked after "offers", which waits until the options are loaded.
Then('the Parent Category dropdown does not offer:', function (this: M3World, table: DataTable) {
  categoryFormPage.parentOptions().should(($options) => {
    const labels = [...$options].map((option) => option.textContent);
    const offered = table.raw().flat().filter((alias) => labels.includes(this.categories[alias].name));
    expect(offered, 'options that should not be listed').to.deep.eq([]);
  });
});

Then('the page shows {string} instead of the category form', function (message: string) {
  categoryFormPage.notFoundMessage().should('be.visible').and('have.text', message);
  categoryFormPage.form().should('not.be.visible');
});
