# BuggyBoard Search Board — End-to-End Test Plan

## Application Overview

Focused end-to-end coverage for filtering the BuggyBoard table by bug title. Search is performed as the user types, is case-insensitive, collapses whitespace, normalizes punctuation, can be cleared with an X control, preserves the current sort, and displays a no-results message when nothing matches. Search is limited to titles; it does not search bug descriptions, owners, or severities.

## Test Isolation and Setup

- **Seed:** `tests/seed.spec.ts` describes the authenticated board setup. Each test logs in independently using the existing UI login flow; the seed test is not a shared fixture.
- Create only the minimal fresh bugs needed by each scenario through the existing test API pattern (`request.post('/api/bugs', { data })`). Use a unique suffix per test/run in titles or marker values so they cannot collide with existing data.
- Record each created bug's returned ID and delete only those IDs in `afterEach` with `request.delete('/api/bugs/<id>')`. Do not delete, edit, or rely on pre-existing board data.
- The board defaults to the Open filter. Unless a scenario explicitly tests another state, seed Open bugs and assert results using their exact unique titles. Tests should remain valid when unrelated bugs already exist.
- Seed valid severity, owner, and description values for every bug. Search scenarios should distinguish titles from descriptions and other fields.

### Suggested fixture rows

Create these rows only in scenarios that need them; substitute a unique suffix for `<run>`:

| Title | Severity | State | Purpose |
|---|---|---|---|
| `Login fails after submit <run>` | HIGH | Open | Case-insensitive and positive title match |
| `Issue with log-in control <run>` | MID | Open | Punctuation-normalization example from the feature spec |
| `Password reset is delayed <run>` | LOW | Open | Non-matching control |
| `Login   fails - after submit <run>` | MID | Open | Repeated whitespace and punctuation normalization |
| `Unrelated title <run>` | LOW | Open | Title-only search boundary; put unique markers in its description and owner when needed |

Use the API response IDs for cleanup. For sorting, use three additional unique titles containing the same marker, such as `Sortcase alpha <run>`, `Sortcase bravo <run>`, and `Sortcase charlie <run>`. For state-filter composition, create one Open and one Closed title containing the same unique search marker.

## Test Scenarios

### 1. Search Board by Title

**Seed:** Authenticated board-page setup from `tests/seed.spec.ts`; each scenario logs in and seeds its own data.

#### 1.1. Show all open bugs when search is blank

**File:** `tests/search-board/blank-search-shows-all-bugs.spec.ts`

**Steps:**
1. **Arrange:** Log in, create two fresh Open bugs with unique titles, fetch the current Open records after setup, and reload the board.
   - expect: Both fresh bugs appear in the board.
2. **Act:** Leave the Search bugs by title field blank.
   - expect: The search field is blank and the Clear search control is not available for interaction.
3. **Assert:** Compare the visible Open rows with the Open records in the captured board data.
   - expect: No Open bug is hidden while search is blank.
   - expect: No “No bugs matched.” message is shown.
4. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: Existing board data remains untouched.

#### 1.2. Filter by a partial title and exclude non-matches

**File:** `tests/search-board/partial-title-match.spec.ts`

**Steps:**
1. **Arrange:** Log in and create fresh Open bugs titled `Login fails after submit <run>` and `Password reset is delayed <run>`.
   - expect: Both fresh rows are visible before searching.
2. **Act:** Type `fails` into Search bugs by title.
   - expect: Filtering updates as text is entered without submitting a form.
3. **Assert:** Check the rows.
   - expect: The row titled `Login fails after submit <run>` is visible.
   - expect: The row titled `Password reset is delayed <run>` is not visible.
4. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: No scenario-created data remains.

#### 1.3. Match title text without regard to case

**File:** `tests/search-board/case-insensitive-title-match.spec.ts`

**Steps:**
1. **Arrange:** Log in and create fresh Open bugs titled `Login fails after submit <run>` and `Password reset is delayed <run>`.
   - expect: Both fresh rows are visible before searching.
2. **Act:** Type `LOGIN` into Search bugs by title.
   - expect: The query remains visible in the search field.
3. **Assert:** Check matching and non-matching rows.
   - expect: `Login fails after submit <run>` is visible despite the query's uppercase casing.
   - expect: `Password reset is delayed <run>` is not visible.
4. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: No scenario-created data remains.

#### 1.4. Normalize punctuation using the feature-spec example

**File:** `tests/search-board/punctuation-normalization.spec.ts`

**Steps:**
1. **Arrange:** Log in and create fresh Open bugs titled `Login fails after submit <run>`, `Issue with log-in control <run>`, and `Password reset is delayed <run>`.
   - expect: All three fresh rows are visible before searching.
2. **Act:** Type `login` into Search bugs by title.
   - expect: The board filters as the query is entered.
