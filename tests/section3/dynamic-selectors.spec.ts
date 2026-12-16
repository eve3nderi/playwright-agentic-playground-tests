import { test } from '../../playwright-utils/fixtures';

test.describe('Dynamic Selectors', () => {
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
  });

  test('User can log in with a username and password', async ({ pom }) => {
    await pom.dynamicLoginComponent.loginWithCredentials('testuser', 'Password123');
    await pom.dynamicLoginComponent.expectLoginMessage('Login successful');
  });

  test('User sees an error when logging in with empty fields', async ({ pom }) => {
    await pom.dynamicLoginComponent.loginWithCredentials('', '');
    await pom.dynamicLoginComponent.expectLoginMessage('Invalid credentials');
  });

  test('User can log in after first seeing an error', async ({ pom }) => {
    await pom.dynamicLoginComponent.loginWithCredentials('', '');
    await pom.dynamicLoginComponent.expectLoginMessage('Invalid credentials');
    await pom.dynamicLoginComponent.loginWithCredentials('testuser', 'Password123');
    await pom.dynamicLoginComponent.expectLoginMessage('Login successful');
    await pom.dynamicLoginComponent.expectLoginMessageHidden('Invalid credentials');
  });
});
