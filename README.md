# QA Automation Engineer — Take-Home Assignment

A Playwright + TypeScript automation framework covering:
1. **UI automation** of [SauceDemo](https://www.saucedemo.com) using the Page Object Model
2. **API automation** of [Restful-Booker](https://restful-booker.herokuapp.com)
3. **Root-cause analysis and fixes** for four unreliable legacy tests
4. **Exploratory testing** with `problem_user` and `performance_glitch_user`, including two reproducible findings with an automated regression test for each

> ⚠️ Both target applications are public demo systems — do not load-test them.
> The suite runs ~30 lightweight tests with low parallelism.

---

## 1. Setup

Prerequisites: Node.js 18+ and npm.

```bash
git clone <your-repo-url>
cd qa-automation-assignment
npm ci                      # install dependencies
npx playwright install      # install browsers
```

## 2. Running the tests

| Command | What it runs |
|---|---|
| `npm test` | The full suite (setup + UI + API + legacy + exploratory) |
| `npm run test:ui` | SauceDemo UI tests only |
| `npm run test:api` | Restful-Booker API tests only |
| `npm run test:smoke` | Tests tagged `@smoke` |
| `npm run test:regression` | Tests tagged `@regression` |
| `npm run test:legacy` | Corrected legacy tests, **10 repetitions × 4 workers**: `playwright test tests/legacy --repeat-each=10 --workers=4` |
| `npm run lint` | ESLint over all TypeScript sources |
| `npm run report` | Open the HTML report of the last run |

Useful extras: `npx playwright test --ui` (interactive UI), `--headed` (see the browser),
`--debug` (step through). Traces/videos are captured automatically on failure.

## 3. Project structure

```
├── playwright.config.ts          # projects: setup, ui, api, legacy, exploratory
├── pages/                        # Page Object Model classes
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── fixtures/fixtures.ts          # injects page objects into tests
├── api/BookerClient.ts           # reusable API client + booking payload factory
├── tests/
│   ├── auth.setup.ts             # logs in once, saves storageState
│   ├── ui/                       # login, sorting, cart, checkout
│   ├── api/                      # booking CRUD + negative scenarios
│   ├── legacy/                   # four corrected legacy tests (Task 3)
│   └── exploratory/              # automated defect reproductions (Task 4)
├── scripts/capture-evidence.spec.ts  # one-off screenshots for the bug reports
├── bugs/                         # bug reports + evidence
└── .github/workflows/playwright.yml  # CI: lint + full suite on push/PR
```

## 4. Design decisions

- **Page Object Model** — all page knowledge (locators, navigation, actions) lives
  in `pages/`. Tests read like acceptance criteria and survive DOM changes.
- **Fixtures** (`fixtures/fixtures.ts`) inject page objects, so tests never
  construct them manually and stay independent of wiring.
- **Authentication via `storageState`** — a `setup` project logs in once as
  `standard_user`; every UI test then starts on the inventory page. Tests that
  must start logged out (login tests, `problem_user` tests) explicitly override
  with an empty storageState.
- **Web-first assertions** (`expect(...).toBeVisible()`, `toHaveText()`,
  `toHaveCount()`) auto-retry — no `waitForTimeout`, no racing `isVisible()`.
- **Locators**: `data-test` attributes wherever the app provides them (stable,
  semantic); IDs (`#user-name`, `#password`) on the login page; CSS classes only
  where the app exposes nothing better (cart page `.cart_item`). The original
  positional XPath was replaced.
- **Independent tests** — no shared mutable state; UI tests rely on the
  server-side cart in their own browser context.
- **API client layer** — `BookerClient` hides URL building and token/Cookie
  auth handling; tests express intent (`client.createBooking(payload)`).
- **API test isolation** — `buildBooking()` generates a unique payload per test
  and `afterEach` deletes every booking the test created, keeping the demo DB clean.
- **Tagging** — `@smoke` / `@regression` (and `@api`, `@defect`) allow running
  subsets from the CLI via `--grep`.

## 5. Task 3 — legacy tests: what was wrong and what I changed

| Legacy test | Root cause | Fix |
|---|---|---|
| **login works** | `page.fill()` not awaited; fixed `waitForTimeout(3000)`; non-web-first `isVisible()` assertion | await every action; delete the fixed wait; web-first `expect(title).toHaveText('Products')` |
| **add item to cart** | module-level `cartCount` shared across tests (order-dependent); brittle positional XPath | removed shared state — expected badge computed inside the test; `data-test` locator |
| **cart has two items** | tautological assertion `count >= 0`; never navigated to the cart page before counting `.cart_item` | navigate to cart; exact assertion `expect(items).toHaveCount(2)` |
| **sort by price low to high** | only asserted `prices.length > 0` — order never checked | parse prices and assert each is `<=` the next |

**Repeat-run result** (`npx playwright test tests/legacy --repeat-each=10 --workers=4`):

> 📋 *To be filled in after running:* e.g. `4 passed (4 × 10 repeats, 4 workers) — no flakes across 40 executions.`

**Two practices I follow to avoid these issues:**

1. **Never use fixed sleeps and never leave actions un-awaited** — every
   Playwright action is awaited, and synchronisation is done with web-first
   assertions so the framework retries instead of guessing durations.
2. **No shared mutable state between tests** — each test builds its own data and
   expected values; anything cross-test (login state) goes through explicit,
   supported mechanisms like `storageState`, and assertions must verify the
   *actual* behaviour (exact counts, real ordering), not trivially-true conditions.

## 6. Task 4 — exploratory findings

Explored with `problem_user` and `performance_glitch_user`. Two reproducible
findings (details in `bugs/`):

1. **[BUG-001 — Medium]** All product images are broken for `problem_user`
   (`bugs/BUG-001-broken-product-images-problem-user.md`).
2. **[BUG-002 — High]** "Add to cart" on *Sauce Labs Fleece Jacket* does nothing
   for `problem_user` (`bugs/BUG-002-fleece-jacket-add-to-cart-problem-user.md`).

Both are automated in `tests/exploratory/problem-user-defects.spec.ts` using
`test.fail()`, so the suite stays green while the defects exist and fails loudly
once they are fixed (at which point `test.fail()` is removed to turn them into
regression tests).

A third observation — slow login for `performance_glitch_user` — is documented
in `bugs/PERF-001-slow-login-performance-glitch-user.md` **with the honest note
that it is most likely intentional demo behaviour**, reported as a measurement
rather than a fabricated defect.

Screenshots are captured by running:
```bash
npx playwright test scripts/capture-evidence.spec.ts
```
and land in `bugs/evidence/`.

## 7. Observed API behaviour worth flagging

- **Invalid payload → HTTP 500**: `POST /booking` with an empty object returns
  `500 Internal Server Error`. Semantically a `400 Bad Request`/`422` would be
  expected; a 500 usually indicates an unhandled exception. Not assumed to be a
  bug (the demo service may define this as acceptable), but documented here with
  the test as evidence.
- Deleting a non-existent / already-deleted booking returns `405` from this
  service (rather than the more common `404`) — also documented, not assumed to
  be a bug.

## 8. Known gaps and assumptions

- Tests target the **current production DOM** of SauceDemo, which exposes
  `data-test` attributes; if the demo app changes, locators in `pages/` are the
  single place to update.
- Tax is verified against SauceDemo's documented 8% rate and rounded to cents,
  matching the app's own display rounding.
- Restful-Booker is a shared public demo DB; unique payloads plus `afterEach`
  cleanup minimise interference, but occasional external pollution is possible
  (retries on CI mitigate this).
- The legacy repeat-run result line in section 5 and the screenshots in
  `bugs/evidence/` are placeholders to be filled by running the documented
  commands on a machine with browsers installed.

## 9. AI assistance disclosure

AI tooling (an LLM assistant) was used to **draft the initial scaffolding** of
this framework — page-object structure, config files and first-pass test code —
and to help articulate the bug reports. All code was subsequently reviewed,
adjusted and is fully understood by the author, who can explain every file,
every locator choice and every assertion in a technical discussion.

## 10. CI

`.github/workflows/playwright.yml` runs on every push/PR to `main`:
`npm ci` → browser install → `npm run lint` → full suite → HTML report uploaded
as an artifact (7-day retention).
