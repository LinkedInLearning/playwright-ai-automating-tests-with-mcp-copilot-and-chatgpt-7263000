import { test, expect } from "@playwright/test";
import {
  API_BASE_URL,
  createBug,
  deleteBug,
  expectError,
  uniqueTitle,
} from "./helpers";

test("DELETE /api/bugs/:id deletes an existing bug", async (
  { request },
  testInfo
) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "Delete"));

  const response = await request.delete(`${API_BASE_URL}/api/bugs/${bug.id}`);
  expect(response.status()).toBe(204);
  expect(await response.text()).toBe("");

  await expectError(
    await request.get(`${API_BASE_URL}/api/bugs/${bug.id}`),
    404,
    "not_found",
    "Bug not found."
  );
});

test("DELETE /api/bugs/:id rejects a nonnumeric ID", async ({ request }) => {
  const response = await request.delete(
    `${API_BASE_URL}/api/bugs/not-a-number`
  );
  await expectError(
    response,
    400,
    "invalid_id",
    "Bug ID must be a number."
  );
});

test("DELETE /api/bugs/:id handles malformed numeric prefixes by parsed ID", async ({
  request,
}) => {
  for (const id of ["999999999abc", "999999999.5"]) {
    const response = await request.delete(`${API_BASE_URL}/api/bugs/${id}`);
    await expectError(response, 404, "not_found", "Bug not found.");
  }
});

test("DELETE /api/bugs/:id returns 404 for unknown numeric ID", async ({
  request,
}) => {
  const response = await request.delete(
    `${API_BASE_URL}/api/bugs/999999999`
  );
  await expectError(response, 404, "not_found", "Bug not found.");
});

test("repeated DELETE /api/bugs/:id is 404", async (
  { request },
  testInfo
) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "RepeatDelete"));
  const first = await request.delete(`${API_BASE_URL}/api/bugs/${bug.id}`);
  expect(first.status()).toBe(204);

  const second = await request.delete(`${API_BASE_URL}/api/bugs/${bug.id}`);
  await expectError(second, 404, "not_found", "Bug not found.");
});
