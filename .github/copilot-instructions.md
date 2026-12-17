# BuggyBoard: Use Specs as Context

When working on the **BuggyBoard** web app (bug tracker SUT for the Playwright course):

1. **Read the constitution** (`specs/constitution.md`) and the specs under `specs/` before implementing. Use at least:
   - `specs/product/vision.md` – what we're building
   - `specs/design/theme.md` – color theme and UI/UX design rules
   - `specs/engineering/tech-stack.md` – stack and constraints
   - `specs/engineering/coding-standards.md` – style and architecture
   - `specs/engineering/test-automation-patterns.md` – required context when authoring or refactoring Playwright tests
   - `specs/engineering/development-process.md` – spec-first, feature-by-feature, pause for review
2. **For a feature**, use the corresponding spec in `specs/features/` (e.g. `specs/features/01-login.md`).
3. **Update** `specs/PROGRESS.md` when a feature or step is completed.
4. **Pause for review** after each feature; do not start the next feature until the user directs.
5. **Ask the user** when a decision is unclear instead of assuming.
6. **Write atomic tests rather than grand tours** so that every test focuses on one thing and is easier to debug when it fails.
   - Tests should follow range-act-assert.
   - Each test should be independent and not rely on state left by previous tests.
   - New and refactored Playwright tests should use page objects under `tests/pages/`, with one page object class per app page and at most one class per file.
