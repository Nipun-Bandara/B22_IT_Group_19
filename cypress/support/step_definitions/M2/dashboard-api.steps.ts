import { DataTable, Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { CategoryApi, DashboardApi, DashboardSummary, PlantApi, SaleApi, UserApi } from '../../api';
import { M2World } from './context';

// "sales.total" reads summary.sales.total.
function countIn(summary: DashboardSummary, path: string): number {
  const [group, field] = path.split('.');
  return (summary as unknown as Record<string, Record<string, number>>)[group][field];
}

Given('the admin has noted the dashboard summary', function (this: M2World) {
  DashboardApi.summary(this.adminToken).then((response) => {
    expect(response.status, 'dashboard summary').to.eq(200);
    this.summary = response.body.data!;
  });
});

When('the admin requests the dashboard summary', function (this: M2World) {
  DashboardApi.summary(this.adminToken).then((response) => {
    this.response = response;
  });
});

When('the dashboard summary is requested with the client token', function (this: M2World) {
  DashboardApi.summary(this.clientToken).then((response) => {
    this.response = response;
  });
});

Then('every count in the summary equals the number of records in its list', function (this: M2World) {
  const { categories, plants, sales, users } = this.response.body.data as DashboardSummary;
  const token = this.adminToken;
  CategoryApi.mainCategories(token).then(({ body }) => {
    expect(categories.mainCategories, 'main categories').to.eq(body.data!.length);
  });
  CategoryApi.subCategories(token).then(({ body }) => {
    expect(categories.subCategories, 'sub-categories').to.eq(body.data!.length);
  });
  PlantApi.list(token).then(({ body }) => {
    expect(plants.total, 'plants').to.eq(body.data!.totalElements);
  });
  SaleApi.list(token).then(({ body }) => {
    expect(sales.total, 'sales').to.eq(body.data!.totalElements);
  });
  UserApi.list(token, { status: 'ALL' }).then(({ body }) => {
    expect(users.total, 'all users').to.eq(body.data!.totalElements);
  });
  UserApi.list(token, { status: 'ACTIVE' }).then(({ body }) => {
    expect(users.active, 'active users').to.eq(body.data!.totalElements);
  });
  UserApi.list(token, { status: 'INACTIVE' }).then(({ body }) => {
    expect(users.inactive, 'inactive users').to.eq(body.data!.totalElements);
  });
});

Then('the total client users are the active and inactive ones together', function (this: M2World) {
  const { users } = this.response.body.data as DashboardSummary;
  expect(users.total, 'total client users').to.eq(users.active + users.inactive);
});

Then('the dashboard summary has changed by:', function (this: M2World, table: DataTable) {
  DashboardApi.summary(this.adminToken).then((response) => {
    table.hashes().forEach(({ count, change }) => {
      const difference = countIn(response.body.data!, count) - countIn(this.summary, count);
      expect(difference, `change of ${count}`).to.be.closeTo(Number(change), 0.001);
    });
  });
});
