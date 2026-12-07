# BUG-001: Product images fail to load for `problem_user`

| Field | Value |
|---|---|
| **Severity** | Medium |
| **Environment** | https://www.saucedemo.com — Chrome (Playwright), 2026-12-08 |
| **Affected user** | `problem_user` (does NOT reproduce with `standard_user`) |
| **Status** | Reproducible — automated in `tests/exploratory/problem-user-defects.spec.ts` |

## Description
After logging in with `problem_user`, every product image on the inventory page
is broken (shows the browser's broken-image placeholder). Clicking any product
takes you to the detail page, where the image is *also* broken. This strongly
suggests the image URLs served to this user are invalid, which matches the
intent of the `problem_user` persona (a user with data problems).

## Reproduction steps
1. Go to https://www.saucedemo.com
2. Log in as `problem_user` / `secret_sauce`
3. Observe the product grid

## Expected behaviour
All product thumbnails render the correct product image, as they do for `standard_user`.

## Actual behaviour
All 6 product images show a broken-image icon. (Evidence: `bugs/evidence/BUG-001-inventory-broken-images.png`)

## Severity justification
**Medium** — the site remains browsable and purchasable, but product images are
a core part of an e-commerce experience; users cannot verify what they are buying,
which directly undermines trust and conversion.

## Evidence
- Screenshot: `bugs/evidence/BUG-001-inventory-broken-images.png` (capture with `npx playwright test scripts/capture-evidence.spec.ts`)
- Automated reproduction: `tests/exploratory/problem-user-defects.spec.ts` (uses `test.fail()`, so the suite stays green until the defect is fixed)
