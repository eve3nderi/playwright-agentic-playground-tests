import { test } from '../../playwright-utils/fixtures';

test.describe('Moving Target', { tag: '@regression' }, () => {
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
  });

  test('User can catch the moving button', async ({ pom }) => {
    await pom.movingTargetComponent.catchMovingButton();
    await pom.toastComponent.expectMessage('Got it!');
  });
});
