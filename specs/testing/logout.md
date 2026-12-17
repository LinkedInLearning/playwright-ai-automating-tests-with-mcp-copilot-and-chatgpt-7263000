# BuggyBoard Logout — End-to-End Test Plan

## Application Overview

Coverage for ending an authenticated session and preventing protected board content from reappearing after logout. No logout scenario is currently automated.

## Test Isolation and Setup

- Each scenario logs in with the first valid user in `users.json`.
- Use a fresh browser context per scenario.
- Do not modify or delete existing bug data.

## Test Scenarios

### 1. Logout

**Seed:** Authenticated board page.

#### 1.1. Log out and clear the stored user

**File:** `tests/logout/logout-clears-session.spec.ts`

**Steps:**
1. **Arrange:** Log in and verify `/board` is displayed.
2. **Act:** Click Logout.
   - expect: The browser navigates to `/login`.
   - expect: The stored `buggyboard_user` entry is removed.
   - expect: The login form is displayed.

#### 1.2. Redirect a logged-out user away from the board

**File:** `tests/logout/logged-out-board-redirect.spec.ts`

**Steps:**
1. **Arrange:** Log in and then click Logout.
2. **Act:** Navigate directly to `/board`.
   - expect: The browser is redirected to `/login`.
   - expect: Board content is not visible.

#### 1.3. Browser Back does not restore the logged-out session

**File:** `tests/logout/browser-back-after-logout.spec.ts`

**Steps:**
1. **Arrange:** Log in, visit the board, then click Logout.
   - expect: The login page is displayed.
2. **Act:** Use the browser Back button.
   - expect: The user remains unauthenticated.
   - expect: If a protected URL is revisited, it redirects to `/login` instead of displaying the board.
