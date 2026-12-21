import { expect, test } from "../fixtures/test";

test("user can log out", async ({ loginPage, navbar, productsPage, testUser, page }) => {
  await loginPage.goto();
  await loginPage.login(testUser.email, testUser.password);
  await expect(productsPage.heading).toBeVisible();

  await navbar.logout();

  await expect(page).toHaveURL(/\/login$/);
  await expect(loginPage.heading).toBeVisible();
  await expect(navbar.loginLink).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("token"))).toBeNull();
});
