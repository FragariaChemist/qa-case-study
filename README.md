# QA case study: Sauce Demo

A QA portfolio project testing [Sauce Demo](https://www.saucedemo.com), a practice online store built for testing.

## About the site
Sauce Demo is a well-known practice site, and some of its test users (such as `problem_user` and `error_user`) are broken on purpose. I tested it as if it were a real store: every fault is logged with a severity based on how it affects customers, and anything that might be intended is logged as a question, not a bug.

Some findings go beyond the deliberately broken users. They affect the normal `standard_user` or one browser only:
- An order can be placed with an empty cart (#16)
- Reset App State empties the cart but leaves "Remove" on the items (#2)
- Login error messages are cut off (#3, and #7 in Firefox)
- The error icon covers Edge's show-password button (#1)
- The cart belongs to the browser, not the user: the next person to log in sees, and can order, the previous person's items (#32)
- Product photos stretch out of shape on narrow screens (#33)
- Checkout accepts a name and zip code made only of spaces, and places the order (#34)

## Results so far
Exploratory testing covered all six Sauce Demo test users in Edge, with the bugs also checked in Firefox. It found **29 bugs and 4 questions**. Checking the written test cases found 1 more bug (#34), and running them found 1 more question (#35), for **30 bugs and 5 questions** in all. Everything is logged as [GitHub Issues](../../issues).

| Severity | Bugs | What it means |
|---|---|---|
| Critical | 4 | The customer can't buy, or is charged wrongly |
| High | 7 | A main feature fails, but there is a workaround |
| Medium | 11 | Works incorrectly in a way customers would notice |
| Low | 8 | Cosmetic or minor |

| Test user | What I looked at | Bugs |
|---|---|---|
| `standard_user`, `locked_out_user` | A general first look at login, cart and checkout | 4, plus 3 questions |
| `problem_user` | The whole shopping path | 9 |
| `error_user` | Cart and checkout, and which failures show a message | 7 |
| `performance_glitch_user` | How slow each step is | 1 |
| `visual_user` | Every page side by side with `standard_user`, at four window sizes | 6 |
| All users except `locked_out_user` | Menu and logout follow-up, and switching users on the same browser | 2, plus 1 question |

`problem_user`'s count includes [#16](../../issues/16), an order placed with an empty cart, which affects every user.

The most serious findings:
- [#18](../../issues/18): `error_user` can never place an order. Finish does nothing and shows no message
- [#8](../../issues/8) and [#17](../../issues/17): three of the six products can't be added to the cart (`problem_user` and `error_user`)
- [#25](../../issues/25): `visual_user` sees wrong prices on the product list that change on every load, while the cart charges the real price

## What's here
- [Test plan](test-plan.md): purpose, scope, approach, and how bugs are tracked
- [Exploration notes](exploration-notes.md): exploratory testing sessions and charters (focused missions, one per test user), and what I found. It starts with a summary of how the testing is organized
- [Test cases](test-cases.md): 36 written test cases for login, cart, checkout and logout, with a table of which known bug stops each case for each test user
- [Edge test run](test-run-edge.md): the written cases run by hand in Edge. 28 passed, 7 failed because of bugs already logged, and 1 has no verdict until a question is answered
- [Firefox test run](test-run-firefox.md): the 22 High-priority cases run by hand in Firefox. 17 passed and 5 failed because of bugs already logged. No new findings
- [Automated tests](tests/README.md): Playwright tests for all 22 High-priority cases, run in Edge and Firefox. The whole suite runs for each of the five test users, and every result is checked against the user coverage table in the test cases. Each test step matches a step of the written case. Cases that fail because of a logged bug are marked as expected failures, so the suite stays green and flags a test when its bug is fixed.
  - **You need:** Node.js and Microsoft Edge (the tests use the Edge that's installed on the computer)
  - **Set up once:** `npm install`, then `npx playwright install firefox` (downloads the Firefox the tests use)
  - **Run:** `npm test` runs everything, about 6 minutes. For a quick try, `npx playwright test --project=edge --project=firefox` runs only `standard_user`. `npm run report` opens the report
- Bugs are logged as [GitHub Issues](../../issues)
- [Screenshots](screenshots/) of the findings, one folder per session or charter. Each file name starts with its issue number

## What's left
The testing set out in the [test plan](test-plan.md) is finished. What isn't covered:
- **Questions [#5](../../issues/5) and [#35](../../issues/35) are open.** They need an answer from a product owner, which a practice site doesn't have. [CHECKOUT-11](test-cases.md) has no verdict for the same reason (question #5).
- **The 14 Medium and Low cases are manual only.** The plan automates the High-priority cases. The Medium cases were run in Edge, not Firefox.
- **Edge and Firefox only.** Chrome, Safari and mobile weren't tested. Edge is built on the same engine as Chrome.
- **Sauce Demo can change.** It's a public site I don't control. Every result and bug has its date and browser, and the automated tests re-check the site each time they run.
