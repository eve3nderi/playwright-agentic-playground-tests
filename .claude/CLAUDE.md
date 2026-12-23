# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

A Playwright + TypeScript end-to-end test suite for a Playwright course. There is no application code here: the tests run against an external practice site, the WebdriverUniversity **AI Playground** (`baseURL` in `playwright.config.ts`). We don't own that site, so we can't add `data-testid`s or change its markup — read the live page to find locators.

## Commands

```bash
npm test                                   # run all tests
npx playwright test tests/section3/flaky-loader.spec.ts   # one file
npx playwright test -g "User sees a confirmation"         # one test by title
npx playwright test <file> --repeat-each=5                # check a flaky/timing test is stable
npm run typecheck                          # tsc --noEmit; npm test does NOT type-check
npm run report                             # open the HTML report from the last run
UPDATE_HAR=1 npx playwright test -g "recorded"   # re-record the real user list (HAR) after the site's data changes
```

## Setup notes

- Tests run in **Chromium only**: **headed** and maximized locally, **headless** at 1920×1080 in CI (switched by `process.env.CI`). Firefox and WebKit are commented out in the config; WebKit can't run on this Mac (macOS 14 only gets a frozen WebKit build that this Playwright version can't drive).
- `fullyParallel: false`; the reporter is HTML; traces are kept on failure (`test-results/`).
- Tests use `page.goto('')` — the `baseURL` already points at the AI Playground page, which counts as the home page.
- Tests are organised by course section: `tests/section<N>/<challenge>.spec.ts`. Tests that fake or check server traffic (`page.route`) go in `tests/api/`; Booking Portal form rules (no server involved) go in `tests/booking/`.
- Git repository (branch `main`). `CLAUDE.md`, `rules/` and `skills/` are all committed (the course skills are shared with Artem Bondar's permission).

## Behaviour rules

- If a request is unclear, or doesn't say which challenge or file it means, ask one question before acting
- Before editing, confirm the target file if the request didn't name it
- Use Plan mode for refactors or changes that span more than one challenge

## Claude setup (`.claude/`)

- `CLAUDE.md` — this overview.
- `rules/` — the standards every test must meet (one source of truth).
- `skills/` — project skills, one folder per job (`skills/<name>/SKILL.md`). Skills should point to the rules in `rules/`, not copy them.

### Project skills

Playwright skills live in this project and are committed; credits and my changes are in `skills/README.md`. Keep this list (and that file) in sync when a skill is added or removed.

| Skill | Use it to | Notes |
|---|---|---|
| `/pw-new-test-cli` | Write a new test by inspecting the live page | Best fit here — we have no app source. Needs `playwright-cli` and the `@playwright/cli` package (installed as a dev dependency). Locally modified (type-check, keep one-line "why" comments, stop on app bugs, ID fallback). |
| `/pw-new-test` | Write a new test from steps | Assumes app source is available; locally modified (type-check, keep one-line "why" comments, stop on app bugs). |
| `/pw-debug-test` | Find out why a test fails, using its trace | |
| `/pw-debug-live` | Pause a test mid-run and inspect the live page | Needs `playwright-cli`. |
| `/pw-debug-actions` | Debug a test that failed on GitHub Actions | Needs `gh auth login` first, to download CI traces. |
| `/pw-test-audit` | Fresh-eyes review of a new test against the rules | Reviews uncommitted git changes only. |
| `/pw-coverage-planner` | Plan which tests a feature needs (positive, edge, negative) | Hands the plan to `pw-new-test`. |
| `/pw-refactor-into-pom` | Convert existing tests to page objects | Locally modified (keeps tests' pass/fail results, stops on app bugs). |
| `/pw-init` | Scaffold Playwright in a brand-new project | Not needed here — already set up. |
| `playwright-cli` | Drive a browser from the command line | Used by `pw-new-test-cli` and `pw-debug-live`. |

## Test-writing rules

Two rule files in `.claude/rules/` load automatically when working in `tests/`:

- `playwright-scripting.md` — how each line of a test is written: user-facing locators first (IDs only as a fallback on pages we don't own), auto-retrying assertions, no fixed waits or preemptive timeouts, user-behaviour test titles, CI tags and keeping the smoke gate small, and running the tests plus `npm run typecheck` before and after each change. Wins on assertions if the two disagree.
- `playwright-architecture.md` — how tests are organised: page objects (one component per challenge card) in `playwright-utils/`, reached through the `pom` fixture.

The specs in `tests/section3/` use page objects: one component per challenge card in `playwright-utils/pages/`, plus a shared `ToastComponent` for the page-wide toast, opened through `PlaygroundPage.open()`. The specs in `tests/api/` fake server answers with `page.route`: the API Intercept card, and the Booking Portal (a separate page with its own `BookingPortalPage`, reached through `PlaygroundPage.openBookingPortal()`).

Tests check what a real user sees: if the user can't see an outcome, the test must fail. `invisible-success.spec.ts` fails on purpose for this reason (the page hides its confirmation), so it is marked with `test.fail()`: `npm test` passes while the bug exists, and that test turns red if the site fixes it.

## CI (GitHub Actions)

`.github/workflows/playwright.yml` runs on every push to `main`, every pull request, and on demand (Actions tab → "Run workflow"). Two stages:

1. **smoke** — type-check, then only tests tagged `@smoke` (the few critical ones). Must pass. Runs on every pull request and push to `main`.
2. **regression** — every other test (`--grep-invert @smoke`), only if smoke passed, and only on pushes to `main` and manual runs (not on pull requests).

The site's hosting shows a CAPTCHA (`/.well-known/sgcaptcha/`) to cloud machines that load it too often, so CI keeps page loads low. A failure saying "Playground page did not load … CAPTCHA" is that bot protection, not a test bug. Never try to get around it.

In CI (`CI=true`) the config switches to headless, a 1920×1080 window, 2 retries, 1 worker and the `github` reporter. On failure, traces are uploaded as the `test-results` artifact (and the HTML report as `playwright-report`) for 14 days; use `/pw-debug-actions` to investigate. How to tag tests and keep the gate trustworthy is in "CI and Tags" in `rules/playwright-scripting.md`.

