# BuggyBoard Title Bar — End-to-End Test Plan

## Application Overview

Coverage for the board title bar's branding and primary controls. The current suite incidentally checks that New Bug and Logout are visible in the create-modal test, but does not assert the title bar's complete content or layout.

## Test Isolation and Setup

- Each scenario logs in with a valid user and starts on `/board`.
- No bug data is required; do not modify existing bugs.

## Test Scenarios

### 1. Board Title Bar

**Seed:** Authenticated board page.

#### 1.1. Display the logo, title, and Logout control

**File:** `tests/title-bar/board-title-bar-content.spec.ts`

**Steps:**
1. **Arrange:** Log in and open `/board`.
2. **Assert:** Inspect the page header at a desktop viewport.
   - expect: The header contains the BuggyBoard logo in its rounded container.
   - expect: The `BuggyBoard` heading appears immediately beside the logo.
   - expect: The logo and title are left-aligned while Logout is right-aligned.
   - expect: A Logout button is visible in the header.
