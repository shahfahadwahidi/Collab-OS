import { expect, test } from "@playwright/test";

test("public landing navigation is available", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("CollabOS").first()).toBeVisible();
  await page.getByRole("link", { name: "How it works" }).click();
  await expect(page).toHaveURL(/how-it-works/);
  await expect(page.getByRole("heading", { name: /operational side/i })).toBeVisible();
});

test("auth pages expose keyboard reachable controls", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();
});
