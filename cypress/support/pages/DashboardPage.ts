import { BasePage } from './BasePage';

export type DashboardCard = 'Categories' | 'Plants' | 'Sales' | 'Client Users';

const CARDS: Record<DashboardCard, string> = {
  Categories: '#card-categories',
  Plants: '#card-plants',
  Sales: '#card-sales',
  'Client Users': '#card-users',
};

export class DashboardPage extends BasePage {
  protected readonly path = '/admin/dashboard';

  openFromMenu(): this {
    cy.get('#admin-menu').contains('a', 'Dashboard').click();
    return this;
  }

  cardTitle(card: DashboardCard) {
    return cy.get(CARDS[card]).find('.card-title');
  }

  // Figures show "…" until the summary has loaded.
  figure(card: DashboardCard, label: string) {
    return cy.get(CARDS[card]).contains('.stat', label).find('dd').should('not.have.text', '…');
  }

  activeMenuItem() {
    return cy.get('#admin-menu [aria-current="page"]');
  }
}
