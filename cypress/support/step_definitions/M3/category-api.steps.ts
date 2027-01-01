import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { Category, CategoryApi, CategoryRequest, Page, Query } from '../../api';
import { uniqueCategoryName } from '../../data/unique';
import { M3World } from './context';

function requestList(world: M3World, qs: Query): void {
  CategoryApi.list(world.adminToken, qs).then((response) => {
    world.response = response;
  });
}

function sendNewCategory(world: M3World, request: CategoryRequest): void {
  CategoryApi.create(world.adminToken, request).then((response) => {
    world.response = response;
  });
}

function changeParent(world: M3World, alias: string, parentId: number | null): void {
  const { id, name } = world.categories[alias];
  CategoryApi.update(world.adminToken, id, { name, parentId }).then((response) => {
    world.response = response;
  });
}

When('the admin requests the categories with the scenario tag', function (this: M3World) {
  requestList(this, { search: this.categoryTag });
});

When('the admin requests the categories that have {string} before the scenario tag, in upper case', function (this: M3World, text: string) {
  requestList(this, { search: (text + this.categoryTag).toUpperCase() });
});

When('the admin requests the categories with the scenario tag sorted by parent in descending order', function (this: M3World) {
  requestList(this, { search: this.categoryTag, sortBy: 'parent', sortDir: 'desc', size: 20 });
});

When('the admin requests the main categories without {string}', function (this: M3World, alias: string) {
  CategoryApi.mainCategories(this.adminToken, this.categories[alias].id).then((response) => {
    this.response = response;
  });
});

When('the admin creates a main category with a 10-character name that has spaces around it', function (this: M3World) {
  this.newCategoryName = uniqueCategoryName('Evergreens');
  sendNewCategory(this, { name: `  ${this.newCategoryName}  `, parentId: null });
});

When('the admin sends a new category named {string} under {string}', function (this: M3World, name: string, parentAlias: string) {
  sendNewCategory(this, { name, parentId: this.categories[parentAlias].id });
});

When(
  'the admin sends a new category under {string} with the name of {string} in lower case with spaces around it',
  function (this: M3World, parentAlias: string, alias: string) {
    const name = ` ${this.categories[alias].name.toLowerCase()} `;
    sendNewCategory(this, { name, parentId: this.categories[parentAlias].id });
  },
);

When('the admin moves {string} under {string}', function (this: M3World, alias: string, parentAlias: string) {
  changeParent(this, alias, this.categories[parentAlias].id);
});

When('the admin changes {string} into a main category', function (this: M3World, alias: string) {
  changeParent(this, alias, null);
});

When('the admin sends a delete request for the category {string}', function (this: M3World, alias: string) {
  CategoryApi.remove(this.adminToken, this.categories[alias].id).then((response) => {
    this.response = response;
  });
});

Then(
  'the response is page {int} of {int} with page size {int} and {int} categories in total',
  function (this: M3World, page: number, totalPages: number, size: number, totalElements: number) {
    const data = this.response.body.data as Page<Category>;
    expect(data.page, 'page').to.eq(page);
    expect(data.totalPages, 'totalPages').to.eq(totalPages);
    expect(data.size, 'size').to.eq(size);
    expect(data.totalElements, 'totalElements').to.eq(totalElements);
  },
);

Then('the response lists exactly these categories, in order:', function (this: M3World, table: DataTable) {
  const expected = table.raw().map(([alias]) => this.categories[alias]);
  expect((this.response.body.data as Page<Category>).content, 'listed categories').to.deep.eq(expected);
});

// Other scenarios also create main categories, so only this scenario's categories are compared.
Then('the only categories of this scenario in the response are, in order:', function (this: M3World, table: DataTable) {
  const ownIds = Object.values(this.categories).map((category) => category.id);
  const listed = (this.response.body.data as Category[]).filter((category) => ownIds.includes(category.id));
  expect(listed.map((category) => category.name), "this scenario's categories").to.deep.eq(
    table.raw().map(([alias]) => this.categories[alias].name),
  );
});

Then('every category in the response is a main category', function (this: M3World) {
  const subCategories = (this.response.body.data as Category[]).filter((category) => category.parentId !== null);
  expect(subCategories, 'sub-categories in the response').to.deep.eq([]);
});

Then('the new main category is saved without the spaces', function (this: M3World) {
  const created = this.response.body.data as Category;
  expect(created.name, 'name in the response').to.eq(this.newCategoryName);
  expect(created.parentId, 'parentId in the response').to.eq(null);
  CategoryApi.get(this.adminToken, created.id).then((response) => {
    expect(response.status, 'get the new category').to.eq(200);
    expect(response.body.data, 'saved category').to.deep.eq(created);
  });
});
