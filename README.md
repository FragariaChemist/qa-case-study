# QA case study: Sauce Demo

A QA portfolio project testing [Sauce Demo](https://www.saucedemo.com), a practice online store built for testing.

## About the site
Sauce Demo is a well-known practice site, and some of its test users (such as `problem_user` and `error_user`) are broken on purpose. I tested it as if it were a real store: every fault is logged with a severity based on how it affects customers, and anything that might be intended is logged as a question, not a bug.

Some findings go beyond the deliberately broken users. They affect the normal `standard_user` or one browser only:
- An order can be placed with an empty cart (#16)
- Reset App State empties the cart but leaves "Remove" on the items (#2)
- Login error messages are cut off (#3, and #7 in Firefox)
- The error icon covers Edge's show-password button (#1)

## What's here
- [Test plan](test-plan.md): purpose, scope, approach, and how bugs are tracked
- [Exploration notes](exploration-notes.md): exploratory testing sessions and charters (focused missions, one per test user), and what I found. It starts with a summary of how the testing is organized
- Bugs are logged as [GitHub Issues](../../issues)
- [Screenshots](screenshots/) of the findings, one folder per session or charter

## Coming next
- Written test cases for login, cart, checkout and logout
- Automated tests with Playwright, run in Edge and Firefox
