# Playwright E2E Tests: AI Testing Playground

End-to-end tests written in **Playwright** and **TypeScript** for the [WebdriverUniversity AI Testing Playground](https://webdriveruniversity.com/AI-Playground/index.html), a practice site built around common real-world automation problems: changing selectors, slow loaders, moving elements and hidden results.

## What this project shows

- **Page Object Model.** Each challenge card on the page has its own page object. A custom Playwright fixture, `pom`, gives every test all page objects ready to use.
- **User-facing locators.** Locators use roles, placeholders and text first. IDs are used only where the site gives nothing better, because we don't own its markup.
- **Reliable waiting.** There are no fixed sleeps or custom timeouts; the tests rely on Playwright's auto-waiting and retrying assertions.
- **Tests check what the user sees.** A result that exists in the page but is hidden from the user counts as a failure (see [the known failing test](#known-failing-test-on-purpose)).
- **Written standards.** The team rules for writing tests are in [`.claude/rules/`](.claude/rules/).

## Project structure

```
tests/
  section3/                          # one spec file per challenge
    dynamic-selectors.spec.ts
    flaky-loader.spec.ts
    moving-target.spec.ts
    invisible-success.spec.ts
playwright-utils/
  fixtures/
    index.ts                         # custom `pom` fixture
    page-manager.ts                  # builds every page object
  pages/                             # one page object per challenge card
    playground-page.ts
    dynamic-login-component.ts
    flaky-loader-component.ts
    moving-target-component.ts
    invisible-success-component.ts
    toast-component.ts               # page-wide toast, shared by several tests
playwright.config.ts
```

## Example test

```ts
test('User can log in with a username and password', async ({ pom }) => {
  await pom.dynamicLoginComponent.loginWithCredentials('testuser', 'Password123');
  await pom.dynamicLoginComponent.expectLoginMessage('Login successful');
});
```

The test says *what* the user does; the page object knows *how* to do it on the page.

## Challenges covered

| Challenge | What makes it hard | How the test handles it |
|---|---|---|
| Dynamic Selectors | CSS classes change on every page load | Scoped to the card; uses placeholders and roles, never classes |
| Flaky Loader | Content appears after a random 3–8 s delay | Relies on auto-waiting; no fixed sleep |
| Moving Target | The button jumps every 1.5 s | Relies on Playwright's actionability checks and retries |
| Invisible Success | The confirmation is written to the page but hidden | Checks text **and** visibility, and fails (see below) |

## Run the tests

Requires Node.js.

```bash
npm install
npx playwright install chromium
npm test                 # run all tests (Chromium, headed)
npm run typecheck        # TypeScript check
npm run report           # open the HTML report
```

## Known failing test (on purpose)

`invisible-success.spec.ts` **fails on purpose**. The site writes its confirmation message into the page but hides it, so a real user never sees it. The test checks that the user can see the message, so it fails. Changing the test to pass would hide a real bug.

Expected result: **5 passed, 1 failed**.
