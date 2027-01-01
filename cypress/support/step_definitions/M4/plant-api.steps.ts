import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { Page, Plant, PlantApi, PlantRequest } from '../../api';
import { uniquePlantName } from '../../data/unique';
import { M4World } from './context';

function sendNewPlant(world: M4World, token: string, request: Partial<PlantRequest>): void {
  PlantApi.create(token, request).then((response) => {
    world.response = response;
  });
}

function randomEmoji(): string {
  return String.fromCodePoint(0x1f300 + Math.floor(Math.random() * 0x200));
}

function expectPlant(plant: Plant, expected: Partial<Plant>): void {
  expect(plant.name, 'name').to.eq(expected.name);
  expect(plant.categoryName, 'categoryName').to.eq(expected.categoryName);
  expect(plant.price, 'price').to.eq(expected.price);
  expect(plant.quantity, 'quantity').to.eq(expected.quantity);
}

// Price and quantity are JSON values, so a row can send a number (12.5) or a text ("abc").
When(
  'the admin sends a new plant {string} in {string} with price {word} and quantity {word}',
  function (this: M4World, base: string, categoryAlias: string, price: string, quantity: string) {
    this.newPlantName = uniquePlantName(base);
    sendNewPlant(this, this.adminToken, {
      name: this.newPlantName,
      categoryId: this.categories[categoryAlias].id,
      price: JSON.parse(price),
      quantity: JSON.parse(quantity),
    });
  },
);

When('the admin sends a new plant without a name in {string}', function (this: M4World, categoryAlias: string) {
  sendNewPlant(this, this.adminToken, { categoryId: this.categories[categoryAlias].id, price: 10, quantity: 5 });
});

// Random emoji, because the app saves this name: a fixed one would be refused as a duplicate from the second run on.
When('the admin sends a new plant with a name of 2 emoji in {string}', function (this: M4World, categoryAlias: string) {
  const name = randomEmoji() + randomEmoji();
  sendNewPlant(this, this.adminToken, { name, categoryId: this.categories[categoryAlias].id, price: 5, quantity: 5 });
});

When('a new plant is sent to {string} without a token', function (this: M4World, categoryAlias: string) {
  const categoryId = this.categories[categoryAlias].id;
  sendNewPlant(this, '', { name: uniquePlantName('Peace Lily'), categoryId, price: 9, quantity: 5 });
});

When('a new plant is sent to {string} with the client token', function (this: M4World, categoryAlias: string) {
  const categoryId = this.categories[categoryAlias].id;
  sendNewPlant(this, this.clientToken, { name: uniquePlantName('Peace Lily'), categoryId, price: 9, quantity: 5 });
});

When('the admin requests the plants of the category {string}', function (this: M4World, categoryAlias: string) {
  PlantApi.list(this.adminToken, { categoryId: this.categories[categoryAlias].id }).then((response) => {
    this.response = response;
  });
});

When('the admin requests page {int} of the plants with {int} plants per page', function (this: M4World, page: number, size: number) {
  PlantApi.list(this.adminToken, { page, size }).then((response) => {
    this.response = response;
  });
});

When('the admin requests the plant record of {string}', function (this: M4World, alias: string) {
  PlantApi.get(this.adminToken, this.plants[alias].id).then((response) => {
    this.response = response;
  });
});

When('the admin updates the price of {string} to {float}', function (this: M4World, alias: string, price: number) {
  const { id, name, categoryId, quantity } = this.plants[alias];
  PlantApi.update(this.adminToken, id, { name, categoryId, price, quantity }).then((response) => {
    this.response = response;
  });
});

When('the admin sends a delete request for the plant {string}', function (this: M4World, alias: string) {
  PlantApi.remove(this.adminToken, this.plants[alias].id).then((response) => {
    this.response = response;
  });
});

Then(
  'the response holds the new plant in {string} with price {float} and quantity {int}',
  function (this: M4World, categoryAlias: string, price: number, quantity: number) {
    const categoryName = this.categories[categoryAlias].name;
    expectPlant(this.response.body.data, { name: this.newPlantName, categoryName, price, quantity });
  },
);

Then(
  'the response holds the plant {string} with price {float} and quantity {int}',
  function (this: M4World, alias: string, price: number, quantity: number) {
    const { name, categoryName } = this.plants[alias];
    expectPlant(this.response.body.data, { name, categoryName, price, quantity });
  },
);

Then('the plant is saved with the values in the response', function (this: M4World) {
  const plant = this.response.body.data as Plant;
  PlantApi.get(this.adminToken, plant.id).then((response) => {
    expect(response.status, 'status of the saved plant').to.eq(200);
    expect(response.body.data, 'saved plant').to.deep.eq(plant);
  });
});

Then('the response lists only these plants:', function (this: M4World, table: DataTable) {
  const page = this.response.body.data as Page<Plant>;
  const expected = table.raw().map(([alias]) => this.plants[alias].name);
  expect(page.content.map((plant) => plant.name), 'plant names').to.have.members(expected);
  expect(page.totalElements, 'totalElements').to.eq(expected.length);
});

Then('the response lists no plants', function (this: M4World) {
  expect((this.response.body.data as Page<Plant>).content, 'plants').to.deep.eq([]);
});

Then('the plant {string} still exists', function (this: M4World, alias: string) {
  PlantApi.get(this.adminToken, this.plants[alias].id).then((response) => {
    expect(response.status, 'status').to.eq(200);
    expect(response.body.data!.name, 'name').to.eq(this.plants[alias].name);
  });
});

Then('the plant {string} no longer exists', function (this: M4World, alias: string) {
  PlantApi.get(this.adminToken, this.plants[alias].id).then((response) => {
    expect(response.status, 'status').to.eq(404);
    expect(response.body.message, 'message').to.eq('Plant not found');
  });
});
