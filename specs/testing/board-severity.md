# BuggyBoard Board Severity — End-to-End Test Plan

## Application Overview

Coverage for color-coded severity badges on the board. The edit-modal suite tests severity text colors, but no test currently asserts board badge colors, tints, or the shared CSS tokens.

## Test Isolation and Setup

- Log in and create fresh Open bugs through **New Bug**, one each with HIGH, MID, and LOW severity.
- Capture the created IDs from the UI save responses and remove only those bugs in `afterEach`.
- Match each badge to its exact fresh title/row so unrelated board data cannot affect the assertions.

## Test Scenarios

### 1. Board Severity

**Seed:** Authenticated board page with three fresh severity fixtures.

#### 1.1. Display each severity using its design-system color and tint

**File:** `tests/board-severity/severity-badge-colors.spec.ts`

**Steps:**
1. **Arrange:** Create one fresh bug per severity and locate each exact row.
   - expect: The three rows display HIGH, MID, and LOW in all caps.
2. **Assert:** Check each badge's computed text color, background tint, and corresponding CSS custom property.
   - expect: HIGH uses `--color-severity-high` (`#b84a2e`).
   - expect: MID uses `--color-severity-mid` (`#a67c47`).
   - expect: LOW uses `--color-severity-low` (`#4a6b5e`).
   - expect: Each badge has a tinted background derived from its matching severity color, and the three levels are visually distinct.
3. **Cleanup:** Delete only the three fresh bugs by their captured IDs.
   - expect: No test-created data remains.
