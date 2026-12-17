import { test, expect } from "@playwright/test";
import {
  API_BASE_URL,
  createBug,
  deleteBug,
  expectError,
  uniqueTitle,
} from "./helpers";

test("GET /api/bugs/:id retrieves an existing bug", async (
  { request },
  testInfo
) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "Get"));

  try {
    const response = await request.get(`${API_BASE_URL}/api/bugs/${bug.id}`);
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      id: bug.id,
      title: bug.title,
      severity: "MID",
      owner: "buggy",
      state: "OPEN",
    });
  } finally {
    await deleteBug(request, bug.id);
  }
});

test("GET /api/bugs/:id rejects a nonnumeric ID", async ({ request }) => {
  const response = await request.get(
    `${API_BASE_URL}/api/bugs/not-a-number`
  );
  await expectError(
    response,
    400,
    "invalid_id",
    "Bug ID must be a number."
  );
});

test("GET /api/bugs/:id uses the parsed prefix for malformed numeric IDs", async ({ request }) => {
  for (const id of ["999999999abc", "999999999.5"]) {
    const response = await request.get(`${API_BASE_URL}/api/bugs/${id}`);
    await expectError(response, 404, "not_found", "Bug not found.");
  }
});

test("GET /api/bugs/:id returns 404 for unknown numeric ID", async ({
  request,
}) => {
  const response = await request.get(
    `${API_BASE_URL}/api/bugs/999999999`
  );
  await expectError(response, 404, "not_found", "Bug not found.");
});
