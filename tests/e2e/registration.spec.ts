import { expect, test } from "../fixtures/test";
import { createTestUser } from "../utils/api";

test("user can register a new account", async ({ signupPage, page }) => {
  const user = createTestUser();

  await signupPage.goto();
  await expect(signupPage.heading).toBeVisible();

  await signupPage.signUp(user);

  await expect(page.getByText("Signup successful")).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});
