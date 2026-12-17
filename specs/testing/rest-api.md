# BuggyBoard REST API — End-to-End Test Plan

## Application Overview

This plan covers the BuggyBoard HTTP API exposed by the Express backend on `http://localhost:3000`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Verify API and database health |
| POST | `/api/login` | Authenticate a BuggyBoard user |
| GET | `/api/bugs` | List all bugs |
| GET | `/api/bugs/:id` | Retrieve one bug |
| POST | `/api/bugs` | Create a bug |
| PUT | `/api/bugs/:id` | Replace/update a bug |
| DELETE | `/api/bugs/:id` | Delete a bug |

The API uses JSON request and response bodies. Bug severity values are `high`, `mid`, or `low` in requests and are returned as `HIGH`, `MID`, or `LOW`. Bug state values are `open` or `closed` in update requests and are returned as `OPEN` or `CLOSED`.

## Test Isolation and Setup

- Start the backend and frontend through the existing Playwright `webServer` configuration or the project development command.
- Use Playwright's API request fixture for direct HTTP tests. Do not rely on browser UI state or browser authentication.
- Run API tests independently and in full parallel only when each test creates and cleans up its own bugs.
- Record the ID of every created bug and delete only that bug in `afterEach` or test cleanup. Never clean up unrelated bugs.
- Use unique titles with a run/test suffix to prevent collisions.
- Valid bug fixtures should contain all required fields:

```json
{
  "title": "API test bug <run>",
  "severity": "mid",
  "owner": "buggy",
  "description": "Created for a BuggyBoard API test."
}
```

- Read valid credentials from `users.json` rather than duplicating account data in each test. The known account fixture is `buggy` / `1970beetle`.
- Assert both status codes and response bodies. For successful creation, capture the returned ID for update, retrieval, and delete scenarios.
- Assert no validation error changes or deletes existing data.

## Test Scenarios

### 1. Health Endpoint

**File:** `tests/api/health.spec.ts`

#### 1.1. GET `/api/health` succeeds

**Arrange:** Ensure the backend is running and the SQLite database is available.

**Act:** Send `GET /api/health`.

**Assert:**
- Status is `200`.
- Response is JSON.
- Body equals or contains `ok: true`.
- `message` is `BuggyBoard API is running`.
- `database` is `connected`.

#### 1.2. Health response is an independent read

**Arrange:** A bug may or may not exist.

**Act:** Send `GET /api/health`.

**Assert:**
- The health response remains successful and does not depend on bug data.

### 2. Login Endpoint

**File:** `tests/api/login.spec.ts`

#### 2.1. Login succeeds with valid credentials

**Arrange:** Use an account from `users.json`.

**Act:** Send `POST /api/login` with valid `username` and `password`.

**Assert:**
- Status is `200`.
- Body is `{ username: "<username>" }`.

#### 2.2. Login trims surrounding username whitespace

**Arrange:** Use a valid username and password.

**Act:** Send the valid username with surrounding spaces.

**Assert:**
- Status is `200`.
- Returned username is the trimmed username.

#### 2.3. Login rejects missing credentials

**Act:** Send `POST /api/login` with no body or `{}`.

**Assert:**
- Status is `400`.
- Error is `missing_credentials`.
- Message is `Please enter your username and password.`.

#### 2.4. Login rejects a blank username

**Act:** Send a blank or whitespace-only username with a nonblank password.

**Assert:**
- Status is `400`.
- Error is `blank_username`.
- Message is `Username cannot be blank.`.

#### 2.5. Login rejects a blank password

**Act:** Send a valid username with a blank or whitespace-only password.

**Assert:**
- Status is `400`.
- Error is `blank_password`.
- Message is `Password cannot be blank.`.

#### 2.6. Login rejects invalid credentials

**Act:** Send an unknown username or a wrong password.

**Assert:**
- Status is `401`.
- Error is `invalid_credentials`.
- Message is `Invalid username or password.`.

#### 2.7. Login rejects non-string credentials

**Act:** Send numeric, boolean, array, or object values for `username` or `password`.

**Assert:**
- Status is `400` or `401` according to whether fields become blank or fail credential lookup.
- The endpoint does not return `200`.

### 3. List Bugs

**File:** `tests/api/list-bugs.spec.ts`

#### 3.1. List all bugs successfully

**Arrange:** Create at least one fresh bug.

**Act:** Send `GET /api/bugs`.

**Assert:**
- Status is `200`.
- Response is an array.
- The fresh bug appears in the array with `id`, `title`, `severity`, `owner`, `description`, and `state`.
- Fresh bug severity is uppercase.
- Fresh bug state is `OPEN`.

**Cleanup:** Delete the fresh bug only.

#### 3.2. List includes a bug after update

**Arrange:** Create and update a fresh bug to `CLOSED`.

**Act:** Send `GET /api/bugs`.

**Assert:**
- Status is `200`.
- The updated bug is listed with state `CLOSED` and updated fields.

