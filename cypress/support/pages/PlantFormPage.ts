import { BasePage } from './BasePage';

export interface PlantFormValues {
  name: string;
  category: string;
  price: string;
  quantity: string;
}

export type PlantFormField = 'Plant Name' | 'Category' | 'Price' | 'Quantity';

const FIELD_TEST_IDS: Record<PlantFormField, string> = {
  'Plant Name': 'plant-name',
  Category: 'plant-category',
  Price: 'plant-price',
  Quantity: 'plant-quantity',
};

export class PlantFormPage extends BasePage {
  protected readonly path = '/admin/plants/add';

  openForEdit(plantId: number): this {
    cy.visit(`/admin/plants/edit/${plantId}`);
    return this;
  }

  fill(values: PlantFormValues): this {
    this.enter('Plant Name', values.name);
    this.field('Category').select(values.category);
    this.enter('Price', values.price);
    this.enter('Quantity', values.quantity);
    return this;
  }

  changeQuantity(quantity: string): this {
    this.enter('Quantity', quantity);
    return this;
  }

  save(): void {
    this.byTestId('plant-save').click();
  }

  fieldError(field: PlantFormField) {
    return this.byTestId(`${FIELD_TEST_IDS[field]}-error`);
  }

  categoryGroup(mainCategory: string) {
    return this.field('Category').find(`optgroup[label="${mainCategory}"]`);
  }

  categoryOptions() {
    return this.field('Category').find('option');
  }

  form() {
    return this.byTestId('plant-form');
  }

  notFoundMessage() {
    return this.byTestId('plant-not-found');
  }

  private field(field: PlantFormField) {
    return this.byTestId(FIELD_TEST_IDS[field]);
  }

  // cy.type() does not accept an empty string.
  private enter(field: PlantFormField, text: string): void {
    this.field(field).clear();
    if (text) this.field(field).type(text);
  }
}
