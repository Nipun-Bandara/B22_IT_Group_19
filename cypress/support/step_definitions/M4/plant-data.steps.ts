import { Given, Then } from '@badeball/cypress-cucumber-preprocessor';
import { PlantApi } from '../../api';
import { createSale } from '../../data/factories';
import { M4World } from './context';

Given('the admin has already sold {int} of {string}', function (this: M4World, quantity: number, alias: string) {
  createSale(this.adminToken, this.plants[alias].id, quantity);
});

Given('the plant {string} has been deleted', function (this: M4World, alias: string) {
  PlantApi.remove(this.adminToken, this.plants[alias].id).its('status').should('eq', 200);
});

Then('no plant is saved in {string}', function (this: M4World, categoryAlias: string) {
  PlantApi.list(this.adminToken, { categoryId: this.categories[categoryAlias].id }).then((response) => {
    expect(response.status, 'list plants').to.eq(200);
    expect(response.body.data!.content, 'plants in the category').to.deep.eq([]);
  });
});
