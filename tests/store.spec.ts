import { test, expect } from "@playwright/test";
test("catalogue filtering, search, sorting and cross-page navigation", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#shop .product-card")).toHaveCount(16);
  await page
    .getByRole("button", { name: "Smoothies", exact: true })
    .last()
    .click();
  await expect(page.locator("#shop .product-card")).toHaveCount(3);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByRole("searchbox").fill("tuna");
  await expect(page.locator("#shop .product-card")).toHaveCount(1);
  await page.getByRole("searchbox").fill("xyz-no-food");
  await expect(page.getByText("No fresh picks found")).toBeVisible();
  await page.getByRole("button", { name: "Show all products" }).click();
  await page.getByLabel("Sort products").selectOption("low");
  await expect(page.locator("#shop .product-name").first()).toHaveText(
    "Boiled Egg Pack",
  );
  await page.locator("#shop .product-name").first().click();
  await expect(
    page.getByRole("heading", { name: "Boiled Egg Pack", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Shop", exact: true }).click();
  await expect(page).toHaveURL(/\/#shop$/);
});
test("persistent cart, totals, delivery review and demo confirmation", async ({
  page,
}) => {
  await page.goto("/product/salmon-bowl");
  await page.getByRole("button", { name: "Increase Quantity" }).click();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.goto("/cart");
  await expect(page.locator(".total")).toContainText("¥78");
  await expect(page.locator(".order-summary")).toContainText("Free");
  await page.reload();
  await expect(page.locator(".cart-item .quantity span")).toHaveText("2");
  await page.getByRole("button", { name: "Decrease Salmon Bowl" }).click();
  await expect(page.locator(".total")).toContainText("¥44");
  await page.getByRole("button", { name: "Review delivery" }).click();
  await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();
  await page.getByLabel("Customer name").fill("Demo Student");
  await page.getByLabel("Contact number").fill("+86 138 0000 0000");
  await page
    .getByLabel("University", { exact: true })
    .selectOption("Fudan University");
  await page
    .getByLabel("Campus", { exact: true })
    .selectOption("Handan campus");
  await page.getByLabel("Dormitory building").fill("Building 3");
  await page.getByLabel("Room or permitted delivery point").fill("Reception");
  await page
    .getByLabel("Preferred delivery time")
    .selectOption({ label: "Tomorrow · 12:00–14:00" });
  await page.getByRole("button", { name: "Review delivery" }).click();
  await expect(page.locator("#delivery-review")).toContainText(
    "Fudan University",
  );
  await page.getByRole("button", { name: "Place demo order" }).click();
  await expect(
    page.getByRole("heading", { name: "Your demo order is in." }),
  ).toBeVisible();
  await expect(page.locator(".confirmation-card")).toContainText("¥44");
  await expect(page.locator(".confirmation-card")).toContainText("Reception");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Your bag is feeling a little empty." }),
  ).toBeVisible();
});
test("cart removal, invalid product and corrupt storage recover", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("unifest-cart-v1", "{broken"));
  await page.goto("/cart");
  await expect(
    page.getByText("Your bag is feeling a little empty."),
  ).toBeVisible();
  await page.goto("/product/not-real");
  await expect(page.getByText("That’s off the menu.")).toBeVisible();
  await page.goto("/product/green-smoothie");
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.goto("/cart");
  await page.getByRole("button", { name: "Remove Green Smoothie" }).click();
  await expect(
    page.getByText("Your bag is feeling a little empty."),
  ).toBeVisible();
});
test("contact validates and gives simulated confirmation without network submission", async ({
  page,
}) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send demo message" }).click();
  await expect(page.locator(".contact-success")).toHaveCount(0);
  await page.getByLabel("Name", { exact: true }).fill("Demo Student");
  await page.getByLabel("Email", { exact: true }).fill("student@example.com");
  await page.getByLabel("Subject").selectOption("Campus delivery");
  await page
    .getByLabel("Message", { exact: true })
    .fill("How does collection at residence reception work?");
  await page.getByRole("button", { name: "Send demo message" }).click();
  await expect(page.locator(".contact-success")).toContainText(
    "simulated confirmation",
  );
});
test("responsive layouts, images, console and mobile menu", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/product/salmon-bowl", "/cart", "/contact"]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
      const broken = await page
        .locator("img")
        .evaluateAll((imgs) =>
          imgs
            .filter((i) => i.complete && i.naturalWidth === 0)
            .map((i) => i.src),
        );
      expect(broken).toEqual([]);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("link", { name: "Contact", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/contact$/);
  expect(errors).toEqual([]);
});

test("custom university checkout works on a narrow touch screen", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 800 },
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/product/student-breakfast-pack");
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.goto("http://127.0.0.1:4173/cart");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByLabel("Customer name").fill("Demo Student");
  await page.getByLabel("Contact number").fill("-------");
  await page.getByLabel("University", { exact: true }).selectOption("other");
  await page.getByLabel("Your university name").fill("Demo University");
  await page.getByLabel("Campus", { exact: true }).fill("Demo Campus");
  await page.getByLabel("Dormitory building").fill("Building 2");
  await page.getByLabel("Room or permitted delivery point").fill("Campus gate");
  await page
    .getByLabel("Preferred delivery time")
    .selectOption({ label: "Tomorrow · 08:00–10:00" });
  await page.getByRole("button", { name: "Review delivery" }).click();
  await expect(
    page.getByText(
      "Enter a valid contact number, including country code if needed.",
    ),
  ).toBeVisible();
  await page.getByLabel("Contact number").fill("+86 138 0000 0000");
  await page.getByRole("button", { name: "Review delivery" }).click();
  await expect(page.locator("#delivery-review")).toContainText(
    "Demo University",
  );
  await page.getByRole("button", { name: "Place demo order" }).click();
  await expect(page.locator(".confirmation-card")).toContainText("¥50");
  await context.close();
});
