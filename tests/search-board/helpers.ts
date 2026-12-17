import type { APIRequestContext, TestInfo } from "@playwright/test";
import type { LoginPage } from "../pages/LoginPage";
import type { BoardPage } from "../pages/BoardPage";
import { expect } from "../../test/fixtures/pageObjects";

export interface SeedBug {
  id: number;
  title: string;
  severity: string;
  owner: string;
  description: string;
  state: string;
}

export function uniqueRun(testInfo: TestInfo) {
  return `${testInfo.workerIndex}-${testInfo.retry}-${Date.now()}`;
}

export async function logIn(loginPage: LoginPage, page: { waitForURL: (url: RegExp) => Promise<void> }) {
  await loginPage.goto();
  await loginPage.login("buggy", "1970beetle");
  await page.waitForURL(/\/board$/);
}

export async function createBug(
  request: APIRequestContext,
  title: string,
  options: {
    severity?: string;
    owner?: string;
    description?: string;
    state?: string;
  } = {}
): Promise<SeedBug> {
  const bug = {
    title,
    severity: options.severity ?? "MID",
    owner: options.owner ?? "buggy",
    description: options.description ?? `Seeded for search test: ${title}`,
    state: options.state ?? "open",
  };
  const response = await request.post("/api/bugs", { data: bug });
  expect(response.ok(), `Creating search test bug "${title}" should succeed`).toBe(true);
  const payload = (await response.json()) as { id: number };
  const created = { id: payload.id, ...bug };

  if (options.state && options.state.toUpperCase() === "CLOSED") {
    const updateResponse = await request.put(`/api/bugs/${payload.id}`, {
      data: {
        title: bug.title,
        severity: bug.severity,
        owner: bug.owner,
        description: bug.description,
        state: "Closed",
      },
    });
    expect(
      updateResponse.ok(),
      `Closing search test bug "${title}" should succeed`
    ).toBe(true);
    created.state = "closed";
  }

  return created;
}

export async function cleanupBugs(
  request: APIRequestContext,
  bugs: SeedBug[]
) {
  for (const bug of bugs) {
    const response = await request.delete(`/api/bugs/${bug.id}`);
    expect(response.ok(), `Cleaning up search test bug ${bug.id} should succeed`).toBe(
      true
    );
  }
}

export async function reloadBoard(boardPage: BoardPage) {
  await boardPage.reload();
}
