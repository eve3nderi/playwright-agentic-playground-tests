import { test } from '../../playwright-utils/fixtures';
import type { User } from '../../playwright-utils/pages/api-intercept-component';

const users: User[] = [
  { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', role: 'Admin' },
  { id: 2, name: 'Alan Turing', email: 'alan@example.com', role: 'Tester' },
];

test.describe('API Intercept', { tag: '@regression' }, () => {
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
  });

  test('User sees the user list returned by the server', async ({ pom }) => {
    await pom.apiInterceptComponent.fetchUserDataWithServerResponse(200, users);
    await pom.apiInterceptComponent.expectStatusMessage('✓ 2 users loaded');
    await pom.apiInterceptComponent.expectUsersShown(users);
  });

  test('User sees an error when the server fails', async ({ pom }) => {
    await pom.apiInterceptComponent.fetchUserDataWithServerResponse(500);
    await pom.apiInterceptComponent.expectStatusMessage("✗ HTTP 500 — intercept this with page.route('**/user.json', ...)");
    await pom.apiInterceptComponent.expectNoUsersShown();
  });
});
