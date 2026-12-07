# BUG-002: "Add to cart" for Sauce Labs Fleece Jacket does not work for `problem_user`

| Field | Value |
|---|---|
| **Severity** | High |
| **Environment** | https://www.saucedemo.com — Chrome (Playwright), 2026-12-08 |
| **Affected user** | `problem_user` (does NOT reproduce with `standard_user`) |
| **Status** | Reproducible — automated in `tests/exploratory/problem-user-defects.spec.ts` |

## Description
When logged in as `problem_user`, clicking **Add to cart** on *Sauce Labs Fleece
Jacket* does not add the product: the button label does not change to "Remove"
and the cart badge is not incremented. (During exploration, the same add-to-cart
behaviour appeared inconsistent for some other products for this user as well.)
The product therefore cannot be purchased by this user.

## Reproduction steps
1. Log in as `problem_user` / `secret_sauce`
2. On the inventory page, click **Add to cart** on *Sauce Labs Fleece Jacket*
3. Observe the button label and the cart badge (top right)

## Expected behaviour
Button changes to "Remove" and the cart badge increments to 1 — as happens for `standard_user`.

## Actual behaviour
Nothing happens: no badge, no label change. (Evidence: `bugs/evidence/BUG-002-fleece-jacket.png`, console log of badge count = 0)

## Severity justification
**High** — it blocks the primary business flow (adding a product to the cart)
for a specific user segment. On a real shop this would mean lost revenue for
every affected customer, with no error message to explain why.

## Evidence
- Screenshot: `bugs/evidence/BUG-002-fleece-jacket.png` (capture with `npx playwright test scripts/capture-evidence.spec.ts`)
- Automated reproduction: `tests/exploratory/problem-user-defects.spec.ts` (uses `test.fail()`)
