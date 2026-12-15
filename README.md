# UniFest

An English-language healthy food e-commerce prototype for international university students in Shanghai. Built with React, TypeScript, Vite, React Router, custom CSS and Lucide icons.

## Run locally

Requires Node.js 22.12+ or Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Use the URL printed by Vite. For the cloud workspace, run `npm run dev -- --host 0.0.0.0 --port 3000`.

```sh
npm run build
npm run preview
```

The production output is in `dist/`. No environment variables, database, authentication or payment provider are required.

## Pages and features

- `/` provides the hero, categories, student favourites, searchable catalogue, price sorting and brand story.
- `/product/:slug` uses one reusable product template with ingredients, allergens, portions, delivery information and related products.
- `/cart` supports quantity changes, removal, persistent cart storage, delivery details, review and simulated confirmation.
- `/contact` includes a validated demonstration form and campus delivery FAQ.

The Shop link returns to `/#shop` from every page. Invalid routes and missing products have recovery links. Storage errors and malformed cart data recover gracefully.

Delivery is a demonstration rule of ¥5 below ¥60 and free from ¥60. Prices are CNY. Quantities are limited to 99 per item. There are no discounts currently. Cart contents alone persist in LocalStorage under `unifest-cart-v1`. Personal delivery details remain in page memory. No forms transmit information or process payment.

## Catalogue and photography

All 16 products, prices, ingredients, allergens, portions, availability and featured flags are maintained in `src/data.ts`. Optional additional photographs and nutritional data are supported by the Product type. No verified nutritional values are supplied.

Replace each image in `public/images/` with the same filename or change the image path in the data file. `brandImages` controls hero and story photography. Use high-resolution WebP files, consistent product proportions and descriptive alternative text. Additional detail photographs are configured using each product’s optional `images` array in `src/data.ts`.

Current photographs are AI-generated temporary illustrations based on the supplied warm food photography references. They are not the user's original uploaded files or verified representations of final recipes. The product images were cropped from a generated contact sheet. Replace them with original photographs before a real commercial launch. Contact details, campuses, recipes and delivery windows are demonstration content. No university partnership is implied.

Brand colors, spacing, typography and responsive rules are in `src/styles.css`. Manrope and Inter are served locally from `public/fonts/` with system fallbacks. Local product images require no third-party image service. Reduced-motion preferences disable transitions and scrolling animation.

## Tests

```sh
npm test
```

Playwright covers filtering, search, sorting, product navigation, persistent cart quantities, delivery totals, required field errors, demo checkout, cart removal, corrupted storage, invalid products, contact validation, mobile navigation, browser errors and layout overflow at 320, 390, 768 and 1440 px.

The cloud configuration uses `/usr/bin/chromium`. On another machine run `npx playwright install chromium`, then `npm test`. The configuration automatically falls back to the Playwright browser when system Chromium is absent. Tests launch Vite on port 4173.

## Deploy to Vercel

1. Push this project to your GitHub repository.
2. Import the repository into Vercel using your Vercel account.
3. Select the Vite framework, `npm run build` as the build command and `dist` as the output directory. If importing a parent directory, set this app's directory as the root.
4. Deploy. `vercel.json` configures client-side route fallbacks so direct visits to product, cart and contact pages work.
5. Check the assigned public HTTPS URL, including a direct visit to `/product/salmon-bowl`, then submit that URL with the concept document.

Alternatively, from an authenticated Vercel CLI, run `vercel --prod` in this directory. The deployment requires your Vercel account connection. This source tree does not contain deployment credentials.

## Assignment materials

- `docs/e-tailer-concept.md` contains the English-language business concept.
- `docs/demonstration.md` provides a short presentation walkthrough.
- `design-qa.md` records visual and functional validation.

This is an academic B2C e-tailer prototype. No actual food orders are placed.