3. **Assert:** Check the titles specified by the search feature.
   - expect: `Login fails after submit <run>` is visible.
   - expect: `Issue with log-in control <run>` is visible, matching the feature spec's example that `login` matches `log-in`.
   - expect: `Password reset is delayed <run>` is not visible.
4. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: No scenario-created data remains.

#### 1.5. Collapse repeated whitespace and normalize punctuation in titles and queries

**File:** `tests/search-board/whitespace-normalization.spec.ts`

**Steps:**
1. **Arrange:** Log in and create a fresh Open bug titled `Login   fails - after submit <run>` and a non-matching control.
   - expect: Both fresh rows are visible before searching.
2. **Act:** Type `login    fails after` into Search bugs by title.
   - expect: Consecutive spaces and punctuation in the query/title do not prevent a normalized match.
3. **Assert:** Check the result rows.
   - expect: `Login   fails - after submit <run>` is visible.
   - expect: The non-matching control is not visible.
4. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: No scenario-created data remains.

#### 1.6. Search titles only, not descriptions or owners

**File:** `tests/search-board/title-only-search.spec.ts`

**Steps:**
1. **Arrange:** Log in and create two fresh Open bugs whose titles do not contain unique markers. Put one marker only in the first bug's description and a different marker only in the second bug's owner.
   - expect: Both rows are visible before searching.
2. **Act:** Search for the description-only marker, then search for the owner-only marker.
   - expect: Search reacts to each query.
3. **Assert:** Check that neither marker matches its bug.
   - expect: Searching by description-only text displays “No bugs matched.” and neither fresh row is shown.
   - expect: Searching by owner-only text displays “No bugs matched.” and neither fresh row is shown.
4. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: No scenario-created data remains.

#### 1.7. Clear a query and restore the board

**File:** `tests/search-board/clear-search-restores-board.spec.ts`

**Steps:**
1. **Arrange:** Log in and create two fresh Open bugs with distinct unique titles; record the visible Open rows.
   - expect: Both fresh rows are visible with a blank search.
2. **Act:** Enter a query that matches only one fresh title.
   - expect: The Clear search control appears and only the matching fresh row remains visible.
3. Click Clear search.
   - expect: The search field becomes blank.
   - expect: The Clear search control is no longer available for interaction.
4. **Assert:** Compare the visible rows with the recorded baseline.
   - expect: The fresh rows hidden by the query are visible again.
   - expect: No “No bugs matched.” message is shown.
5. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: No scenario-created data remains.

#### 1.8. Show a no-results message when no title matches

**File:** `tests/search-board/no-results-message.spec.ts`

**Steps:**
1. **Arrange:** Log in and create at least one fresh Open bug with a unique title.
   - expect: The fresh row is visible before searching.
2. **Act:** Search for a unique phrase that is absent from every seeded test title.
   - expect: The query remains in the search field.
3. **Assert:** Check the table.
   - expect: “No bugs matched.” is displayed.
   - expect: No bug rows are displayed for the query.
4. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: No scenario-created data remains.

#### 1.9. Preserve the selected sort order while filtering

**File:** `tests/search-board/search-preserves-sort.spec.ts`

**Steps:**
1. **Arrange:** Log in and create three fresh Open bugs with titles `Sortcase alpha <run>`, `Sortcase bravo <run>`, and `Sortcase charlie <run>`.
   - expect: All three fresh rows are visible.
2. **Act:** Sort the Title column ascending, then search for `sortcase`.
   - expect: All matching rows remain visible.
3. **Assert:** Check row order and sort state.
   - expect: The rows remain in ascending title order: alpha, bravo, charlie.
   - expect: The Title column retains its ascending sort indicator.
4. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: No scenario-created data remains.

#### 1.10. Apply search together with the selected bug-state filter

**File:** `tests/search-board/search-combines-with-state-filter.spec.ts`

**Steps:**
1. **Arrange:** Log in and create one fresh Open bug and one fresh Closed bug with titles containing the same unique search marker.
   - expect: The Open bug is visible with Open selected.
2. **Act:** Select Closed, then search for the unique marker.
   - expect: Search and state selection both remain active.
3. **Assert:** Check the results.
   - expect: The fresh Closed bug is visible.
   - expect: The fresh Open bug is not visible.
4. **Cleanup:** Delete only the fresh bugs created by this scenario.
   - expect: No scenario-created data remains.

## Review Note

The feature spec explicitly says that searching for `login` matches `Issue with log-in`. The current title-normalization implementation replaces punctuation with spaces and then checks for a contiguous substring, which appears to normalize `log-in` to `log in` and may not satisfy that example. Keep the test expectation above aligned with the feature spec; if it fails, report the discrepancy rather than silently weakening the assertion.
