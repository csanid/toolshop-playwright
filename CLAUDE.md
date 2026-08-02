# toolshop-playwright

Playwright + TypeScript test suite for the Toolshop app
([testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing)),
running locally via Docker:

- Angular storefront: http://localhost:4200
- Laravel API: http://localhost:8091 (Swagger at `/api/documentation`, no `/api` prefix on routes otherwise)

## AUT boundary — read-only

The app-under-test repo (`practice-software-testing`) is available as a **read-only reference** for
selectors, routes, and behavior (currently `SPRINT=sprint5` per its `.env`). Never modify it. All test
code lives in this repo only.

## Never commit

Do not run `git add` / `git commit` / `git push` in this repo. The user commits their own work.

## Architecture

This structure is intentional — follow it rather than substituting a different layout:

- `pages/` — Page Object Models (`LoginPage`, `AdminProductsPage`, `StorefrontPage`). Locators use
  `data-test` attributes via `page.getByTestId(...)` — the config sets `testIdAttribute: 'data-test'`
  since the app doesn't use Playwright's default `data-testid`. Fall back to role/text locators when no
  `data-test` exists; avoid brittle CSS chains.
- `helpers/api/` — API helper module for test-data setup/teardown against the Laravel API
  (`apiClient.ts` base URL/credentials, `auth.ts` token retrieval, `products.ts` create/delete product +
  brand/category/image lookups). Read/Update tests should seed data via these helpers rather than the UI.
- `fixtures/` — test-data factories. Product data names are timestamp-prefixed
  (`PW_${Date.now()}_...`) so created data is self-labeling and the suite is safely re-runnable.
  `category_id` / `brand_id` / `product_image_id` are ULIDs from seeded data, not guessable — resolve
  real ones via `helpers/api/products.ts` (`getBrands`/`getCategories`/`getImages`) and pass them in as
  overrides.
- `auth/` — `api-login.setup.ts` runs as the `setup` project: logs in as admin and as customer via the
  **API** (`helpers/api/auth.ts`) and seeds the JWT into `localStorage` (`tokenStorage.ts`) before saving
  storage state to `playwright/.auth/{admin,customer}.json` (gitignored). This is deliberately not a UI
  login — it exists purely to make CRUD/admin/customer tests fast and independent of the login form.
  CRUD tests should reuse `ADMIN_STORAGE_STATE` / `CUSTOMER_STORAGE_STATE` from `auth/storageStates.ts`
  via `test.use({ storageState: ... })` rather than logging in per-test. The `chromium` project depends
  on `setup`; `smoke` deliberately does not (see below).
- `tests/` — split into `tests/ui/` (Playwright UI tests) and `tests/api/` (API-level tests, added
  later). `tests/ui/` is organized by feature (`smoke/`, `auth/`, `products/`), not one big file.
  `tests/ui/auth/login.spec.ts` is the actual UI-login behavior test (admin + customer, via
  `LoginPage`) — don't confuse it with `auth/api-login.setup.ts`, which is only a fast auth fixture
  for other suites.

### Playwright projects

- `setup` — runs `auth/*.setup.ts` (API login, storage state).
- `smoke` — runs `tests/ui/smoke/` only, no dependency on `setup`. Keep it that way; it should always
  be runnable standalone without the auth setup succeeding first.
- `chromium` — runs everything else under `tests/ui/` (`testIgnore: '**/smoke/**'`), depends on
  `setup`. `tests/api/` isn't covered by any project yet.

## Known app quirks that affect tests

- Login redirects via `window.location.href` (full page reload: `/account` for customers,
  `/admin/dashboard` for admins), not an Angular SPA route change. Wait on `page.waitForURL(...)`
  before asserting post-login UI — a plain `expect(...).toBeVisible()` on the default 5s timeout is
  too short for the dev-server reload.
- Product IDs (and their `data-test="product-{id}"` attributes) are ULIDs (e.g.
  `01KYYYZWCHWSQ8BZNHYZN3TYD3`), not integers — don't assume `\d+` in locators.
