# BuggyBoard Sort Board Columns — End-to-End Test Plan

## Application Overview

Coverage for the board's default severity ordering and interactive sorting of ID, Severity, Title, and Owner. Search tests check preservation of a Title sort, but no current test verifies sorting itself.

## Test Isolation and Setup

- Each scenario logs in and creates only the fresh bugs it needs through the **New Bug** UI.
- Use unique titles and distinct owners; select severities needed for the particular order assertion.
- Capture test-created IDs from UI save responses and remove only those IDs in `afterEach`.
- Assert relative order among the fresh test rows, or isolate them with unique values, so pre-existing bugs do not make results nondeterministic.

## Test Scenarios

### 1. Sort Board Columns

**Seed:** Authenticated board page with deterministic fresh bugs.

#### 1.1. Load with Severity descending by default

**File:** `tests/sort-board-columns/default-severity-sort.spec.ts`

**Steps:**
1. **Arrange:** Create fresh HIGH, MID, and LOW bugs and open `/board`.
2. **Assert:** Inspect the rows and headers.
   - expect: Severity order is HIGH, MID, LOW.
   - expect: The Severity header has a descending indicator; other headers have none.

#### 1.2. Sort Title ascending on its first click

**File:** `tests/sort-board-columns/title-ascending.spec.ts`

**Steps:**
1. **Arrange:** Create fresh bugs with titles that sort alphabetically in a known order.
2. **Act:** Click the Title header once.
   - expect: The fresh rows appear in ascending title order.
   - expect: Title shows an ascending indicator and is the only active sort.

#### 1.3. Toggle Title to descending

**File:** `tests/sort-board-columns/title-descending.spec.ts`

**Steps:**
1. **Arrange:** Create fresh bugs with distinct known titles.
2. **Act:** Click Title twice.
   - expect: The fresh rows appear in descending title order.
   - expect: Title shows a descending indicator.

#### 1.4. Sort ID ascending

**File:** `tests/sort-board-columns/id-ascending.spec.ts`

**Steps:**
1. **Arrange:** Create fresh bugs with distinct IDs.
2. **Act:** Click ID once.
   - expect: The fresh rows appear in ascending ID order.
   - expect: ID shows an ascending indicator.

#### 1.5. Sort Owner ascending

**File:** `tests/sort-board-columns/owner-ascending.spec.ts`

**Steps:**
1. **Arrange:** Create fresh bugs with distinct owner names.
2. **Act:** Click Owner once.
   - expect: The fresh rows appear in ascending owner order.
   - expect: Owner shows an ascending indicator.

#### 1.6. Keep only the selected column sorted

**File:** `tests/sort-board-columns/one-active-sort.spec.ts`

**Steps:**
1. **Arrange:** Create fresh bugs with distinct titles and owner names.
2. **Act:** Sort by Owner, then click Title.
   - expect: Title shows its ascending indicator.
   - expect: Owner no longer shows a sort indicator.
   - expect: The fresh rows are sorted by Title.

#### 1.7. Sort Severity in both directions

**File:** `tests/sort-board-columns/severity-sort-directions.spec.ts`

**Steps:**
1. **Arrange:** Create one fresh bug each with HIGH, MID, and LOW severity.
2. **Act:** Click Severity to sort ascending, then click it again.
   - expect: Ascending order is LOW, MID, HIGH.
   - expect: Descending order is HIGH, MID, LOW.
   - expect: The Severity indicator changes from up to down.
