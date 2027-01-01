import { DataTable, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { AuthApi, CatalogApi, CatalogPlant, Page } from '../../api';
import { createPlant } from '../../data/factories';
import { M6World, nameTag } from './context';

Given('these plants in {string}, named with a tag unique to this scenario:', function (this: M6World, categoryAlias: string, table: DataTable) {
  const category = this.categories[categoryAlias];
  const tag = nameTag(this);
  AuthApi.adminToken().then((token) => {
    table.hashes().forEach((row) => {
      createPlant(token, {
        name: `${row.name} ${tag}`,
        categoryId: category.id,
        price: Number(row.price),
        quantity: Number(row.quantity),
      }).then((plant) => {
        this.plants[row.name] = plant;
      });
    });
  });
});

When('a guest searches the catalog for the scenario tag', function (this: M6World) {
  CatalogApi.list({ search: nameTag(this) }).then((response) => {
    this.response = response;
  });
});

When('a guest requests catalog page {int}', function (this: M6World, page: number) {
  CatalogApi.list({ page }).then((response) => {
    this.response = response;
  });
});

When('a guest requests the catalog with sort direction {string}', function (this: M6World, sortDir: string) {
  CatalogApi.list({ sortDir }).then((response) => {
    this.response = response;
  });
});

When('a guest filters the catalog by {string} with page size {int}', function (this: M6World, categoryAlias: string, size: number) {
  CatalogApi.list({ categoryId: this.categories[categoryAlias].id, size }).then((response) => {
    this.response = response;
  });
});

Then(
  'the catalog is on page {int} of {int} with page size {int} and {int} plants in total',
  function (this: M6World, page: number, totalPages: number, size: number, totalElements: number) {
    const data = this.response.body.data as Page<CatalogPlant>;
    expect(data.page, 'page').to.eq(page);
    expect(data.totalPages, 'totalPages').to.eq(totalPages);
    expect(data.size, 'size').to.eq(size);
    expect(data.totalElements, 'totalElements').to.eq(totalElements);
  },
);

Then('the page lists {int} plants', function (this: M6World, count: number) {
  expect((this.response.body.data as Page<CatalogPlant>).content, 'plants on the page').to.have.length(count);
});

Then('every listed plant belongs to {string} or {string}', function (this: M6World, first: string, second: string) {
  const allowed = [this.categories[first].name, this.categories[second].name];
  const names = (this.response.body.data as Page<CatalogPlant>).content.map((plant) => plant.categoryName);
  names.forEach((name) => expect(allowed, 'category of listed plant').to.include(name));
});
