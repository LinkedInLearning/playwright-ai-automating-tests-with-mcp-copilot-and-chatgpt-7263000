# Coding Standards

- **Be simple and direct** rather than complicated and clever.
- **Resolve all errors and linter warnings** before considering a task complete.
- **Keep packages up to date** within the constraints of the stack.
- **Follow Domain Driven Design (DDD) principles** where applicable (bounded contexts, clear domain language, see `specs/product/glossary.md`).
- **Keep business logic in the service layer** and out of the frontend as much as possible; the frontend should orchestrate and display, not implement core rules.
- **Follow `specs/engineering/test-automation-patterns.md`** when authoring or refactoring Playwright tests. Use page objects from `tests/pages/` rather than long raw `page` call chains, with one page object class per app page and at most one class per file.
