# QA Automation Assignment

Playwright and TypeScript framework for the SauceDemo web app and the Restful-Booker API.

| Task | Where |
|---|---|
| UI automation | `tests/ui`, `pages`, `fixtures` |
| API automation | `tests/api`, `api` |
| Unreliable legacy tests | `tests/legacy` |
| Exploratory testing | `bugs`, `tests/exploratory` |

## Setup

You need Node.js 18 or newer and Google Chrome.

```
npm install
npx playwright install chrome
```

## Running the tests

Chrome opens visibly on a normal run. On CI it runs headless.

| Command | What it does |
|---|---|
| `npm run test:ui` | UI tests (runs the login setup first) |
| `npm run test:api` | API tests |
| `npm run test:exploratory` | Automated checks for the two defects |
| `npm run test:legacy` | Legacy tests, 10 repeats with 4 workers |
| `npm run test:smoke` | Tests tagged `@smoke` |
| `npm run test:regression` | Tests tagged `@regression` |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run report` | Open the HTML report of the last run |

Useful options: `--ui` for Playwright's UI mode, and `SLOW_MO=500` to slow the browser down (PowerShell: `$env:SLOW_MO=500`).

## Structure

```
api/BookerClient.ts       API client and booking data builder
fixtures/fixtures.ts      custom fixtures that provide the page objects
pages/                    page objects: Login, Inventory, Cart, Checkout
tests/auth.setup.ts       logs in once and saves storageState
tests/ui/                 login, sorting, cart, checkout
tests/api/                booking CRUD and negative tests
tests/legacy/             the four corrected legacy tests
tests/exploratory/        automated checks for the defects I found
bugs/                     bug reports and screenshots
utils/slug.ts             turns a product name into its data-test id
```

## Design decisions

- **Page objects and fixtures.** Locators and actions live in `pages/`. Tests get the page objects from fixtures, so they only describe behaviour.
- **Locators.** I use `data-test` attributes through `getByTestId` (the config sets `testIdAttribute: 'data-test'`). The login inputs use their ids, and the cart page items use their CSS classes.
- **Authentication.** A `setup` project logs in as `standard_user` once and saves `storageState`. The UI project reuses it. Login tests clear it to start logged out.
- **Assertions.** Only web-first assertions. No fixed waits.
- **Independent tests.** Each test sets up its own cart and its own data. There is no shared state.
- **API client.** `BookerClient` hides the URLs and the token handling. Each test builds a unique booking and an `afterEach` deletes everything it created.
- **Tags.** `@smoke` and `@regression` (plus `@api` and `@defect`) work with `--grep`.

## Task 3: legacy tests

| Test | What was wrong | What I changed |
|---|---|---|
| login works | `page.fill` was not awaited, there was a fixed 3 second wait, and `isVisible()` is a one-time check with no retry. | Awaited every action, removed the wait, and used a web-first assertion on the page title. |
| add item to cart | The shared `cartCount` variable depends on test order, and the XPath depends on the position of elements. | Removed the shared variable, expect a badge of 1, and use the `data-test` locator. |
| cart has two items | `toBeGreaterThanOrEqual(0)` can never fail, and the test never opened the cart page, so it counted `.cart_item` elements on the wrong page. | Open the cart and assert exactly 2 items with `toHaveCount`. |
| sort by price low to high | It only checked that prices exist, not their order. | Read the prices and compare them with a sorted copy. |

For `cart has two items` I log in as `standard_user`. The test is about cart contents, not about this user's behaviour, so the simpler user keeps it independent of that variable.

**Result:** `npx playwright test tests/legacy --repeat-each=10 --workers=4` gave **40 passed** (4 tests, 10 repeats each, 4 workers).

Two practices I will follow:
1. Await every Playwright action and never use fixed waits. I rely on web-first assertions that retry.
2. Keep every test independent, and write assertions that can fail, such as exact counts and the real order.

## Task 4: exploratory testing

I explored the app as `problem_user` and `performance_glitch_user`.

**Defects (reports in `bugs/`):**
1. **BUG-001, High:** "Add to cart" does nothing for Bolt T-Shirt, Fleece Jacket and the Red T-Shirt.
2. **BUG-002, Medium:** all products show the same image.

Both are automated in `tests/exploratory/problem-user-defects.spec.ts` with `test.fail()`, so they pass while the defect exists and start failing once it is fixed. The same file has a `standard_user` baseline that runs the same checks, so the failures come from the defects and not from wrong locators.

**Extra observation:** the Fleece Jacket detail page shows "ITEM NOT FOUND" (`bugs/OBS-001-fleece-jacket-detail-page.md`). I did not automate it.

**performance_glitch_user:** I logged in with this user and timed it with a stopwatch, and I saw no clear difference from `standard_user`. I could not reproduce a delay, so I did not report a defect. I did not investigate further, so this is a limit of my testing and not proof that the user has no issues.

## API behaviour I noticed

- `DELETE /booking/{id}` returns **201** (my tests check for it). A 200 or 204 is more common, but I cannot tell whether 201 is intended.
- `POST /booking` with an empty body returns **500** with a plain text body. I expected a 400 with an error message. I do not know if the service treats this as acceptable.

## Known gaps and assumptions

- I only tested in Chrome.
- Tax is checked at 8 percent, which is what the app shows for the items I used.
- Restful-Booker is a shared public service, so other people's data can affect it. Unique bookings and cleanup reduce that.
- There is no test for `performance_glitch_user` and no visual testing.

## AI assistance

I used an AI assistant (Claude) to draft the first version of the framework and to help structure this README. After that I ran every project myself and fixed the failures I found (the `data-test` configuration, the lint and type errors, and an API negative test). I found the defects by exploring the app by hand, and I replaced the AI's first bug reports because they were not accurate.

## CI

`.github/workflows/playwright.yml` runs lint, the type check and all tests on every push and pull request.