**Cleanup:** Delete the fresh bug only.

### 4. Get One Bug

**File:** `tests/api/get-bug.spec.ts`

#### 4.1. Get an existing bug

**Arrange:** Create a fresh bug.

**Act:** Send `GET /api/bugs/<id>`.

**Assert:**
- Status is `200`.
- Returned body matches the created bug fields and ID.
- `severity` is uppercase.
- `state` is `OPEN`.

**Cleanup:** Delete the fresh bug.

#### 4.2. Get rejects a nonnumeric ID

**Act:** Send `GET /api/bugs/not-a-number`.

**Assert:**
- Status is `400`.
- Error is `invalid_id`.
- Message is `Bug ID must be a number.`.

#### 4.3. Get rejects a malformed numeric ID

**Act:** Send IDs such as `12abc`, `1.5`, or an empty-looking ID.

**Assert:**
- The endpoint rejects malformed IDs with `400` and `invalid_id`.
- It does not resolve a valid bug prefix from an otherwise malformed ID.

#### 4.4. Get returns 404 for an unknown numeric ID

**Act:** Send `GET /api/bugs/999999999`.

**Assert:**
- Status is `404`.
- Error is `not_found`.
- Message is `Bug not found.`.

### 5. Create Bug

**File:** `tests/api/create-bug.spec.ts`

#### 5.1. Create an Open bug successfully

**Arrange:** Build a valid bug fixture with a unique title.

**Act:** Send `POST /api/bugs`.

**Assert:**
- Status is `201`.
- Returned ID is an integer.
- Returned title is trimmed.
- Severity is normalized to uppercase.
- State is `OPEN`.
- Owner and description match the request.

**Verify:** Send `GET /api/bugs/<id>` and confirm the bug was persisted.

**Cleanup:** Delete the created bug.

#### 5.2. Create accepts uppercase severity

**Act:** Create a valid bug with severity `HIGH`.

**Assert:**
- Status is `201`.
- Returned severity is `HIGH`.

**Cleanup:** Delete the created bug.

#### 5.3. Create rejects a blank title

**Act:** Send a valid bug payload with `title: ""` or whitespace.

**Assert:**
- Status is `400`.
- Error is `blank_title`.
- Message is `Title is required.`.

#### 5.4. Create rejects missing title

**Act:** Send a valid payload without `title`.

**Assert:**
- Status is `400`.
- Error is `blank_title`.
- Message is `Title is required.`.

#### 5.5. Create rejects blank or missing severity

**Act:** Send separate payloads with blank/whitespace severity and no severity.

**Assert:**
- Status is `400`.
- Error is `blank_severity`.
- Message is `Severity is required (high, mid, or low).`.

#### 5.6. Create rejects invalid severity

**Act:** Send valid fields with `severity: "critical"`.

**Assert:**
- Status is `400`.
- Error is `blank_severity`.
- Message is `Severity is required (high, mid, or low).`.

#### 5.7. Create rejects a blank or missing owner

**Act:** Send separate payloads with blank/whitespace owner and no owner.

**Assert:**
- Status is `400`.
- Error is `blank_owner`.
- Message is `Owner is required.`.

#### 5.8. Create rejects a blank or missing description

**Act:** Send separate payloads with blank/whitespace description and no description.

**Assert:**
- Status is `400`.
- Error is `blank_description`.
- Message is `Description is required.`.

#### 5.9. Create rejects extra unsupported fields without storing them

**Act:** Create a valid bug containing an extra field such as `state: "closed"` or `unexpected: "value"`.

**Assert:**
- Status is `201`.
- Returned state is `OPEN`.
- Returned body does not include the unsupported `unexpected` field.

**Cleanup:** Delete the created bug.

### 6. Update Bug

**File:** `tests/api/update-bug.spec.ts`

#### 6.1. Update an existing bug successfully

**Arrange:** Create a fresh Open bug.

**Act:** Send `PUT /api/bugs/<id>` with valid changed title, severity, owner, description, and state.

**Assert:**
- Status is `200`.
- Response ID matches the existing bug.
- Title, owner, and description are trimmed and updated.
- Severity is normalized to uppercase.
- State is normalized to uppercase.

**Verify:** Retrieve the bug and confirm persisted values.

**Cleanup:** Delete the fresh bug.

#### 6.2. Update can change state from Open to Closed

**Arrange:** Create a fresh Open bug.

**Act:** Send a valid update with `state: "closed"`.

**Assert:**
- Status is `200`.
- Returned state is `CLOSED`.

**Cleanup:** Delete the fresh bug.

#### 6.3. Update accepts uppercase state

**Arrange:** Create a fresh bug.

**Act:** Send a valid update with `state: "CLOSED"`.

**Assert:**
- Status is `200`.
- Returned state is `CLOSED`.

**Cleanup:** Delete the fresh bug.

#### 6.4. Update rejects a nonnumeric ID

**Act:** Send `PUT /api/bugs/not-a-number` with a valid body.

