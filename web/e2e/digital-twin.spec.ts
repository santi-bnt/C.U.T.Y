import { expect, test } from "@playwright/test";

test("digital twin answers and drives the simulated robot state", async ({
  page,
}) => {
  await page.goto("/#digital-twin");
  const section = page.locator("#digital-twin");
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole("heading", { level: 2 })).toContainText(
    "Talk to C.U.T.Y.",
  );
  await expect(section.locator(".twin-stage canvas")).toHaveCount(1, {
    timeout: 30_000,
  });
  await section.locator(".twin-toggle").click();
  const input = section.getByLabel("Message for C.U.T.Y");
  await input.fill("hello, what can you do?");
  await input.press("Enter");
  await expect(section.locator(".twin-msg.bot").last()).toContainText(
    "I can wave",
    {
      timeout: 15_000,
    },
  );
  await expect(section.locator(".twin-log")).toContainText(
    "[MOTION] gesture present",
  );
  await expect(section.locator(".twin-log")).toContainText(
    "[CUTY] STATE -> SPEAKING",
  );
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const menuToggle = page.getByRole("button", { name: "Toggle navigation" });
  if (await menuToggle.isVisible()) await menuToggle.click();
  await expect(nav.locator('a[href="#digital-twin"]')).toHaveCount(1);
});
