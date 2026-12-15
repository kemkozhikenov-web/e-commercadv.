import { expect, test } from "@playwright/test";

test("hero expands independent layers, reverses, and closes before changing dishes", async ({
  page,
}) => {
  await page.goto("/");
  const active = page.locator(".showcase-slide:not([inert])");
  const stage = active.locator(".showcase-stage");
  const hint = active.locator(".showcase-hint");
  const salmon = active.locator('[data-ingredient="salmon"]');
  const avocado = active.locator('[data-ingredient="avocado"]');

  await expect(stage).toHaveAttribute("data-state", "assembled");
  await hint.click();
  await expect(stage).toHaveAttribute("data-state", "expanded");
  await expect(active.locator(".showcase-base")).toHaveCSS("opacity", "1");
  await expect(salmon).not.toHaveCSS(
    "left",
    await avocado.evaluate((el) => getComputedStyle(el).left),
  );
  await avocado.getByRole("button").hover({ force: true });
  await expect(avocado.locator(".showcase-label")).toHaveText("Avocado");
  await hint.click();
  await expect(stage).toHaveAttribute("data-state", "assembled");
  await expect(salmon).toHaveCSS("opacity", "0");

  await hint.click();
  await expect(stage).toHaveAttribute("data-state", "expanded");
  await page.getByRole("button", { name: "Next dish" }).click();
  await expect(
    page.getByRole("heading", { name: "Strawberry Matcha Latte" }),
  ).toBeVisible();
  await expect(stage).toHaveAttribute("data-state", "assembled");
  await hint.click();
  await expect(stage).toHaveAttribute("data-state", "expanded");
  await expect(active.locator(".showcase-base")).toHaveCSS("opacity", "1");
  await expect(page.locator(".food-showcase")).toHaveAttribute(
    "data-theme",
    "rose",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  const centerOffset = await active
    .locator(".showcase-vessel-motion")
    .evaluate((node) => {
      const vessel = node.getBoundingClientRect();
      const stage = node.closest(".showcase-stage")!.getBoundingClientRect();
      return Math.abs(
        vessel.left + vessel.width / 2 - (stage.left + stage.width / 2),
      );
    });
  expect(centerOffset).toBeLessThan(3);
});

test("touch swipe, ingredient selection, and reduced motion work together", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(baseURL!);
  const active = page.locator(".showcase-slide:not([inert])");
  const stage = active.locator(".showcase-stage");
  await active.locator(".showcase-hint").tap();
  await expect(stage).toHaveAttribute("data-state", "expanded");
  await active.getByRole("button", { name: "Avocado", exact: true }).tap();
  await expect(active.locator(".showcase-label")).toHaveText("Avocado");
  await active.locator(".showcase-hint").tap();
  await expect(stage).toHaveAttribute("data-state", "assembled");

  await stage.scrollIntoViewIfNeeded();
  const bounds = (await stage.boundingBox())!;
  const y = Math.round(bounds.y + bounds.height * 0.45);
  const start = Math.round(bounds.x + bounds.width * 0.85);
  const end = Math.round(bounds.x + bounds.width * 0.15);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: start, y }],
  });
  for (let step = 1; step <= 8; step += 1) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: Math.round(start + ((end - start) * step) / 8), y }],
    });
  }
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(
    page.getByRole("heading", { name: "Strawberry Matcha Latte" }),
  ).toBeVisible();
  await expect(stage).toHaveAttribute("data-state", "assembled");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await context.close();
});

test("loading ingredients keeps the dish visible and allows an immediate slide change", async ({
  page,
}) => {
  let release!: () => void;
  const response = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/hero/salmon-bowl/base.webp", async (route) => {
    await response;
    await route.continue();
  });
  try {
    await page.goto("/");
    const active = page.locator(".showcase-slide:not([inert])");
    await active.locator(".showcase-hint").click();
    await expect(active.locator(".showcase-stage")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(active.locator(".showcase-assembled")).toHaveCSS(
      "opacity",
      "1",
    );
    await page.getByRole("button", { name: "Next dish" }).click();
    await expect(
      page.getByRole("heading", { name: "Strawberry Matcha Latte" }),
    ).toBeVisible();
    await expect(active.locator(".showcase-stage")).toHaveAttribute(
      "data-state",
      "assembled",
    );
  } finally {
    release();
  }
});

test("a failed ingredient image can be retried and Escape closes the showcase", async ({
  page,
}) => {
  await page.route("**/hero/salmon-bowl/rice.webp", (route) => route.abort(), {
    times: 1,
  });
  await page.goto("/");
  const active = page.locator(".showcase-slide:not([inert])");
  const hint = active.locator(".showcase-hint");
  const stage = active.locator(".showcase-stage");
  await hint.click();
  await expect(hint).toHaveText("Retry ingredients");
  await expect(stage).toHaveAttribute("data-state", "assembled");
  await hint.click();
  await expect(stage).toHaveAttribute("data-state", "expanded");
  await page.keyboard.press("Escape");
  await expect(stage).toHaveAttribute("data-state", "assembled");
  await hint.click();
  await expect(stage).toHaveAttribute("data-state", "expanding");
  await hint.click();
  await expect(stage).toHaveAttribute("data-state", "assembled");
});
