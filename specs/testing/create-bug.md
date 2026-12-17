# BuggyBoard Create Bug — End-to-End Test Plan

## Application Overview

Focused end-to-end coverage for opening the create-bug modal, required field behavior, severity selection and styling, current-user owner default, save/persistence, and non-saving dismissal. The running app was explored at http://localhost:5173/board. Tests assume an isolated/clean bug-data state per scenario and an authenticated fixture user; the modal was observed with Title, Severity, Owner, Description, Cancel, Save, and an X Close button. Severity defaults to MID, owner defaulted to the signed-in user `buggy`, and only HIGH/MID/LOW severity options were present. Empty title and description produced an alert; empty owner produced `Owner is required.`. Backdrop click retained dialog and entered values. Escape, X, and Cancel closed the dialog. Successful LOW creation displayed a new board row after reload. The board does not display description. Severity colors observed in the modal: HIGH rgb(184, 74, 46), MID rgb(166, 124, 71), LOW rgb(74, 107, 94), each with an approximately 22% tint. The severity selector has no blank option, so a user-driven blank-severity case is not currently reachable; this is called out rather than fabricating a UI action.

## Test Scenarios

### 1. Create Bug workflow

**Seed:** `tests/seed.spec.ts`

#### 1.1. Modal exposes all create fields and defaults owner to signed-in user

**File:** `tests/create-bug/modal-fields-and-owner-default.spec.ts`

**Steps:**
  1. Use the existing authenticated board-page fixture (or run tests/seed.spec.ts using the valid first user in users.json) and start from the board with no modal open.
    - expect: The board page is displayed and the user is authenticated.
  2. Click New Bug in the title bar.
    - expect: A dialog titled Create bug opens.
    - expect: The dialog includes Title textbox, Severity combobox, Owner textbox, Description textbox, Save and Cancel buttons, and the X/Close control.
  3. Check the initial field values and severity options.
    - expect: Owner is prefilled with the signed-in fixture username (observed as `buggy`).
    - expect: Severity initially shows MID.
    - expect: Severity offers HIGH, MID, and LOW.

#### 1.2. Each severity option is selectable and uses the matching color

**File:** `tests/create-bug/severity-options-and-colors.spec.ts`

