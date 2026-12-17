import { test, expect } from "../test/fixtures/pageObjects";
import users from "../users.json" with { type: "json" };

test("user can log in", { tag: "@seed" }, async ({ page, loginPage }) => {
  const user = users[0];

  await loginPage.goto();
  await loginPage.login(user.username, user.password);

  await expect(page).toHaveURL(/\/board$/);
});
