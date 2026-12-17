import { test, expect } from "@playwright/test";
import { API_BASE_URL } from "./helpers";

test("GET /api/health reports API and database health", async ({ request }) => {
  const response = await request.get(`${API_BASE_URL}/api/health`);

  expect(response.status()).toBe(200);
  await expect(response.headers()).not.toBeNull();
  expect(await response.json()).toEqual({
    ok: true,
    message: "BuggyBoard API is running",
    database: "connected",
  });
});

test("health remains independent of bug data", async ({ request }) => {
  const before = await request.get(`${API_BASE_URL}/api/health`);
  const bugs = await request.get(`${API_BASE_URL}/api/bugs`);
  const after = await request.get(`${API_BASE_URL}/api/health`);

  expect(before.status()).toBe(200);
  expect(bugs.status()).toBe(200);
  expect(after.status()).toBe(200);
  expect((await after.json()).ok).toBe(true);
});
