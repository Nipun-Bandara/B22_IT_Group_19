import { Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { HealthApi } from '../../api';
import { AdminLoginPage } from '../../pages';
import { World } from '../../world';

const adminLoginPage = new AdminLoginPage();

When('the health check is requested', function (this: World) {
  HealthApi.check().then((response) => {
    this.response = response;
  });
});

Then('the application and the database are reported as {string}', function (this: World, status: string) {
  expect(this.response.body.data, 'health data').to.deep.eq({ status, database: status });
});

When('a visitor opens the Admin login page', function () {
  adminLoginPage.open();
});

Then('the page shows the application name {string} and the title {string}', function (name: string, title: string) {
  adminLoginPage.brandName().should('have.text', name);
  adminLoginPage.title().should('have.text', title);
});
