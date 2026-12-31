import { DataTable, Then } from '@badeball/cypress-cucumber-preprocessor';
import { World } from '../../world';

Then('the response status is {int}', function (this: World, status: number) {
  expect(this.response.status, 'status code').to.eq(status);
});

Then('the response message is {string}', function (this: World, message: string) {
  expect(this.response.body.message, 'message').to.eq(message);
});

Then('the response is successful with message {string}', function (this: World, message: string) {
  expect(this.response.body.success, 'success').to.eq(true);
  expect(this.response.body.message, 'message').to.eq(message);
});

Then('the response is an error with message {string}', function (this: World, message: string) {
  expect(this.response.body.success, 'success').to.eq(false);
  expect(this.response.body.message, 'message').to.eq(message);
});

Then('the field errors are:', function (this: World, table: DataTable) {
  const expected = Object.fromEntries(table.hashes().map((row) => [row.field, row.message]));
  expect(this.response.body.errors, 'field errors').to.deep.eq(expected);
});

Then('the response has no data', function (this: World) {
  expect(this.response.body, 'response body').not.to.have.property('data');
});
