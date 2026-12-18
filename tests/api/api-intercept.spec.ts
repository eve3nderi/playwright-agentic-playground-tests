import { test } from '../../playwright-utils/fixtures';
// Shared data file:
//  - users: a made-up user list for the fake server
//  - userListRecording: a saved recording (HAR file) of the REAL server's answer
//  - readRecordedUsers: reads the users inside that recording
import { users, userListRecording, readRecordedUsers } from '../../playwright-utils/data/users';

test.describe('API Intercept', { tag: '@regression' }, () => {
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
  });

  // @smoke: critical check that data from the server reaches the user.
  test('User sees the user list returned by the server', { tag: '@smoke' }, async ({ pom }) => {
    await pom.apiInterceptComponent.fetchUserDataWithServerResponse(200, users);
    await pom.apiInterceptComponent.expectStatusMessage('✓ 2 users loaded');
    await pom.apiInterceptComponent.expectUsersShown(users);
  });

  test('User sees an error when the server fails', async ({ pom }) => {
    await pom.apiInterceptComponent.fetchUserDataWithServerResponse(500);
    await pom.apiInterceptComponent.expectStatusMessage("✗ HTTP 500 — intercept this with page.route('**/user.json', ...)");
    await pom.apiInterceptComponent.expectNoUsersShown();
  });

  // RECORD AND REPLAY: real data from the real server, without calling it every run.
  // The answer comes from a recording made once against the real server, so this test
  // checks the page with realistic data without calling the user-list server each run.
  // (The Playground page itself still loads from the site; only this request is replayed.)
  // To re-record after the real data changes: UPDATE_HAR=1 npx playwright test -g "recorded"
  test('User sees the user list recorded from the real server', async ({ pom }) => {
    // The users the real server answered with when the recording was made.
    const recordedUsers = readRecordedUsers();
    await pom.apiInterceptComponent.fetchUserDataFromRecording(userListRecording);
    // The status line counts the users, e.g. "✓ 3 users loaded" for 3 recorded users.
    await pom.apiInterceptComponent.expectStatusMessage(`✓ ${recordedUsers.length} users loaded`);
    await pom.apiInterceptComponent.expectUsersShown(recordedUsers);
  });
});
