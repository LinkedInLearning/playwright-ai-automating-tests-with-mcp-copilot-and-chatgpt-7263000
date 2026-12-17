import { test, expect } from "@playwright/test";
import users from "../../users.json" with { type: "json" };
import { API_BASE_URL, expectError } from "./helpers";

test("login succeeds with valid credentials", async ({ request }) => {
  const user = users[0];
  const response = await request.post(`${API_BASE_URL}/api/login`, {
    data: { username: user.username, password: user.password },
  });

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ username: user.username });
});

test("login trims surrounding username whitespace", async ({ request }) => {
  const user = users[0];
  const response = await request.post(`${API_BASE_URL}/api/login`, {
    data: { username: `  ${user.username}  `, password: user.password },
  });

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ username: user.username });
});

test("login rejects missing credentials", async ({ request }) => {
  const response = await request.post(`${API_BASE_URL}/api/login`, { data: {} });

  await expectError(
    response,
    400,
    "missing_credentials",
    "Please enter your username and password."
  );
});

test("login rejects blank username", async ({ request }) => {
  const response = await request.post(`${API_BASE_URL}/api/login`, {
    data: { username: "   ", password: "1970beetle" },
  });

  await expectError(
    response,
    400,
    "blank_username",
    "Username cannot be blank."
  );
});

test("login rejects blank password", async ({ request }) => {
  const response = await request.post(`${API_BASE_URL}/api/login`, {
    data: { username: "buggy", password: "" },
  });

  await expectError(
    response,
    400,
    "blank_password",
    "Password cannot be blank."
  );
});

test("login rejects invalid credentials", async ({ request }) => {
  const response = await request.post(`${API_BASE_URL}/api/login`, {
    data: { username: "unknown-user", password: "wrong-password" },
  });

  await expectError(
    response,
    401,
    "invalid_credentials",
    "Invalid username or password."
  );
});

test("login rejects non-string credentials", async ({ request }) => {
  const numericUsername = await request.post(`${API_BASE_URL}/api/login`, {
    data: { username: 123, password: "1970beetle" },
  });
  expect(numericUsername.status()).toBe(500);

  const booleanPassword = await request.post(`${API_BASE_URL}/api/login`, {
    data: { username: "buggy", password: false },
  });
  expect(booleanPassword.status()).toBe(401);
});
