# Engineering specs

This folder holds **technical context**: how we build and run the app, and what conventions we follow. Use these when implementing features, adding dependencies, or making architecture decisions. The AI uses them to keep the codebase consistent.

- **tech-stack.md** – Stack (Node, TypeScript, React, Tailwind, Express, SQLite), database location, and constraints (e.g. no tests during development).
- **coding-standards.md** – Style and architecture: simple and direct, resolve errors/lint, DDD, business logic in the service layer.
- **development-process.md** – How we work: spec-first, one feature at a time, pause for review, progress in PROGRESS.md.
- **api-conventions.md** – Backend API routes must use the `/api` path prefix.
- **gherkin-standards.md** – How to write Gherkin scenarios in feature specs (BDD, Given/When/Then, one behavior per scenario, Cucumber syntax).
- **test-automation-patterns.md** – Project-wide Playwright test patterns, including page objects, test independence, and range-act-assert structure.
- **pipelines.md** – Requirements for the GitHub Actions Playwright test pipeline, including triggers, caching, reports, and artifacts.

You can add more engineering docs here (e.g. folder structure, deployment, security) as needed.
