# Test automation patterns

This document is the project-wide context for authoring and refactoring Playwright tests for BuggyBoard. Follow these patterns for course test material; they do not override the constraint in `tech-stack.md` that application development does not add tests.

## Page object models

- New and refactored Playwright tests must use page objects for page navigation and interactions instead of long chains of raw `page` calls. Keep tests focused on the scenario and its observable expectations.
- Store page object classes in `tests/pages/`. Create a separate page object class for each page in the app, with no more than one page object class per file.
- Each page object should represent a page, accept Playwright's `Page` in its constructor, and encapsulate that page's locators and reusable user-facing actions behind a clear, higher-level API.
- Keep locators in the page object so selector changes are maintained in one place. Expose locators when useful for readable, test-owned assertions; keep scenario-specific expectations in the test unless they are reusable page behavior.
- Follow [Playwright's Page Object Model guidance](https://playwright.dev/docs/pom) for implementation conventions.

## Page object fixtures

- Create a Playwright fixture for every page object. Save fixture files under `test/fixtures/`, using one fixture file per page object or closely related page-object fixture set.
- Define fixture types and extend the base test with `test.extend()` so fixtures are type-safe and reusable across test files.
- Construct the page object from Playwright's built-in `page` fixture inside the custom fixture. Do not construct page objects directly in test files or hooks.
- Pass `{ page }` as the fixture setup dependency, instantiate the page object, and call `await use(pageObject)` while the test runs. Place setup before `use(...)` and teardown after `use(...)` in the same fixture when required.
- Export the extended `test` and `expect` from each fixture module; tests import both from the custom fixture module instead of `@playwright/test`.
- All tests must consume page object fixtures through the test argument, for example `async ({ loginPage })`, rather than creating their own page object instance.
- Keep fixture names valid according to Playwright conventions: start with a letter or underscore and use only letters, numbers, and underscores.
- Use fixtures for setup, reuse, isolation, and composable teardown. Fixtures are not shared between tests; each test receives its own isolated Playwright environment unless the fixture intentionally declares another fixture dependency.
- Follow [Playwright's Test Fixtures guidance](https://playwright.dev/docs/test-fixtures), including `test.extend()`, `use(...)`, fixture setup/teardown, and typed fixture declarations.

## Test structure

- Keep tests atomic: each test covers one behavior and is independently runnable.
- Structure each test as **range, act, assert**: establish the starting state, perform one action, then verify its observable outcome.
- Do not rely on state left by another test; arrange required state independently for each test.