# BuggyBoard Edit Bug — End-to-End Test Plan

## Application Overview

Focused end-to-end coverage for opening and editing a bug from the board, including initial values, read-only ID, editable fields, severity styling, save and persistence, non-saving dismissal, and disabled-save validation. The app is at `http://localhost:5173/board`. The live UI was inspected using Playwright CLI. The Edit bug dialog includes ID, Title, Severity, State, Owner, Description, Close, Delete, Cancel, and Save controls. The `State` dropdown is present per `specs/features/13-bug-status.md`, in addition to the fields listed in `specs/features/09-edit-bug.md`.

## Test Isolation and Setup

- **Seed:** `tests/seed.spec.ts`. Each scenario runs independently and authenticates on the board using the existing login helper (`logIn` from `tests/delete-bug/helpers.ts`).
- Before every edit action, create a **fresh bug through the New Bug UI** using the existing `createBug` helper. Use a unique title per test (include worker/retry or a timestamp), valid severity, owner, and description. Confirm the new row is visible, then open that exact row.
- Never edit a pre-existing or shared bug. Do not rely on the current database contents.
- Clean up only the fresh bug created by that scenario in `afterEach`, including after a successful edit. If the test changes its title, track the updated title or use the captured bug ID to remove the test data.
- For cancel/close cases, use a unique draft value and verify the persisted original values by reopening the same fresh bug. Avoid leaving data behind if an assertion fails.

## Test Scenarios

### 1. Edit Bug

**Seed:** `tests/seed.spec.ts`

#### 1.1. Open a fresh bug and display its original values

**File:** `tests/edit-bug/modal-fields-and-initial-values.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug** with unique title and known severity, owner, and description; confirm its row appears.
   - expect: The fresh bug appears in the board with its title, severity, and owner.
2. **Act:** Open the row matching the fresh bug's exact unique title.
   - expect: A dialog titled `Edit bug #<id>` opens for that bug.
3. **Assert:** Inspect the displayed values and controls.
   - expect: ID, Title, Severity, State, Owner, and Description show the fresh bug's values.
   - expect: ID is read-only; Title, Severity, State, Owner, and Description are editable.
   - expect: Severity is a dropdown with HIGH, MID, and LOW; State is a dropdown with Open and Closed.
   - expect: Save is disabled because no values have changed.
4. **Cleanup:** Remove only the fresh test bug.
   - expect: The test-created bug is absent from the board.

#### 1.2. Display matching colors for each severity choice

**File:** `tests/edit-bug/severity-options-and-colors.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, confirm its row, and open it.
   - expect: The Edit bug dialog displays the fresh bug's current severity.
2. **Act:** Select HIGH, MID, then LOW in the Severity dropdown, checking each selected value's computed text color.
   - expect: The dropdown offers HIGH, MID, and LOW and retains each selected value.
   - expect: HIGH uses terracotta `#b84a2e` (`rgb(184, 74, 46)`); MID uses amber `#a67c47` (`rgb(166, 124, 71)`); LOW uses muted sage `#4a6b5e` (`rgb(74, 107, 94)`).
   - expect: The selected severity's background tint matches the corresponding severity color.
3. **Cleanup:** Cancel the unsaved changes and remove the fresh test bug.
   - expect: The original severity remains unchanged and the test-created bug is removed.

#### 1.3. Save field changes and verify they persist

**File:** `tests/edit-bug/save-updates-and-persists.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug** with known values, confirm its row, and open it.
   - expect: The dialog contains the fresh bug's original values.
2. **Act:** Change Title, Severity, Owner, and Description to distinct valid values, then click Save.
   - expect: The dialog closes after save.
   - expect: The board row shows the updated title, severity, and owner.
3. **Assert:** Reload the board, locate the updated unique title, and reopen that row.
   - expect: The updated row remains after reload.
   - expect: The dialog shows the saved Title, Severity, Owner, and Description.
4. **Cleanup:** Remove the fresh test bug using its updated title or captured ID.
   - expect: No test-created bug remains.

#### 1.4. Save a State change and verify the board filter reflects it

**File:** `tests/edit-bug/save-state-change.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, confirm its Open row, and open it.
   - expect: The dialog shows State as Open.
2. **Act:** Change State to Closed and click Save.
   - expect: The dialog closes and the fresh bug is no longer listed with the Open filter selected.
