import { test } from '../../playwright-utils/fixtures';

test.describe('Flaky Loader', { tag: '@regression' }, () => {
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
  });

  test('User sees a confirmation after clicking the loaded button', async ({ pom }) => {
    await pom.flakyLoaderComponent.loadContentAndClickLoadedButton();
    await pom.toastComponent.expectMessage('Flaky button clicked!');
  });
});
