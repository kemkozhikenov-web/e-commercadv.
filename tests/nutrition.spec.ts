import { test, expect } from "@playwright/test";

test("calculator applies the supplied formulas and logs full portions", async ({
  page,
}) => {
  await page.goto("/nutrition");
  await page.getByRole("button", { name: "Calculate my estimates" }).click();
  const results = page.getByRole("region", { name: "Daily estimates" });
  await expect(results).toContainText("2,618");
  await expect(results).toContainText("91");
  await expect(results).toContainText("22.9");
  await page.getByRole("button", { name: "Log one portion" }).click();
  const table = page.getByRole("table");
  await expect(
    table.getByRole("row").filter({ hasText: "Protein" }),
  ).toContainText("32 g");
  await expect(page.locator(".nutrition-log-total")).toContainText("555 kcal");
  await page.getByLabel("Your goal").selectOption("muscleGain");
  const energy = page.locator(".energy-result .count-up-value");
  await expect(energy).toHaveText("2,618");
  await expect(results.getByRole("status")).toContainText("Recalculate");
  await page.getByRole("button", { name: "Calculate my estimates" }).click();
  await expect(results).toContainText("133");
  await expect(energy).toHaveText("2,879");
  for (let i = 0; i < 4; i++)
    await page.getByRole("button", { name: "Log one portion" }).click();
  await expect(
    table.getByRole("row").filter({ hasText: "Protein" }),
  ).toContainText("27 g over");
  await page.getByRole("button", { name: "Clear food log" }).click();
  await expect(
    page.locator(".nutrition-log-total .count-up-value").first(),
  ).toHaveText("0");
  await page.getByLabel("Your goal").selectOption("maintain");
  await page.getByRole("button", { name: "Calculate my estimates" }).click();
  await expect(energy).toHaveText("2,618");
  await page.getByLabel("Weight (kg)").fill("");
  await page.getByRole("button", { name: "Calculate my estimates" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
});

test("nutrition and minerals render for products and on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/nutrition");
  await page.getByRole("button", { name: "Calculate my estimates" }).click();
  await expect(page.locator(".mineral-reference")).toContainText("Calcium");
  await expect(page.locator(".mineral-reference")).toContainText("3,400");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.getByLabel("Sex used for the formula").selectOption("female");
  await page.getByLabel("Age (years)").fill("51");
  await page.getByRole("button", { name: "Calculate my estimates" }).click();
  await expect(page.locator(".mineral-reference")).toContainText("1,200");
  await expect(
    page
      .locator(".mineral-reference > div")
      .filter({ hasText: "Iron" })
      .locator(".count-up-value")
      .first(),
  ).toHaveText("8");
  await page.goto("/product/salmon-bowl");
  await expect(page.locator(".nutrition-metrics")).toContainText("555");
  await expect(page.locator(".mineral-list")).toContainText("680 mg");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("meal suggestions follow remaining intake and can be added to the bag", async ({
  page,
}) => {
  await page.goto("/nutrition");
  await page.getByRole("button", { name: "Calculate my estimates" }).click();
  const suggestions = page.getByRole("region", { name: "Meal suggestions" });
  await expect(suggestions.locator("article")).toHaveCount(2);
  await expect(suggestions.locator("article").first()).toContainText(
    "meal + drink",
  );
  await suggestions
    .getByRole("button", { name: /Add option to bag/ })
    .first()
    .click();
  await expect(
    page.getByRole("link", { name: "Shopping bag, 2 items" }),
  ).toBeVisible();
  await page.getByLabel("Weight (kg)").fill("80");
  await expect(suggestions.getByRole("status")).toContainText("Recalculate");
  await expect(suggestions.locator("article")).toHaveCount(0);
  await page.getByRole("button", { name: "Calculate my estimates" }).click();
  await expect(suggestions.locator("article")).toHaveCount(2);
  for (let i = 0; i < 8; i++)
    await page.getByRole("button", { name: "Log one portion" }).click();
  await expect(suggestions.locator("article")).toHaveCount(0);
  await expect(suggestions).toContainText("No full meal");
});

test("ages 17–100 are accepted with adolescent mineral references", async ({
  page,
}) => {
  await page.goto("/nutrition");
  const age = page.getByLabel("Age (years)");
  await expect(age).toHaveAttribute("min", "17");
  await expect(age).toHaveAttribute("max", "100");
  const mineral = (name: string) =>
    page
      .locator(".mineral-reference > div")
      .filter({ hasText: name })
      .locator("strong .count-up-value");
  for (const [years, sex, calcium, iron, magnesium, potassium, zinc] of [
    [17, "male", "1,300", "11", "410", "3,000", "11"],
    [18, "female", "1,300", "15", "360", "2,300", "9"],
    [19, "female", "1,000", "18", "310", "2,600", "8"],
    [100, "male", "1,200", "8", "420", "3,400", "11"],
  ] as const) {
    await age.fill(String(years));
    await page.getByLabel("Sex used for the formula").selectOption(sex);
    await page.getByRole("button", { name: "Calculate my estimates" }).click();
    await expect(page.getByRole("alert")).toHaveCount(0);
    for (const [name, expected] of [
      ["Calcium", calcium],
      ["Iron", iron],
      ["Magnesium", magnesium],
      ["Potassium", potassium],
      ["Zinc", zinc],
    ]) {
      await expect(mineral(name)).toHaveText(expected);
    }
  }
  for (const invalid of ["16", "101", "17.5"]) {
    await age.fill(invalid);
    await page.getByRole("button", { name: "Calculate my estimates" }).click();
    await expect(page.getByRole("alert")).toContainText("17–100");
  }
});
