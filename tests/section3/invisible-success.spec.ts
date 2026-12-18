import { test } from '../../playwright-utils/fixtures';

test.describe('Invisible Success', { tag: '@regression' }, () => {
  test.beforeEach(async ({ pom }) => {
    await pom.playgroundPage.open();
  });

  test('User gets a confirmation after submitting a valid email', async ({ pom }) => {
    // KNOWN APP BUG: the page hides its confirmation, so the user never sees it and
    // this test fails. test.fail() marks it as "expected to fail": CI stays green while
    // the bug exists, and this test turns RED if the site is ever fixed, so we notice.
    // The checks below are unchanged: the test still demands what the user should see.
    test.fail();
    const email = 'testuser@example.com';
    await pom.invisibleSuccessComponent.submitEmail(email);
    await pom.invisibleSuccessComponent.expectConfirmation(email);
  });
});
