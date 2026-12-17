import { test, expect } from "@playwright/test";
import {
  API_BASE_URL,
  deleteBug,
  expectError,
  uniqueTitle,
  validBug,
} from "./helpers";

test("POST /api/bugs creates and persists an Open bug", async (
  { request },
  testInfo
) => {
  const title = `  ${uniqueTitle(testInfo, "Create")}  `;
  const response = await request.post(`${API_BASE_URL}/api/bugs`, {
    data: validBug(title),
  });

  expect(response.status()).toBe(201);
  const bug = (await response.json()) as {
    id: number;
    title: string;
    severity: string;
    owner: string;
    description: string;
    state: string;
  };
  expect(Number.isInteger(bug.id)).toBe(true);
  expect(bug.id).toBeGreaterThan(0);
  expect(bug.title).toBe(title.trim());
  expect(bug.severity).toBe("MID");
  expect(bug.state).toBe("OPEN");

  try {
    const retrieved = await request.get(`${API_BASE_URL}/api/bugs/${bug.id}`);
    expect(retrieved.status()).toBe(200);
    expect(await retrieved.json()).toMatchObject({
      id: bug.id,
      title: title.trim(),
      severity: "MID",
      owner: "buggy",
      state: "OPEN",
    });
  } finally {
    await deleteBug(request, bug.id);
  }
});

test("POST /api/bugs accepts uppercase severity", async (
  { request },
  testInfo
) => {
  const title = uniqueTitle(testInfo, "CreateUpperSeverity");
  const response = await request.post(`${API_BASE_URL}/api/bugs`, {
    data: validBug(title, { severity: "HIGH" }),
  });

  expect(response.status()).toBe(201);
  const bug = (await response.json()) as { id: number; severity: string };
  expect(bug.severity).toBe("HIGH");
  await deleteBug(request, bug.id);
});

test("POST /api/bugs rejects blank or missing title", async ({ request }) => {
  for (const payload of [
    validBug("unused", { title: "   " }),
    { severity: "mid", owner: "buggy", description: "Missing title." },
  ]) {
    const response = await request.post(`${API_BASE_URL}/api/bugs`, { data: payload });
    await expectError(response, 400, "blank_title", "Title is required.");
  }
});

test("POST /api/bugs rejects blank, missing, or invalid severity", async ({
  request,
}) => {
  for (const severity of ["", "   ", undefined, "critical"]) {
    const payload = validBug("Invalid severity API test", {
      severity,
    });
    if (severity === undefined) delete (payload as Record<string, unknown>).severity;
    const response = await request.post(`${API_BASE_URL}/api/bugs`, { data: payload });
    await expectError(
      response,
      400,
      "blank_severity",
      "Severity is required (high, mid, or low)."
    );
  }
});

test("POST /api/bugs rejects blank or missing owner", async ({ request }) => {
  for (const owner of ["", "   ", undefined]) {
    const payload = validBug("Invalid owner API test", { owner });
    if (owner === undefined) delete (payload as Record<string, unknown>).owner;
    const response = await request.post(`${API_BASE_URL}/api/bugs`, { data: payload });
    await expectError(response, 400, "blank_owner", "Owner is required.");
  }
});

test("POST /api/bugs rejects blank or missing description", async ({
  request,
}) => {
  for (const description of ["", "   ", undefined]) {
    const payload = validBug("Invalid description API test", { description });
    if (description === undefined) {
      delete (payload as Record<string, unknown>).description;
    }
    const response = await request.post(`${API_BASE_URL}/api/bugs`, { data: payload });
    await expectError(
      response,
      400,
      "blank_description",
      "Description is required."
    );
  }
});

test("POST /api/bugs ignores unsupported fields and defaults to Open", async (
  { request },
  testInfo
) => {
  const title = uniqueTitle(testInfo, "CreateExtraFields");
  const response = await request.post(`${API_BASE_URL}/api/bugs`, {
    data: {
      ...validBug(title),
      state: "closed",
      unexpected: "value",
    },
  });

  expect(response.status()).toBe(201);
  const bug = (await response.json()) as Record<string, unknown>;
  expect(bug.state).toBe("OPEN");
  expect(bug).not.toHaveProperty("unexpected");
  await deleteBug(request, bug.id as number);
});
