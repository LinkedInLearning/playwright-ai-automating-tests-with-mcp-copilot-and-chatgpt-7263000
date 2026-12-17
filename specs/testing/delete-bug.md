# BuggyBoard Delete Bug — End-to-End Test Plan

## Application Overview

Focused end-to-end coverage for the delete action in a bug's Edit modal, based on `specs/features/12-delete-bug.md`. The board is at `/board`; selecting a bug opens an Edit bug modal with a Delete button. Deleting the bug closes the modal and removes its row from the board.

## Test Isolation and Setup

- Each test starts with an authenticated user on the board and creates a new bug through the **New Bug** UI before opening its edit modal or performing any delete action.
- Give each created bug a unique title (for example, `delete-target-${Date.now()}`) and valid severity, owner, and description. Use the signed-in user's default owner.
- Locate the created bug by its exact unique title; do not select or delete pre-existing board data.
- Tests run independently. Remove any fresh bugs left behind by a failed test in test cleanup.

## Test Scenarios

### 1. Delete Bug

**Seed:** Authenticated board-page setup; each test creates its own fresh bug as described below.

#### 1.1. Edit modal displays a Delete button for a fresh bug

**File:** `tests/delete-bug/delete-button-visible.spec.ts`

**Steps:**
1. **Arrange:** Start on the authenticated board, create a fresh bug with a unique title through **New Bug**, and confirm its row appears.
   - expect: The newly created bug is visible on the board.
2. **Act:** Open the row matching the exact unique title.
   - expect: An Edit bug dialog for the new bug opens.
3. **Assert:** Check the dialog's available actions.
   - expect: The dialog displays a Delete button.
4. **Cleanup:** Delete this test-created bug through its Edit modal and verify that the dialog closes and its row disappears.
   - expect: No test-created data is left behind.

#### 1.2. Deleting a fresh bug closes its modal and removes only that bug

**File:** `tests/delete-bug/delete-fresh-bug.spec.ts`

**Steps:**
1. **Arrange:** Start on the authenticated board and create two fresh bugs through **New Bug**, each with a distinct unique title. Record both titles and confirm both rows appear.
   - expect: Both test-created bugs are visible on the board.
2. **Act:** Open the edit modal for the exact target title and click **Delete**.
   - expect: The edit modal closes.
3. **Assert:** Check the board, then reload `/board` and check again.
   - expect: The target bug is absent from the board before and after reload, confirming its deletion persisted.
   - expect: The second fresh bug remains visible, confirming the action did not remove the wrong bug.
4. **Cleanup:** Delete the remaining test-created control bug and verify its row is gone.
   - expect: No test-created data is left behind.