**Steps:**
  1. Open New Bug and select HIGH, MID, then LOW in the Severity dropdown, checking the selected value and computed text/background colors after each selection.
    - expect: Each choice remains selected until another is chosen.
    - expect: HIGH uses the strong terracotta color (#b84a2e / observed rgb(184, 74, 46)); MID uses amber (#a67c47 / rgb(166, 124, 71)); LOW uses muted sage (#4a6b5e / rgb(74, 107, 94)).
    - expect: Each selected severity has a matching tinted background (observed at approximately 22% opacity).
  2. Close the form using Cancel so this check does not create data.
    - expect: The dialog closes and no bug is created.

#### 1.3. Save a complete bug with default owner and verify persistence

**File:** `tests/create-bug/create-and-persist.spec.ts`

**Steps:**
  1. From an isolated clean-data state, authenticate as the fixture user, open New Bug, and record the current board bug count or IDs.
    - expect: A fresh Create bug form is shown.
  2. Enter a unique title, select LOW, leave the prefilled owner unchanged, and enter a description containing ordinary punctuation and characters such as `<` and `>`.
    - expect: The entered title and description remain intact; owner is the signed-in user; LOW is selected with sage styling.
  3. Click Save and wait for the save to complete.
    - expect: The dialog closes without validation errors.
    - expect: The new bug appears on the board with a newly assigned unique integer ID, LOW severity, the entered title, and the current-user owner.
  4. Reload http://localhost:5173/board and locate the new record by its unique title.
    - expect: The record remains present after reload, confirming persistence; its ID, severity, title, and owner are unchanged.
  5. Where the create response is available to the test, verify it contains the submitted description exactly.
    - expect: Description is stored unchanged; note that the board itself does not render description, so board-only assertions cannot verify it.

#### 1.4. Create bugs with HIGH, MID, and LOW severity choices

**File:** `tests/create-bug/create-each-severity.spec.ts`

**Steps:**
  1. In a fresh isolated state for each data row, open New Bug, enter unique valid title and description, retain the current-user owner, and select one severity (HIGH, MID, or LOW).
    - expect: The chosen severity is visibly selected and styled with its matching severity color.
  2. Save the form and inspect the new board row.
    - expect: A new record appears with the selected all-caps severity, title, and default owner; the severity badge on the board uses the matching severity color and tint.

#### 1.5. Title is required when all other fields are valid

**File:** `tests/create-bug/required-title-validation.spec.ts`

**Steps:**
  1. Open New Bug; leave Title empty, enter valid Description, retain the current-user Owner, and retain/select a valid severity.
    - expect: Only Title is blank.
  2. Click Save.
    - expect: The modal stays open; an accessible validation alert identifies Title as required; no bug is created.

#### 1.6. Description is required when all other fields are valid

**File:** `tests/create-bug/required-description-validation.spec.ts`

**Steps:**
  1. Open New Bug; enter a valid Title, leave Description empty, retain the current-user Owner, and retain/select a valid severity.
    - expect: Only Description is blank.
  2. Click Save.
    - expect: The modal stays open; an accessible validation alert identifies Description as required; no bug is created.

#### 1.7. Owner is required when cleared from its default

**File:** `tests/create-bug/required-owner-validation.spec.ts`

**Steps:**
  1. Open New Bug; enter a valid Title and Description, then clear the prefilled Owner textbox; retain/select a valid severity.
    - expect: Only Owner is blank.
  2. Click Save.
    - expect: The modal stays open; an accessible validation alert identifies Owner as required; no bug is created.

#### 1.8. Severity required validation (currently blocked from user interaction)

**File:** `tests/create-bug/required-severity-validation.spec.ts`

**Steps:**
  1. Open New Bug and inspect the Severity options; attempt to reach an empty selection using supported keyboard/UI interaction without injecting application state.
    - expect: Record whether the empty severity state is reachable. The currently observed dropdown contains only HIGH, MID, LOW and defaults to MID, with no blank option.
  2. If the product provides a supported empty state, leave only Severity blank, fill Title, Owner, and Description, then click Save. If it does not, mark this test blocked and log the unreachable state as a requirement/implementation gap; do not treat an injected DOM value as ordinary user-driven E2E behavior.
    - expect: When empty severity is reachable: modal stays open, a Severity-required message appears, and no bug is created.
    - expect: With the currently observed UI: document that independent severity-required validation cannot be exercised through the user interface until a blank-state interaction is defined.

#### 1.9. Submitting the untouched form reports missing required values

**File:** `tests/create-bug/all-required-validation.spec.ts`

**Steps:**
  1. Open New Bug and click Save without entering any values.
    - expect: The modal remains open and no bug is created.
    - expect: The observed validation alert identifies Title and Description as required; owner is prefilled and severity defaults to MID.

#### 1.10. Correcting validation errors allows a valid save

**File:** `tests/create-bug/validation-recovery.spec.ts`

**Steps:**
  1. Open New Bug and click Save with Title and Description empty.
    - expect: Required-field feedback appears and the modal remains open.
  2. Fill Title and Description with valid values, keep a valid severity and nonblank current-user owner, then click Save.
    - expect: The validation alert clears or no longer blocks submission; one new bug is saved and the modal closes.

#### 1.11. Cancel closes a populated form without creating a bug

**File:** `tests/create-bug/cancel-dismissal.spec.ts`

**Steps:**
  1. Record the baseline board IDs/count, open New Bug, and enter unsaved title/description data.
    - expect: The populated form remains open.
  2. Click Cancel and check the board against its baseline.
    - expect: The dialog closes and no bug with the draft title is present.

#### 1.12. X closes a populated form without creating a bug

**File:** `tests/create-bug/close-x-dismissal.spec.ts`

**Steps:**
  1. Record the baseline board IDs/count, open New Bug, and enter unsaved form data.
    - expect: The populated form remains open.
  2. Click the X/Close control in the dialog header and check the board.
    - expect: The dialog closes and no bug with the draft title is present.

#### 1.13. Escape closes a populated form without creating a bug

**File:** `tests/create-bug/escape-dismissal.spec.ts`

**Steps:**
  1. Record the baseline board IDs/count, open New Bug, and enter unsaved form data.
    - expect: The populated form remains open.
  2. Press Escape and check the board.
    - expect: The dialog closes and no bug with the draft title is present.

#### 1.14. Clicking the backdrop leaves the modal and values intact

**File:** `tests/create-bug/backdrop-preserves-form.spec.ts`

**Steps:**
  1. Open New Bug and enter a unique title, description, and any non-default severity.
    - expect: The form displays the draft values.
  2. Click a point on the dimmed backdrop outside the dialog.
    - expect: The modal remains open.
    - expect: All entered values, owner, and selected severity are unchanged.
    - expect: No bug is created.
