import { DataTable, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { CategoryApi } from '../../api';
import { createMainCategory } from '../../data/factories';
import { uniqueCategoryName } from '../../data/unique';
import { ParallelRequest, ParallelResponse, sendTogether } from '../../utils/parallel';
import { M3World } from './context';

const CATEGORIES_PATH = '/api/admin/categories';

function addSubCategory(token: string, parentId: number): ParallelRequest {
  return { method: 'POST', path: CATEGORIES_PATH, token, body: { name: uniqueCategoryName('Sub'), parentId } };
}

function sendPair(world: M3World, first: ParallelRequest, second: ParallelRequest): void {
  sendTogether([first, second]).then((pair) => {
    world.parallelPairs.push(pair);
  });
}

// For example "201 Category created successfully" or "400 parentId: Parent category not found".
function describeResult({ status, body }: ParallelResponse): string {
  const errors = Object.entries(body.errors ?? {}).map(([field, message]) => `${field}: ${message}`);
  return `${status} ${errors.length > 0 ? errors.join(', ') : body.message}`;
}

Given('{int} main categories without sub-categories', function (this: M3World, count: number) {
  this.mainCategories = [];
  Cypress._.times(count, () => {
    createMainCategory(this.adminToken, 'Host').then((category) => {
      this.mainCategories.push(category);
    });
  });
});

When('the admin sends the same new main category {int} times at the same moment', function (this: M3World, count: number) {
  this.newCategoryName = uniqueCategoryName('Cedar');
  const request = {
    method: 'POST',
    path: CATEGORIES_PATH,
    token: this.adminToken,
    body: { name: this.newCategoryName, parentId: null },
  };
  sendTogether(Array(count).fill(request)).then((responses) => {
    this.parallelResponses = responses;
  });
});

When('each of them is moved under {string} and given a sub-category at the same moment', function (this: M3World, parentAlias: string) {
  this.parallelPairs = [];
  this.mainCategories.forEach(({ id, name }) => {
    const move = {
      method: 'PUT',
      path: `${CATEGORIES_PATH}/${id}`,
      token: this.adminToken,
      body: { name, parentId: this.categories[parentAlias].id },
    };
    sendPair(this, move, addSubCategory(this.adminToken, id));
  });
});

When('each of them is deleted and given a sub-category at the same moment', function (this: M3World) {
  this.parallelPairs = [];
  this.mainCategories.forEach(({ id }) => {
    const remove = { method: 'DELETE', path: `${CATEGORIES_PATH}/${id}`, token: this.adminToken };
    sendPair(this, remove, addSubCategory(this.adminToken, id));
  });
});

Then('the results of the requests are:', function (this: M3World, table: DataTable) {
  const expected = Object.fromEntries(table.hashes().map((row) => [row.result, Number(row.count)]));
  expect(Cypress._.countBy(this.parallelResponses, describeResult), 'number of each result').to.deep.eq(expected);
});

Then('only {int} category with that name is saved', function (this: M3World, count: number) {
  CategoryApi.list(this.adminToken, { search: this.newCategoryName }).then((response) => {
    expect(response.status, 'search categories').to.eq(200);
    expect(response.body.data!.totalElements, `categories named ${this.newCategoryName}`).to.eq(count);
  });
});

Then('every pair of requests ends in one of these ways:', function (this: M3World, table: DataTable) {
  const allowed = table.rows().map((row) => row.join(' | '));
  const actual = this.parallelPairs.map((pair) => pair.map(describeResult).join(' | '));
  expect(actual, 'pairs sent').to.have.length(this.mainCategories.length);
  expect(actual.filter((pair) => !allowed.includes(pair)), 'pairs with another result').to.deep.eq([]);
});

Then('none of them is a sub-category that has its own sub-category', function (this: M3World) {
  CategoryApi.subCategories(this.adminToken).then((response) => {
    expect(response.status, 'list sub-categories').to.eq(200);
    const subCategories = response.body.data!;
    const threeLevels = this.mainCategories.filter(
      ({ id }) => subCategories.some((sub) => sub.id === id) && subCategories.some((sub) => sub.parentId === id),
    );
    expect(threeLevels, 'categories in the middle of three levels').to.deep.eq([]);
  });
});
