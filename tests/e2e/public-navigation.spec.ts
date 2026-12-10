import { expect, test } from "@playwright/test";

test("public landing navigation is available", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("CollabOS").first()).toBeVisible();
  await page.getByRole("link", { name: "View workspace" }).click();
  await expect(page).toHaveURL(/dashboard/);
});

test("auth pages expose keyboard reachable controls", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: /sign in to demo/i })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();
});
