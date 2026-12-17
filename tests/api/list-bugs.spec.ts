import { test, expect } from "@playwright/test";
import {
  API_BASE_URL,
  createBug,
  deleteBug,
  uniqueTitle,
} from "./helpers";

test("GET /api/bugs lists a fresh bug", async ({ request }, testInfo) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "List"));

  try {
    const response = await request.get(`${API_BASE_URL}/api/bugs`);
    expect(response.status()).toBe(200);
    const bugs = (await response.json()) as unknown[];
    expect(Array.isArray(bugs)).toBe(true);
    const listed = bugs.find((item) => (item as { id: number }).id === bug.id);
    expect(listed).toMatchObject({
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

test("GET /api/bugs includes updated fields and closed state", async (
  { request },
  testInfo
) => {
  const original = await createBug(request, uniqueTitle(testInfo, "ListClosed"));

  try {
    const updatedTitle = uniqueTitle(testInfo, "ListClosedUpdated");
    const update = await request.put(
      `${API_BASE_URL}/api/bugs/${original.id}`,
      {
        data: {
          title: updatedTitle,
          severity: "high",
          owner: "vanny",
          description: "Updated by list API test.",
          state: "closed",
        },
      }
    );
    expect(update.status()).toBe(200);

    const response = await request.get(`${API_BASE_URL}/api/bugs`);
    expect(response.status()).toBe(200);
    const bugs = (await response.json()) as Array<Record<string, unknown>>;
    expect(bugs.find((bug) => bug.id === original.id)).toMatchObject({
      id: original.id,
      title: updatedTitle,
      severity: "HIGH",
      owner: "vanny",
      description: "Updated by list API test.",
      state: "CLOSED",
    });
  } finally {
    await deleteBug(request, original.id);
  }
});
