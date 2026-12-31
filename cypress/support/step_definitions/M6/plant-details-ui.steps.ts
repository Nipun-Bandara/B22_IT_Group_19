import { Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { CatalogPage, PlantDetailsPage } from '../../pages';
import { BADGE_COLOURS, M6World, plantName } from './context';

const catalog = new CatalogPage();
const details = new PlantDetailsPage();

When('a guest opens {string} from the Plant Catalog', function (this: M6World, alias: string) {
  const name = plantName(this, alias);
  catalog.open().searchFor(name);
  catalog.openPlant(name);
});

When('a guest opens the Plant Details page of the plant that no longer exists', function (this: M6World) {
  details.openFor(this.missingPlantId);
});

Then('the Plant Details page of {string} is shown', function (this: M6World, alias: string) {
  cy.location('pathname').should('eq', `/client/plants/${this.plants[alias].id}`);
  details.plantName().should('have.text', plantName(this, alias));
});

Then('the category shown is {string}', function (this: M6World, path: string) {
  const expected = path
    .split(' > ')
    .map((alias) => this.categories[alias].name)
    .join(' > ');
  details.category().should('have.text', expected);
});

Then('the price shown is {string}', function (this: M6World, price: string) {
  details.price().should('have.text', price);
});

Then('the details show the {string} badge in {word}', function (this: M6World, label: string, colour: string) {
  details.stockBadge().should('have.text', label).and('have.css', 'background-color', BADGE_COLOURS[colour]);
});

Then('the Buy button on the details is {word}', function (this: M6World, state: string) {
  details.buyButton().should('be.visible').and(state === 'enabled' ? 'be.enabled' : 'be.disabled');
});

Then('the page shows {string} with the text {string}', function (this: M6World, title: string, text: string) {
  details.notFoundTitle().should('be.visible').and('have.text', title);
  details.notFoundText().should('have.text', text);
  details.details().should('not.be.visible');
});
