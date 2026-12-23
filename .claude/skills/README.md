# Claude Code skills

Skills are step-by-step workflows that Claude Code follows. Type `/<skill-name>` in Claude Code to run one. The skills work together with the project's rules in [`../rules/`](../rules/): the skills say *what steps to take*, the rules say *what a good test looks like*.

## Credits

- **`playwright-cli`** is Microsoft's open-source skill from [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli), licensed under the [Apache License 2.0](https://github.com/microsoft/playwright-cli/blob/main/LICENSE). It is included as I received it (not changed by me); it is an earlier version than the one in the current `@playwright/cli` package. A copy of the licence is in [`playwright-cli/LICENSE`](playwright-cli/LICENSE).

## What each skill does

| Skill | What it does |
|---|---|
| `pw-coverage-planner` | Plans the tests a feature needs (happy path, edge and negative cases) and saves the plan in `.claude/pw-plans/` |
| `pw-new-test-cli` | Writes a new test by inspecting the live page with `playwright-cli`, then runs and fixes it. The best fit for a site we don't own |
| `pw-new-test` | Writes a new test from steps when the app's source code is available |
| `pw-test-audit` | Reviews new, uncommitted tests with fresh eyes against the rules |
| `pw-debug-test` | Finds why a test failed by reading its Playwright trace |
| `pw-debug-live` | Pauses a test mid-run so the live page can be inspected |
| `pw-debug-actions` | Downloads the trace from a failed GitHub Actions run and diagnoses it (needs `gh auth login`) |
| `pw-refactor-into-pom` | Moves existing tests into page objects |
| `pw-init` | Sets up Playwright in a brand-new project |
| `playwright-cli` | Drives a browser from the command line; used by `pw-new-test-cli` and `pw-debug-live` |

## My changes to the course skills

I adapted three skills to this project:

- **`pw-new-test-cli`** and **`pw-new-test`**
  - Type-check the code before running the new test.
  - Keep short one-line comments that explain *why* something looks surprising, instead of removing all comments.
  - Stop when a failure is a real app bug: leave the test failing and report the bug, never weaken the test to make it pass.
  - `pw-new-test-cli` only: we can't add `data-testid`s to a site we don't own, so a stable `id` is the accepted fallback after user-facing locators.
- **`pw-refactor-into-pom`**
  - Record which tests pass and fail before the refactor, and make sure the results are the same afterwards.
  - Stop on a real app bug instead of changing the test.
