import { test } from '../../playwright-utils/fixtures';

test.describe('Invisible Success', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
  });

  test('User gets a confirmation after submitting a valid email', async ({ pom }) => {
    const email = 'testuser@example.com';
    await pom.invisibleSuccessComponent.submitEmail(email);
    await pom.invisibleSuccessComponent.expectConfirmation(email);
  });
});
