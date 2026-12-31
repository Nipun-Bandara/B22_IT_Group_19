export abstract class BasePage {
  protected abstract readonly path: string;

  protected byTestId(testId: string) {
    return cy.get(`[data-testid="${testId}"]`);
  }

  open(): this {
    cy.visit(this.path);
    return this;
  }

  heading() {
    return this.byTestId('page-title');
  }

  alertMessage() {
    return this.byTestId('page-alert').find('.alert');
  }

  closeAlert(): this {
    this.byTestId('page-alert').find('.btn-close').click();
    return this;
  }
}
