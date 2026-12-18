# Automated tests

Playwright tests for the 22 High-priority cases in [test-cases.md](../test-cases.md), written in TypeScript. Setup is in the main [README](../README.md).

## Where things are

| File | What it holds |
|---|---|
| `login.spec.ts`, `cart.spec.ts`, `checkout.spec.ts`, `logout.spec.ts` | The tests, one file per section of test-cases.md |
| `support/sauce.ts` | Shared steps (log in, start checkout) and page parts (the cart icon, a product's buttons) |
| `support/known-bugs.ts` | Which logged bug stops each case for each user |
| `support/fixtures.ts` | Adds the `user` setting, the account a test logs in as |
| `support/pdf.ts` | Reads the text of the PDF receipt |
| `../playwright.config.ts` | Browsers, test users, timeouts |

## How a test is written

Each test is named after its written case, and each `test.step` is one numbered step of the case, so a failure points to the step:

```ts
test('CART-05: Remove an item on the product list', async ({ page, user }) => {
  expectKnownBugs('CART-05', user);
  await addButton(page, 'Sauce Labs Backpack').click();   // the case's precondition

  await test.step('1. Remove the Onesie on the list: "Add to cart" again, count 1', async () => {
    ...
  });
});
```

Elements are found by the site's `data-test` attribute: `page.getByTestId('checkout')` finds `<button data-test="checkout">`. To find an element's name, right-click it in the browser, choose Inspect, and look for `data-test`.

## Running a part of the suite

| To run | Command |
|---|---|
| Everything (all browsers and users, about 6 minutes) | `npm test` |
| `standard_user` only, in both browsers | `npx playwright test --project=edge --project=firefox` |
| One browser and user | `npx playwright test --project="firefox error_user"` |
| One case | `npx playwright test -g "CART-05"` |
| One file | `npx playwright test tests/cart.spec.ts` |

`npm run report` opens the report from the last run, with each test's steps, recorded messages, screenshots and the PDF receipt.

## Known bugs: expected failures

A case that fails because of a logged bug is marked with `test.fail()`. Playwright then counts its failure as expected, so the run stays green while the bug is open. If the bug is fixed, the test passes, Playwright reports it as unexpected, and that's the signal to remove the mark.

Most marks come from `support/known-bugs.ts`, which copies the user coverage table at the end of test-cases.md. A test looks up its own case by calling `expectKnownBugs('CART-05', user)`. Two cases are marked in the test itself, because their bug depends on the browser or the step: LOGIN-05 and LOGOUT-03.

An expected failure can still fail for the wrong reason, for example a typo in the test. After changing a test, open the report and check that each expected failure stopped at the step its bug predicts.

## Common edits

- **A bug is fixed:** remove its line from `support/known-bugs.ts` (or the `test.fail` in LOGIN-05 or LOGOUT-03), and update the table in test-cases.md.
- **A new bug stops a case:** add it to `support/known-bugs.ts` and to the table in test-cases.md.
- **A new test:** copy a test in the same file, rename it after its case, and write one `test.step` per step. Start it with `expectKnownBugs('<case ID>', user)`.
- **A test user is added or removed:** edit the `projects` list in `playwright.config.ts` and the `User` type in `support/fixtures.ts`.
