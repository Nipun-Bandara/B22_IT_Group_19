import { DataTable, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { CatalogPage } from '../../pages';
import { BADGE_COLOURS, M6World, nameTag, plantName } from './context';

const catalog = new CatalogPage();

When('a guest searches the Plant Catalog page for the scenario tag', function (this: M6World) {
  catalog.open().searchFor(nameTag(this));
});

When("a guest searches the Plant Catalog page for {string} among this scenario's plants", function (this: M6World, text: string) {
  catalog.open().searchFor(`${text} ${nameTag(this)}`);
});

When('a guest selects {string} in the catalog category filter', function (this: M6World, label: string) {
  const main = /^All (.+)$/.exec(label);
  const option = main ? `All ${this.categories[main[1]].name}` : this.categories[label].name;
  catalog.open().filterByCategory(option);
});

When('the guest goes to catalog page {int}', function (this: M6World, page: number) {
  catalog.goToPage(page);
});

Then('the catalog page shows {int} plants', function (this: M6World, count: number) {
  catalog.plantCards().should('have.length', count);
});

Then('the catalog summary reads {string}', function (this: M6World, text: string) {
  catalog.summary().should('have.text', text);
});

Then('the catalog page shows exactly these plants, in order:', function (this: M6World, table: DataTable) {
  const expected = table.raw().flat().map((alias) => plantName(this, alias));
  catalog.plantNames().should(($names) => {
    expect([...$names].map((name) => name.textContent), 'plants on the page').to.deep.equal(expected);
  });
});

When('a guest finds the card for {string} in the Plant Catalog', function (this: M6World, alias: string) {
  catalog.open().searchFor(plantName(this, alias));
});

Then('the card for {string} shows the {string} badge in {word}', function (this: M6World, alias: string, label: string, colour: string) {
  catalog
    .stockBadge(plantName(this, alias))
    .should('have.text', label)
    .and('have.css', 'background-color', BADGE_COLOURS[colour]);
});

Then('the card for {string} does not show the number {int}', function (this: M6World, alias: string, number: number) {
  catalog.card(plantName(this, alias)).invoke('text').should('not.match', new RegExp(`\\b${number}\\b`));
});

Then('the Buy button on the card for {string} is {word}', function (this: M6World, alias: string, state: string) {
  catalog.buyButton(plantName(this, alias)).should(state === 'enabled' ? 'be.enabled' : 'be.disabled');
});
