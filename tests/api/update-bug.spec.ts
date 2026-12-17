import { test, expect } from "@playwright/test";
import {
  API_BASE_URL,
  createBug,
  deleteBug,
  expectError,
  uniqueTitle,
  validBug,
} from "./helpers";

test("PUT /api/bugs/:id updates and persists valid fields", async (
  { request },
  testInfo
) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "Update"));
  const updatedTitle = uniqueTitle(testInfo, "UpdateResult");

  try {
    const response = await request.put(`${API_BASE_URL}/api/bugs/${bug.id}`, {
      data: {
        title: `  ${updatedTitle}  `,
        severity: "low",
        owner: "  vanny  ",
        description: "  Updated API description.  ",
        state: "closed",
      },
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      id: bug.id,
      title: updatedTitle,
      severity: "LOW",
      owner: "vanny",
      description: "Updated API description.",
      state: "CLOSED",
    });

    const retrieved = await request.get(`${API_BASE_URL}/api/bugs/${bug.id}`);
    expect(retrieved.status()).toBe(200);
    expect(await retrieved.json()).toMatchObject({
      title: updatedTitle,
      severity: "LOW",
      owner: "vanny",
      description: "Updated API description.",
      state: "CLOSED",
    });
  } finally {
    await deleteBug(request, bug.id);
  }
});

test("PUT /api/bugs/:id changes state Open to Closed", async (
  { request },
  testInfo
) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "Close"));

  try {
    const response = await request.put(`${API_BASE_URL}/api/bugs/${bug.id}`, {
      data: {
        ...validBug(bug.title),
        state: "closed",
      },
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id: bug.id, state: "CLOSED" });
  } finally {
    await deleteBug(request, bug.id);
  }
});

test("PUT /api/bugs/:id accepts uppercase state", async (
  { request },
  testInfo
) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "UpperState"));

  try {
    const response = await request.put(`${API_BASE_URL}/api/bugs/${bug.id}`, {
      data: { ...validBug(bug.title), state: "CLOSED" },
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ state: "CLOSED" });
  } finally {
    await deleteBug(request, bug.id);
  }
});

test("PUT /api/bugs/:id rejects nonnumeric IDs and handles numeric prefixes", async ({ request }) => {
  const body = validBug("Invalid ID update", { state: "open" });

  const nonnumeric = await request.put(
    `${API_BASE_URL}/api/bugs/not-a-number`,
    { data: body }
  );
  await expectError(
    nonnumeric,
    400,
    "invalid_id",
    "Bug ID must be a number."
  );

  for (const id of ["999999999abc", "999999999.5"]) {
    const response = await request.put(`${API_BASE_URL}/api/bugs/${id}`, {
      data: body,
    });
    await expectError(response, 404, "not_found", "Bug not found.");
  }
});

test("PUT /api/bugs/:id returns 404 for unknown numeric ID", async ({
  request,
}) => {
  const response = await request.put(
    `${API_BASE_URL}/api/bugs/999999999`,
    { data: validBug("Unknown update", { state: "open" }) }
  );
  await expectError(response, 404, "not_found", "Bug not found.");
});

test("PUT validation rejects blank fields without changing the bug", async (
  { request },
  testInfo
) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "UpdateValidation"));

  try {
    const invalidUpdates = [
      { field: "title", value: "   ", error: "blank_title", message: "Title is required." },
      { field: "severity", value: "", error: "blank_severity", message: "Severity is required (high, mid, or low)." },
      { field: "owner", value: "", error: "blank_owner", message: "Owner is required." },
      { field: "description", value: "", error: "blank_description", message: "Description is required." },
      { field: "state", value: "pending", error: "invalid_state", message: "State must be Open or Closed." },
    ];

    for (const invalid of invalidUpdates) {
      const body = {
        title: bug.title,
        severity: "mid",
        owner: bug.owner,
        description: bug.description,
        state: "open",
        [invalid.field]: invalid.value,
      };
      const response = await request.put(
        `${API_BASE_URL}/api/bugs/${bug.id}`,
        { data: body }
      );
      await expectError(
        response,
        400,
        invalid.error,
        invalid.message
      );
    }

    const retrieved = await request.get(`${API_BASE_URL}/api/bugs/${bug.id}`);
    expect(await retrieved.json()).toMatchObject({
      id: bug.id,
      title: bug.title,
      severity: "MID",
      owner: "buggy",
      description: bug.description,
      state: "OPEN",
    });
  } finally {
    await deleteBug(request, bug.id);
  }
});

test("PUT rejects missing severity, owner, description, and state", async (
  { request },
  testInfo
) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "UpdateMissing"));

  try {
    const missingCases = [
      { body: { title: bug.title, owner: "buggy", description: bug.description, state: "open" }, error: "blank_severity", message: "Severity is required (high, mid, or low)." },
      { body: { title: bug.title, severity: "mid", description: bug.description, state: "open" }, error: "blank_owner", message: "Owner is required." },
      { body: { title: bug.title, severity: "mid", owner: "buggy", state: "open" }, error: "blank_description", message: "Description is required." },
      { body: { title: bug.title, severity: "mid", owner: "buggy", description: bug.description }, error: "invalid_state", message: "State must be Open or Closed." },
    ];

    for (const missing of missingCases) {
      const response = await request.put(
        `${API_BASE_URL}/api/bugs/${bug.id}`,
        { data: missing.body }
      );
      await expectError(response, 400, missing.error, missing.message);
    }
  } finally {
    await deleteBug(request, bug.id);
  }
});

test("PUT update is atomic when one field is invalid", async (
  { request },
  testInfo
) => {
  const bug = await createBug(request, uniqueTitle(testInfo, "Atomic"));

  try {
    const response = await request.put(`${API_BASE_URL}/api/bugs/${bug.id}`, {
      data: {
        title: "This valid title change must not persist",
        severity: "critical",
        owner: "changed-owner",
        description: "Changed description.",
        state: "closed",
      },
    });
    await expectError(
      response,
      400,
      "blank_severity",
      "Severity is required (high, mid, or low)."
    );

    const retrieved = await request.get(`${API_BASE_URL}/api/bugs/${bug.id}`);
    expect(await retrieved.json()).toMatchObject({
      id: bug.id,
      title: bug.title,
      severity: "MID",
      owner: "buggy",
      description: bug.description,
      state: "OPEN",
    });
  } finally {
    await deleteBug(request, bug.id);
  }
});
