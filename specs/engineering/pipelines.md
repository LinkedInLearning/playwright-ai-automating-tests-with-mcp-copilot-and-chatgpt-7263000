# Pipelines

## Test pipeline

The Playwright test pipeline shall be implemented as a GitHub Actions workflow named **Run Playwright tests**.

### Triggers

Run the workflow:

- When a pull request is opened or updated.
- When changes are pushed to the `main` branch, including changes merged there.
- When manually triggered from the repository's GitHub Actions page (`workflow_dispatch`).

### Test execution

- Run all Playwright tests under the `tests/` directory using the repository's `npm test` command.
- Configure Playwright to print its test results in the workflow logs and generate an HTML report.

### Caching and artifacts

- Cache Node.js package dependencies and Playwright browser downloads so subsequent runs can reuse them.
- Upload the HTML report and other available test-result files as workflow artifacts to support troubleshooting failed runs.
- Do not capture videos or screenshots as part of this example pipeline.
