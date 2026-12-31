import { BasePage } from './BasePage';

export class CatalogPage extends BasePage {
  protected readonly path = '/client/plants';

  searchFor(text: string): this {
    this.byTestId('catalog-search').clear().type(text);
    this.byTestId('catalog-search-button').click();
    return this;
  }

  filterByCategory(label: string): this {
    this.byTestId('catalog-category-filter').select(label);
    return this;
  }

  goToPage(page: number): this {
    this.byTestId('pagination').find(`button[aria-label="Page ${page}"]`).click();
    return this;
  }

  openPlant(name: string): void {
    this.card(name).find('.plant-name').click();
  }

  plantCards() {
    return this.byTestId('plant-grid').find('.plant-card');
  }

  plantNames() {
    return this.byTestId('plant-grid').find('.plant-name');
  }

  summary() {
    return this.byTestId('list-summary');
  }

  card(name: string) {
    return this.byTestId('plant-grid').contains('.plant-card', name);
  }

  stockBadge(name: string) {
    return this.card(name).find('.stock-badge');
  }

  buyButton(name: string) {
    return this.card(name).find('.btn-buy');
  }
}
