import { expect, test } from "@playwright/test";

test("build guide steps through the assembly and opens the interactive version", async ({
  page,
  request,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#build-guide");
  const skip = page.getByRole("button", { name: "Skip intro", exact: true });
  if (await skip.isVisible()) await skip.click();

  const guide = page.locator("#build-guide");
  await guide.scrollIntoViewIfNeeded();
  await expect(
    guide.getByRole("heading", { level: 3, name: "Assembly guide" }),
  ).toBeVisible();
  const figure = guide.locator(".build-figure img");
  await expect
    .poll(() =>
      figure.evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);

  await guide.getByRole("tab", { name: /Power/ }).click();
  await expect(
    guide.getByRole("heading", {
      level: 3,
      name: "Check and charge the battery",
    }),
  ).toBeVisible();
  await guide.getByRole("button", { name: "Next step" }).click();
  await guide.getByRole("button", { name: "Next step" }).click();
  await guide.getByRole("button", { name: "Next step" }).click();
  await expect(
    guide.getByRole("heading", {
      level: 3,
      name: "First test and 6 V adjustment",
    }),
  ).toBeVisible();
  await expect(guide.getByText("From the real build")).toBeVisible();
  await expect
    .poll(() => figure.evaluate((img) => (img as HTMLImageElement).currentSrc))
    .toContain("prueba.webp");

  const interactive = guide.getByRole("link", {
    name: /Open the interactive guide/,
  });
  const href = await interactive.getAttribute("href");
  expect(
    (await request.get(new URL(href!, page.url()).toString())).status(),
  ).toBe(200);
  const stepImage = await request.get(
    new URL("guides/armado/img2d/c_listo.webp", page.url()).toString(),
  );
  expect(stepImage.status()).toBe(200);

  await page.getByRole("button", { name: "Español", exact: true }).click();
  await expect(
    guide.getByRole("heading", {
      level: 3,
      name: "Primera prueba y ajuste a 6 V",
    }),
  ).toBeVisible();
  expect(
    await page
      .locator("body")
      .evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
  ).toBe(true);
  expect(pageErrors).toEqual([]);
});
