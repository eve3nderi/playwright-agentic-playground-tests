# Playwright E2E Tests: AI Testing Playground

End-to-end tests written in **Playwright** and **TypeScript** for the [WebdriverUniversity AI Testing Playground](https://webdriveruniversity.com/AI-Playground/index.html), a practice site built around common real-world automation problems: changing selectors, slow loaders, moving elements, hidden results, server calls and a multi-step booking form.

The tests are planned, written, reviewed and debugged with **Claude Code**, guided by written rules and reusable skills. See [How I use AI to build tests](#how-i-use-ai-to-build-tests-skills-and-guardrails).

## What this project shows

- **Page Object Model.** Each challenge card has its own page object, and the Booking Portal has a page-level one. A custom Playwright fixture, `pom`, gives every test all page objects ready to use.
- **User-facing locators.** Roles, labels and text first. IDs only where the site gives nothing better, because we don't own its markup.
- **Reliable waiting.** No fixed sleeps or custom timeouts; the tests rely on Playwright's auto-waiting and retrying assertions.
- **Tests check what the user sees.** A result that exists in the page but is hidden from the user counts as a failure (see [Known site bug](#known-site-bug-expected-failure)).
- **Faked server answers.** `page.route` fakes successful and failed server answers, so the tests can check how the page handles each one.
- **Record and replay.** A real server answer is recorded once (HAR) and replayed, so the test uses realistic data without calling the server every run.
- **Data-driven tests.** One loop creates a separate test for each boundary value in the booking rules.
- **CI quality gate.** GitHub Actions runs a fast smoke check on every pull request and the full regression suite after merging to `main`.

## Project structure

```
.github/workflows/playwright.yml     # CI: smoke gate, then regression
.claude/
  CLAUDE.md                          # project overview for Claude Code
  rules/                             # the standards every test must meet
  skills/                            # Claude Code skills (see skills/README.md)
  pw-plans/                          # saved test coverage plans
tests/
  section3/                          # one spec file per challenge card
    dynamic-selectors.spec.ts
    flaky-loader.spec.ts
    moving-target.spec.ts
    invisible-success.spec.ts
  api/                               # tests that fake or check server traffic
    api-intercept.spec.ts
    booking-portal.spec.ts
  booking/                           # Booking Portal form rules (no server involved)
    booking-form.spec.ts
playwright-utils/
  fixtures/
    index.ts                         # custom `pom` fixture
    page-manager.ts                  # builds every page object
  pages/                             # one page object per challenge card, plus the Booking Portal
  data/                              # test data in one place, plus recorded server answers (hars/)
  helpers/                           # dates, reading HAR recordings
playwright.config.ts
```

## Example test

```ts
test('User can log in with a username and password', { tag: '@smoke' }, async ({ pom }) => {
  await pom.dynamicLoginComponent.loginWithCredentials('testuser', 'Password123');
  await pom.dynamicLoginComponent.expectLoginMessage('Login successful');
});
```

The test says *what* the user does; the page object knows *how* to do it on the page.

## What is tested (18 tests)

| Area | Tests | What makes it interesting |
|---|---|---|
| Dynamic Selectors | 3 | CSS classes change on every load, so locators use placeholders and roles, never classes |
| Flaky Loader | 1 | Content appears after a random 3–8 s delay; auto-waiting, no fixed sleep |
| Moving Target | 1 | The button jumps every 1.5 s; Playwright's actionability checks and retries |
| Invisible Success | 1 | The confirmation is hidden from the user, so the test fails on purpose (see below) |
| API Intercept | 3 | Faked user list, faked server error, and a recorded real answer replayed from a HAR file |
| Booking Portal | 5 | Faked booking server: a successful booking, the data sent, a server error, double-click sends only one booking, retry after a failure |
| Booking Form | 4 | Step-1 rules, data-driven boundary values (e.g. Standard Table for 7 guests, Private Dining for 1) |

## Run the tests

Requires Node.js.

```bash
npm install
npx playwright install chromium
npm test                                         # run all tests (Chromium, headed locally)
npx playwright test --grep @smoke                # only the smoke tests
npm run typecheck                                # TypeScript check (npm test does not type-check)
npm run report                                   # open the HTML report
UPDATE_HAR=1 npx playwright test -g "recorded"   # re-record the real server answer
```

Expected result: **all tests pass**. The invisible-success test is counted as an *expected* failure.

## Known site bug (expected failure)

`invisible-success.spec.ts` checks that the user can see the confirmation message. The site writes the message into the page but hides it, so a real user never sees it, and the test fails. It is marked `test.fail()`: the suite stays green while the bug exists, and the test turns red if the site fixes it. Changing the test to pass would hide a real bug.

## CI (GitHub Actions)

| Stage | Runs | What it does |
|---|---|---|
| **smoke** | Every pull request and every push to `main` | Type-check, then the 4 `@smoke` tests (one per critical risk). Merging is blocked until it passes |
| **regression** | After a merge to `main`, or manually | Every other test. Skipped on pull requests to keep feedback fast and page loads low |

In CI the browser runs headless at 1920×1080 with 2 retries, so flaky tests show up as "flaky" instead of hiding. On failure, the Playwright trace and HTML report are saved for 14 days.

## How I use AI to build tests: skills and guardrails

AI can write a Playwright test in minutes. Making it a *good* test is the real work. I do that with two things:

- **Skills** ([`.claude/skills/`](.claude/skills/)): step-by-step workflows Claude follows every time.
- **Guardrails** ([`.claude/rules/`](.claude/rules/)): written rules every test must meet.

### The skills

| Skill | What it does |
|---|---|
| `pw-coverage-planner` | Plans the happy-path, edge and negative cases for a feature ([example plan](.claude/pw-plans/booking-portal-book-a-table.md)) |
| `pw-new-test-cli` | Inspects the live page, writes the test, runs it and fixes it until it passes |
| `pw-test-audit` | Reviews each new test with fresh eyes against the rules, before it's committed |
| `pw-debug-test` / `pw-debug-live` / `pw-debug-actions` | Debugs a failure from its trace, mid-run on the live page, or from a failed CI run |
| `pw-refactor-into-pom` | Moves tests into page objects without changing their results |

All skills and their credits: [`.claude/skills/README.md`](.claude/skills/README.md).

### My workflow for every new test

1. **Plan** the cases with the coverage planner.
2. **Write** the test from the live page, on its own branch.
3. **Review** it myself, then run the **audit** and fix what it finds.
4. **Prove it's stable:** run it 5 times in a row.
5. **Open a pull request:** the smoke gate must pass before merging.
6. **Merge:** full regression runs on `main`.

### The guardrails

- Find elements the way a user does (role, label, text), never by styling classes.
- Pin each check to the part of the page it belongs to, so a message in the wrong place fails the test.
- No fixed waits; only assertions that retry until the page is ready.
- If the user can't see the result, the test must fail. Never weaken a test to turn it green.
- Every test is tagged; smoke stays small, one test per critical risk.
- "Flaky" in CI is a bug to investigate, not a pass.

### What I added myself

- **Adapted three course skills** to this project: type-check before running, keep "why" comments, stop and report real app bugs instead of weakening a test, and keep pass/fail results unchanged during refactors ([details](.claude/skills/README.md#my-changes-to-the-course-skills)).
- **Extended the project's rules** (which started from the course), adding the user-visibility rule and seven CI rules learned from setting up the pipeline ([CI and Tags](.claude/rules/playwright-scripting.md#ci-and-tags)).
- **Built the CI quality gate** with GitHub Actions and branch protection.

### Lessons from real runs

- **The audit caught a weak check:** an error message was checked anywhere on the page. It now has to appear inside the right step of the form.
- **CI failed while the code was fine:** the site's bot protection blocked GitHub's machines. That was an environment problem, not a bug. I cut page loads and added a clear error message, without trying to get around the protection.
- **A setting passed locally but failed in CI:** the headless setting was backwards. My Mac has a screen; GitHub's machines don't. Now a CI change only counts as done after a green GitHub run.

**AI does the typing. I stay responsible for the quality.**

## Credits

`playwright-cli` is Microsoft's open-source skill ([Apache 2.0](https://github.com/microsoft/playwright-cli)).