3. **Assert:** Select the Closed board filter, reload, select Closed again if the filter resets, and find the exact fresh bug.
   - expect: The fresh bug appears under Closed after the save and reload.
   - expect: Reopening it shows State as Closed.
4. **Cleanup:** Remove the fresh test bug.
   - expect: The test-created bug is removed.

#### 1.5. Cancel editing without saving

**File:** `tests/edit-bug/cancel-discards-changes.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, record its values, confirm its row, and open it.
   - expect: The dialog shows the recorded original values.
2. **Act:** Change one or more fields and click Cancel.
   - expect: The dialog closes.
3. **Assert:** Reopen the same fresh bug.
   - expect: The original values remain; none of the unsaved changes were persisted.
4. **Cleanup:** Remove the fresh test bug.
   - expect: The test-created bug is removed.

#### 1.6. Close with X without saving

**File:** `tests/edit-bug/close-x-discards-changes.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, record its values, confirm its row, and open it.
   - expect: The Edit bug dialog is open for the fresh bug.
2. **Act:** Change a field and click the dialog's X/Close control.
   - expect: The dialog closes.
3. **Assert:** Reopen the same fresh bug.
   - expect: The original values remain unchanged.
4. **Cleanup:** Remove the fresh test bug.
   - expect: The test-created bug is removed.

#### 1.7. Close with Escape without saving

**File:** `tests/edit-bug/escape-discards-changes.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, record its values, confirm its row, and open it.
   - expect: The Edit bug dialog is open for the fresh bug.
2. **Act:** Change a field and press Escape.
   - expect: The dialog closes.
3. **Assert:** Reopen the same fresh bug.
   - expect: The original values remain unchanged.
4. **Cleanup:** Remove the fresh test bug.
   - expect: The test-created bug is removed.

#### 1.8. Keep the dialog open and preserve edits after backdrop click

**File:** `tests/edit-bug/backdrop-preserves-changes.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, confirm its row, and open it.
   - expect: The Edit bug dialog is open.
2. **Act:** Enter a distinct unsaved value, then click the dimmed backdrop outside the dialog.
   - expect: The dialog remains open.
   - expect: The unsaved value is preserved in the field.
3. **Cleanup:** Cancel and remove the fresh test bug.
   - expect: The original persisted values remain unchanged and the test-created bug is removed.

#### 1.9. Keep Save disabled when no fields have changed

**File:** `tests/edit-bug/save-disabled-no-changes.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, confirm its row, and open it.
   - expect: The dialog displays the fresh bug's saved values.
2. **Assert:** Do not change any field.
   - expect: Save remains disabled.
3. **Cleanup:** Remove the fresh test bug.
   - expect: The test-created bug is removed.

#### 1.10. Keep Save disabled when Title is blank

**File:** `tests/edit-bug/save-disabled-blank-title.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, confirm its row, and open it.
   - expect: The dialog displays the fresh bug's saved values.
2. **Act:** Clear Title while leaving the other required fields valid.
   - expect: Save is disabled.
3. **Cleanup:** Cancel and remove the fresh test bug.
   - expect: The original title remains persisted and the test-created bug is removed.

#### 1.11. Keep Save disabled when Owner is blank

**File:** `tests/edit-bug/save-disabled-blank-owner.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, confirm its row, and open it.
   - expect: The dialog displays the fresh bug's saved values.
2. **Act:** Clear Owner while leaving the other required fields valid.
   - expect: Save is disabled.
3. **Cleanup:** Cancel and remove the fresh test bug.
   - expect: The original owner remains persisted and the test-created bug is removed.

#### 1.12. Keep Save disabled when Description is blank

**File:** `tests/edit-bug/save-disabled-blank-description.spec.ts`

**Steps:**
1. **Arrange:** Log in, create a fresh bug through **New Bug**, confirm its row, and open it.
   - expect: The dialog displays the fresh bug's saved values.
2. **Act:** Clear Description while leaving the other required fields valid.
   - expect: Save is disabled.
3. **Cleanup:** Cancel and remove the fresh test bug.
   - expect: The original description remains persisted and the test-created bug is removed.

## UI Limitation

The Severity dropdown currently has only HIGH, MID, and LOW options, with no blank option. Therefore, a blank-severity Save-disabled test is not reachable through normal user interaction. Do not force an invalid DOM value to simulate it; add that case only if the product exposes a supported way to clear Severity.
