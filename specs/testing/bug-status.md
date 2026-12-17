# BuggyBoard Bug Status — End-to-End Test Plan

## Application Overview

Coverage for Open/Closed state defaults and board filtering. The edit suite verifies saving one fresh bug as Closed, but does not cover the board filter's general behavior, its default state, or its empty result state.

## Test Isolation and Setup

- Create fresh bugs through the **New Bug** UI; new bugs should start Open.
- For Closed fixtures, change State through that fresh bug's Edit modal and save before starting the filter assertion.
- Capture each test-created ID from its create response and remove only those IDs in `afterEach`.
- Do not assume the shared database contains no Closed bugs; assert exact fixture titles and use unique titles.
- When a test needs an exact board dataset, intercept `GET /api/bugs` with only the fresh fixtures captured from the UI create/edit responses, or use a dedicated test database. Never delete unrelated rows to make the filter empty.
- Search and state-filter composition is already specified in [search-board.md](./search-board.md); this plan focuses on state-only behavior and sorting within a selected state.

## Test Scenarios

### 1. Bug State

**Seed:** Authenticated board page with state fixtures as required by each scenario.

#### 1.1. Create a bug in the Open state

**File:** `tests/bug-status/new-bug-defaults-open.spec.ts`

**Steps:**
1. **Arrange:** Log in and create a fresh bug through **New Bug**.
   - expect: The Open filter is selected by default and the new bug appears in its results.
2. **Cleanup:** Delete only the fresh bug by its captured ID.

#### 1.2. Default to Open and show only Open bugs

**File:** `tests/bug-status/open-filter-default.spec.ts`

**Steps:**
1. **Arrange:** Create one fresh Open bug and one fresh Closed bug; close the second through its Edit modal and save. Intercept `GET /api/bugs` with only those two captured fixtures, then reload `/board`.
   - expect: The Open filter is selected by default.
2. **Assert:** Check the fresh rows.
   - expect: The Open bug is visible.
   - expect: The Closed bug is not visible.

#### 1.3. Show only Closed bugs when Closed is selected

**File:** `tests/bug-status/closed-filter.spec.ts`

**Steps:**
1. **Arrange:** Create one fresh Open bug and one fresh Closed bug. Intercept `GET /api/bugs` with only those two captured fixtures, then reload `/board`.
2. **Act:** Select Closed.
   - expect: The Closed bug is visible.
   - expect: The Open bug is not visible.

#### 1.4. Show the empty message when the selected state has no matches

**File:** `tests/bug-status/empty-closed-filter.spec.ts`

**Steps:**
1. **Arrange:** Create a fresh Open bug and intercept `GET /api/bugs` with only that Open fixture.
2. **Act:** Select Closed.
   - expect: “No bugs matched.” is shown and no bug rows appear.
   - expect: Existing Open rows are not shown.

#### 1.5. Keep sorting scoped to the selected state

**File:** `tests/bug-status/sort-with-state-filter.spec.ts`

**Steps:**
1. **Arrange:** Create at least two fresh Open bugs with known titles and one fresh Closed bug. Intercept `GET /api/bugs` with only those captured fixtures, then reload `/board`.
2. **Act:** Select Open, then sort by Title ascending.
   - expect: Only Open rows appear.
   - expect: The Open rows follow ascending Title order.
   - expect: The Closed row remains hidden.
