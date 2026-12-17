# BuggyBoard Board — End-to-End Test Plan

## Application Overview

Coverage for the board table's structure and rendered bug data. Search tests currently inspect some rows, but there are no dedicated checks for the board columns, complete row data, or the empty database response.

## Test Isolation and Setup

- Each non-empty scenario logs in and creates only its required fresh bugs through the **New Bug** UI.
- Capture each created bug ID from its POST response for `afterEach` cleanup; delete only those test-created IDs.
- To test the empty-board rendering, intercept the board's `GET /api/bugs` response with an empty list rather than deleting shared database rows.

## Test Scenarios

### 1. Bug Board

**Seed:** Authenticated board page.

#### 1.1. Display the required columns in order

**File:** `tests/bug-board/table-columns.spec.ts`

**Steps:**
1. **Arrange:** Log in and open `/board`.
2. **Assert:** Inspect the Bugs table header.
   - expect: The columns appear in this order: ID, Severity, Title, Owner.

#### 1.2. Render a fresh bug's stored row data

**File:** `tests/bug-board/fresh-bug-row.spec.ts`

**Steps:**
1. **Arrange:** Log in and create a fresh bug through **New Bug** with known severity, title, and owner.
   - expect: Its row appears in the board.
2. **Assert:** Compare the row cells with the created bug.
   - expect: The row displays the assigned ID, severity in all caps, exact title, and exact owner.
   - expect: Exactly one row represents the fresh bug.
3. **Cleanup:** Delete only the fresh bug by its captured ID.
   - expect: The existing board data remains untouched.

#### 1.3. Display the table with no bug rows when the API returns no bugs

**File:** `tests/bug-board/empty-board.spec.ts`

**Steps:**
1. **Arrange:** Intercept `GET /api/bugs` to return an empty array, then log in and open `/board`.
2. **Assert:** Inspect the table.
   - expect: The Bugs table and its ID, Severity, Title, and Owner headers remain visible.
   - expect: No bug data rows are shown.
   - expect: The empty-state message `No bugs.` is shown instead of a bug row.
