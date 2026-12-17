# BuggyBoard Login — End-to-End Test Plan

## Application Overview

Coverage for the login page, credential validation, keyboard submission, protected-route behavior, and persisted authentication. The existing `tests/seed.spec.ts` covers only a successful login using the first user in `users.json`.

## Test Isolation and Setup

- Each scenario starts in a fresh unauthenticated browser context at `/login`.
- Use the first valid account in `users.json`; do not hardcode a different account.
- Tests that create a valid session should use a new context per test so stored auth cannot leak between scenarios.

## Test Scenarios

### 1. Login

**Seed:** Unauthenticated `/login` page.

#### 1.1. Display the login form

**File:** `tests/login/login-form.spec.ts`

**Steps:**
1. **Arrange:** Navigate to `/login` without an authenticated session.
   - expect: The BuggyBoard login page is displayed.
2. **Assert:** Inspect the form.
   - expect: Username and Password fields and a Login button are visible.
   - expect: The password field uses password masking.

#### 1.2. Log in with valid credentials

**File:** `tests/login/valid-credentials.spec.ts`

**Steps:**
1. **Arrange:** Open `/login` and read valid credentials from `users.json`.
2. **Act:** Enter the credentials and click Login.
   - expect: The browser navigates to `/board`.
   - expect: The authenticated board and Logout button are visible.

#### 1.3. Submit from the Username field with Enter

**File:** `tests/login/enter-from-username.spec.ts`

**Steps:**
1. **Arrange:** Open `/login` and fill valid username and password values.
2. **Act:** Focus Username and press Enter.
   - expect: Login succeeds and the browser navigates to `/board`, as when clicking Login.

#### 1.4. Submit from the Password field with Enter

**File:** `tests/login/enter-from-password.spec.ts`

**Steps:**
1. **Arrange:** Open `/login` and fill valid credentials.
2. **Act:** Focus Password and press Enter.
   - expect: Login succeeds and the browser navigates to `/board`.

#### 1.5. Reject an invalid username

**File:** `tests/login/invalid-username.spec.ts`

**Steps:**
1. **Arrange:** Open `/login`.
2. **Act:** Enter a username that is not in `users.json`, enter a nonblank password, and click Login.
   - expect: The user remains on `/login`.
   - expect: A generic `Invalid username or password.` alert is displayed.

#### 1.6. Reject an invalid password

**File:** `tests/login/invalid-password.spec.ts`

**Steps:**
1. **Arrange:** Open `/login`.
2. **Act:** Enter a valid username and an incorrect nonblank password, then click Login.
   - expect: The user remains on `/login`.
   - expect: The same generic invalid-credentials alert is displayed.

#### 1.7. Report a blank Username

**File:** `tests/login/blank-username.spec.ts`

**Steps:**
1. **Arrange:** Open `/login`.
2. **Act:** Leave Username blank, enter a password, and click Login.
   - expect: The user remains on `/login`.
   - expect: The alert says `Username cannot be blank.`

#### 1.8. Report a blank Password

**File:** `tests/login/blank-password.spec.ts`

**Steps:**
1. **Arrange:** Open `/login`.
2. **Act:** Enter a valid username, leave Password blank, and click Login.
   - expect: The user remains on `/login`.
   - expect: The alert says `Password cannot be blank.`

#### 1.9. Report both credentials blank

**File:** `tests/login/blank-credentials.spec.ts`

**Steps:**
1. **Arrange:** Open `/login` with both fields blank.
2. **Act:** Click Login.
   - expect: The user remains on `/login`.
   - expect: The alert says `Please enter your username and password.`

#### 1.10. Trim whitespace from a valid Username

**File:** `tests/login/trimmed-username.spec.ts`

**Steps:**
1. **Arrange:** Open `/login` and read a valid account from `users.json`.
2. **Act:** Enter the username with leading and trailing spaces, enter its correct password, and submit.
   - expect: Login succeeds and `/board` is displayed.
   - expect: The `buggyboard_user` local-storage value contains the trimmed username.

#### 1.11. Redirect an unauthenticated user from a protected route

**File:** `tests/login/protected-route-redirect.spec.ts`

**Steps:**
1. **Arrange:** Start without an authenticated session.
2. **Act:** Navigate directly to `/board`.
   - expect: The browser is redirected to `/login`.

#### 1.12. Preserve and route an authenticated session

**File:** `tests/login/authenticated-session-routing.spec.ts`

**Steps:**
1. **Arrange:** Log in with valid credentials.
2. **Act:** Reload `/board`, then navigate to `/login`.
   - expect: Reload keeps the user authenticated on `/board`.
   - expect: An authenticated visit to `/login` redirects back to `/board`.
