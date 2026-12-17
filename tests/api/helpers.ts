import { expect, type APIRequestContext, type APIResponse, type TestInfo } from "@playwright/test";

export const API_BASE_URL = "http://localhost:3000";

export interface BugFixture {
  id: number;
  title: string;
  severity: string;
  owner: string;
  description: string;
  state: string;
}

export function uniqueTitle(testInfo: TestInfo, label: string) {
  return `API ${label} ${testInfo.workerIndex}-${testInfo.retry}-${testInfo.projectId}-${Date.now()}`;
}

export function validBug(title: string, overrides: Record<string, unknown> = {}) {
  return {
    title,
    severity: "mid",
    owner: "buggy",
    description: `Created for API test: ${title}`,
    ...overrides,
  };
}

export async function createBug(
  request: APIRequestContext,
  title: string,
  overrides: Record<string, unknown> = {}
): Promise<BugFixture> {
  const response = await request.post(`${API_BASE_URL}/api/bugs`, {
    data: validBug(title, overrides),
  });
  expect(response.status()).toBe(201);
  const bug = (await response.json()) as BugFixture;
  expect(bug.id).toBeGreaterThan(0);
  return bug;
}

export async function deleteBug(request: APIRequestContext, id: number) {
  const response = await request.delete(`${API_BASE_URL}/api/bugs/${id}`);
  expect([204, 404]).toContain(response.status());
}

export async function expectError(
  response: APIResponse,
  status: number,
  error: string,
  message: string
) {
  expect(response.status()).toBe(status);
  const body = (await response.json()) as { error: string; message: string };
  expect(body.error).toBe(error);
  expect(body.message).toBe(message);
}
