import { expect, test } from "@playwright/test";

test("the cursor follows the viewport across sections and all site pages", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 850 });
  for (const route of [
    "/",
    "/product/salmon-bowl",
    "/cart",
    "/contact",
    "/nutrition",
  ]) {
    await page.goto(route);
    await expect(page.locator("main h1")).toBeVisible();
    const cursor = page.locator(".gyroscope-cursor");
    await expect(cursor).toBeAttached();
    await page.mouse.move(85, 145, { steps: 5 });
    await expect(cursor).toHaveAttribute("data-visible", "true");
    await page.locator("footer .wordmark").hover();
    const footer = await page.locator("footer .wordmark").boundingBox();
    const pointerY = footer!.y + footer!.height / 2;
    await expect(cursor).toHaveAttribute("data-visible", "true");
    await expect(cursor).toHaveCSS("position", "fixed");
    expect(
      await cursor.evaluate(
        (el, pointerY) => Math.abs(el.getBoundingClientRect().top - pointerY),
        pointerY,
      ),
    ).toBeLessThan(2);
  }
  await page.getByLabel("Weight (kg)").scrollIntoViewIfNeeded();
  await page.getByLabel("Weight (kg)").hover();
  await expect(page.locator(".gyroscope-cursor")).toHaveAttribute(
    "data-visible",
    "false",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".gyroscope-cursor")).toHaveCount(0);
});
