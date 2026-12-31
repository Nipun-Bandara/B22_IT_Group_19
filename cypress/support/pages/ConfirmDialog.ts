export class ConfirmDialog {
  private readonly dialog = '[data-testid="confirm-dialog"]';

  title() {
    return cy.get(this.dialog).should('be.visible').find('.modal-title');
  }

  message() {
    return cy.get(this.dialog).should('be.visible').find('[data-testid="confirm-message"]');
  }

  confirmButton() {
    return cy.get(this.dialog).should('be.visible').find('[data-testid="confirm-ok"]');
  }

  confirm(): void {
    this.confirmButton().click();
    cy.get(this.dialog).should('not.be.visible');
  }

  cancel(): void {
    cy.get(this.dialog).should('be.visible').find('[data-testid="confirm-cancel"]').click();
    cy.get(this.dialog).should('not.be.visible');
  }
}
