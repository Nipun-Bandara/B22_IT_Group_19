import { Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { AuthApi, Page, User, UserApi } from '../../api';
import { M2World } from './context';

function listedUsers(world: M2World): User[] {
  return (world.response.body.data as Page<User>).content;
}

When('the admin requests the user list', function (this: M2World) {
  UserApi.list(this.adminToken).then((response) => {
    this.response = response;
  });
});

When('the admin sends a deactivate request for {string}', function (this: M2World, alias: string) {
  UserApi.deactivate(this.adminToken, this.clients[alias].user.id).then((response) => {
    this.response = response;
  });
});

When('the admin sends an activate request for {string}', function (this: M2World, alias: string) {
  UserApi.activate(this.adminToken, this.clients[alias].user.id).then((response) => {
    this.response = response;
  });
});

When('the admin sends a deactivate request for the Admin account', function (this: M2World) {
  AuthApi.adminLogin(Cypress.expose('adminUsername'), Cypress.expose('adminPassword'))
    .then((login) => UserApi.deactivate(this.adminToken, login.body.data!.user.id))
    .then((response) => {
      this.response = response;
    });
});

Then('the response is page {int} with page size {int}', function (this: M2World, page: number, size: number) {
  expect(this.response.body.data, 'paging').to.include({ page, size });
});

Then('every listed user is a client, newest first', function (this: M2World) {
  const users = listedUsers(this);
  const registered = users.map((user) => Date.parse(user.registeredAt));
  expect([...new Set(users.map((user) => user.role))], 'roles').to.deep.eq(['CLIENT']);
  expect(users.map((user) => user.username), 'usernames').not.to.include(Cypress.expose('adminUsername'));
  expect(registered, 'registration times').to.deep.eq([...registered].sort((a, b) => b - a));
});

Then('{string} is listed before {string}', function (this: M2World, newer: string, older: string) {
  const expected = [newer, older].map((alias) => this.clients[alias].username);
  const listed = listedUsers(this).map((user) => user.username).filter((username) => expected.includes(username));
  expect(listed, 'order of the two clients').to.deep.eq(expected);
});

Then('the response shows {string} as {string}', function (this: M2World, alias: string, status: string) {
  const { id, username } = this.clients[alias].user;
  expect(this.response.body.data, 'user').to.include({ id, username, status });
});

Then('{string} is the only user found by username with the status filter {string}', function (this: M2World, alias: string, status: string) {
  const { id, username } = this.clients[alias].user;
  UserApi.list(this.adminToken, { status, search: username }).then((response) => {
    expect(response.status, 'user list status code').to.eq(200);
    const found = response.body.data!.content.map((user) => ({ id: user.id, status: user.status }));
    expect(found, 'users found').to.deep.eq([{ id, status }]);
  });
});
