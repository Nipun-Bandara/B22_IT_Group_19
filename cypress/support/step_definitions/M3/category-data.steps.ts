import { DataTable, Given, Then } from '@badeball/cypress-cucumber-preprocessor';
import { CategoryApi } from '../../api';
import { uniqueSuffix } from '../../data/unique';
import { M3World } from './context';

// 4 characters can also appear by chance inside another name ("orzr" is in "Indoorzrto"), so check that the tag is free first.
function findFreeTag(token: string): Cypress.Chainable<string> {
  const tag = uniqueSuffix(4);
  return CategoryApi.list(token, { search: tag }).then((response) => {
    expect(response.status, 'search categories').to.eq(200);
    return response.body.data!.totalElements === 0 ? cy.wrap(tag) : findFreeTag(token);
  });
}

// Each row waits for the one before it, so a parent already has its ID when its sub-categories are created.
Given('these categories, named with a tag unique to this scenario:', function (this: M3World, table: DataTable) {
  findFreeTag(this.adminToken).then((tag) => {
    this.categoryTag = tag;
  });
  table.hashes().forEach((row) => {
    cy.wrap(row, { log: false })
      .then(({ name, parent }) =>
        CategoryApi.create(this.adminToken, {
          name: name.slice(0, 6) + this.categoryTag,
          parentId: parent ? this.categories[parent].id : null,
        }),
      )
      .then((response) => {
        expect(response.status, `create category ${row.name}`).to.eq(201);
        this.categories[row.name] = response.body.data!;
      });
  });
});

Given('the category {string} has been deleted', function (this: M3World, alias: string) {
  CategoryApi.remove(this.adminToken, this.categories[alias].id).its('status').should('eq', 200);
});

function expectUnchanged(world: M3World, alias: string): void {
  CategoryApi.get(world.adminToken, world.categories[alias].id).then((response) => {
    expect(response.status, `get category ${alias}`).to.eq(200);
    expect(response.body.data, `category ${alias}`).to.deep.eq(world.categories[alias]);
  });
}

Then('the category {string} still exists', function (this: M3World, alias: string) {
  expectUnchanged(this, alias);
});

Then('the category {string} still has its name and parent', function (this: M3World, alias: string) {
  expectUnchanged(this, alias);
});

Then('the category {string} no longer exists', function (this: M3World, alias: string) {
  CategoryApi.get(this.adminToken, this.categories[alias].id).its('status').should('eq', 404);
});

Then('{string} is still the only sub-category of {string}', function (this: M3World, alias: string, parentAlias: string) {
  CategoryApi.list(this.adminToken, { parentId: this.categories[parentAlias].id }).then((response) => {
    expect(response.status, 'list sub-categories').to.eq(200);
    expect(response.body.data!.content, `sub-categories of ${parentAlias}`).to.deep.eq([this.categories[alias]]);
  });
});

// A category that was saved by mistake would be one of the newest.
Then('no category named {string} is saved', function (this: M3World, name: string) {
  CategoryApi.list(this.adminToken, { sortBy: 'id', sortDir: 'desc', size: 100 }).then((response) => {
    expect(response.status, 'list categories').to.eq(200);
    const names = response.body.data!.content.map((category) => category.name.trim());
    expect(names, 'newest category names').not.to.include(name.trim());
  });
});