**Assert:**
- Status is `400`.
- Error is `invalid_id`.
- Message is `Bug ID must be a number.`.

#### 6.5. Update rejects a malformed numeric ID

**Act:** Send malformed IDs such as `12abc` or `1.5` with a valid body.

**Assert:**
- Status is `400` and `invalid_id`.
- The endpoint does not update a bug prefix.

#### 6.6. Update returns 404 for an unknown numeric ID

**Act:** Send a valid update body to `PUT /api/bugs/999999999`.

**Assert:**
- Status is `404`.
- Error is `not_found`.
- Message is `Bug not found.`.

#### 6.7. Update rejects a blank title

**Arrange:** Create a fresh bug.

**Act:** Send a valid update body with a blank or whitespace-only title.

**Assert:**
- Status is `400`.
- Error is `blank_title`.
- Message is `Title is required.`.

**Verify:** Retrieve the bug and confirm the original title remains unchanged.

**Cleanup:** Delete the fresh bug.

#### 6.8. Update rejects blank or missing severity

**Act:** Send separate valid bodies with blank/missing severity.

**Assert:**
- Status is `400`.
- Error is `blank_severity`.
- Message is `Severity is required (high, mid, or low).`.

#### 6.9. Update rejects invalid severity

**Act:** Send `severity: "critical"` with otherwise valid fields.

**Assert:**
- Status is `400`.
- Error is `blank_severity`.
- Message is `Severity is required (high, mid, or low).`.

#### 6.10. Update rejects blank or missing owner

**Act:** Send separate valid bodies with blank/missing owner.

**Assert:**
- Status is `400`.
- Error is `blank_owner`.
- Message is `Owner is required.`.

#### 6.11. Update rejects blank or missing description

**Act:** Send separate valid bodies with blank/missing description.

**Assert:**
- Status is `400`.
- Error is `blank_description`.
- Message is `Description is required.`.

#### 6.12. Update rejects blank or invalid state

**Act:** Send separate update bodies with blank, missing, or unsupported state values.

**Assert:**
- Status is `400`.
- Error is `invalid_state`.
- Message is `State must be Open or Closed.`.

**Verify:** Retrieve the bug and confirm the original state remains unchanged.

#### 6.13. Update validation is atomic

**Arrange:** Create a fresh bug and capture its original values.

**Act:** Submit a valid title change with one invalid required field.

**Assert:**
- Status is `400`.
- The entire bug remains unchanged after retrieval.

**Cleanup:** Delete the fresh bug.

### 7. Delete Bug

**File:** `tests/api/delete-bug.spec.ts`

#### 7.1. Delete an existing bug successfully

**Arrange:** Create a fresh bug.

**Act:** Send `DELETE /api/bugs/<id>`.

**Assert:**
- Status is `204`.
- Response body is empty.

**Verify:** `GET /api/bugs/<id>` returns `404` with `not_found`.

#### 7.2. Delete rejects a nonnumeric ID

**Act:** Send `DELETE /api/bugs/not-a-number`.

**Assert:**
- Status is `400`.
- Error is `invalid_id`.
- Message is `Bug ID must be a number.`.

#### 7.3. Delete rejects malformed numeric IDs

**Act:** Send IDs such as `12abc` or `1.5`.

**Assert:**
- Status is `400` and `invalid_id`.
- The endpoint does not delete a valid bug prefix.

#### 7.4. Delete returns 404 for an unknown numeric ID

**Act:** Send `DELETE /api/bugs/999999999`.

**Assert:**
- Status is `404`.
- Error is `not_found`.
- Message is `Bug not found.`.

#### 7.5. Repeated delete is 404

**Arrange:** Create and successfully delete one fresh bug.

**Act:** Send `DELETE` for the same ID again.

**Assert:**
- Status is `404`.
- Error is `not_found`.
- Message is `Bug not found.`.

## Cross-Endpoint and Response Contract Coverage

These checks should be included where applicable across the API suites:

- Successful JSON requests use `Content-Type: application/json`.
- JSON success responses use the expected status and shape.
- `Content-Length`/empty body is not required by the bug-delete assertion beyond a genuinely empty `204` body.
- Each error response has both `error` and `message` fields.
- Validation errors do not create or modify bugs.
- Numeric bug IDs are positive integers.
- Create defaults state to `OPEN`.
- Update preserves only valid, complete field values and does not partially update on validation failure.
- Cleanup is isolated to scenario-created bug IDs.

## Known Implementation Risks to Validate

- The route handlers use `parseInt`, so malformed numeric strings must be strictly verified rather than assumed to be rejected.
- The login endpoint distinguishes blank username/password/missing credentials; tests must preserve each exact response code.
- Create and update combine `BLANK_SEVERITY` and `INVALID_SEVERITY` into one HTTP error shape.
- Create ignores request `state`; state must be set through `PUT`.
- An unknown numeric ID, rather than an invalid ID format, is the 404 case.
