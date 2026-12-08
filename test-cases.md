# Written test cases: Sauce Demo

App: https://www.saucedemo.com
Author: Kristina
Status: Draft, started 2026-12-08. Login cases first, to agree the format. Cart, checkout and logout to follow.

See section 3 of the [test plan](test-plan.md) for how these cases fit in with exploratory and automated testing.

## How to read a case

- **ID:** area and number, for example `LOGIN-01`. Automated tests and run results refer to the case by this ID.
- **Priority:**
  - **High:** a path customers can't do without. Run in Edge and Firefox, and automated with Playwright.
  - **Medium:** run by hand in Edge. Rerun in Firefox only if something looks wrong.
  - **Low:** run by hand when there's time.
- **Preconditions:** what must be true before step 1.
- **Steps:** each step has its own expected result, so a failure points to the exact step.
- **Known issues:** logged bugs that affect the case. The case still fails while the bug is open. The note just saves you from logging it again.

All test users use the password `secret_sauce`.

Common precondition for every login case: the browser is on https://www.saucedemo.com, no one is logged in, and the Username and Password fields are empty.

---

## Login

| ID | Title | Priority |
|---|---|---|
| LOGIN-01 | Log in with a valid user | High |
| LOGIN-02 | Login with both fields empty asks for the username | High |
| LOGIN-03 | Login with no password asks for the password | High |
| LOGIN-04 | Login with no username asks for the username | High |
| LOGIN-05 | Login with a wrong password is refused | High |
| LOGIN-06 | Locked-out user can't log in and is told why | High |
| LOGIN-07 | Closing the error message clears the error state | Medium |
| LOGIN-08 | Each of the other test users can log in | Medium |

### LOGIN-01: Log in with a valid user

- **Priority:** High
- **Preconditions:** common precondition
- **Test data:** `standard_user` / `secret_sauce`

| # | Step | Expected result |
|---|---|---|
| 1 | Type `standard_user` in Username | The text shows in the field |
| 2 | Type `secret_sauce` in Password | The password shows as dots, not as text |
| 3 | Click Login | The product list opens: the address ends in `/inventory.html` and the page heading is "Products". No error message |

### LOGIN-02: Login with both fields empty asks for the username

- **Priority:** High
- **Preconditions:** common precondition

| # | Step | Expected result |
|---|---|---|
| 1 | Leave Username and Password empty and click Login | The login page stays open. Message: "Epic sadface: Username is required". Both fields turn red with an X icon |

- **Known issues:** question #4 (the message names only one of the two missing fields)

### LOGIN-03: Login with no password asks for the password

- **Priority:** High
- **Preconditions:** common precondition
- **Test data:** `standard_user`

| # | Step | Expected result |
|---|---|---|
| 1 | Type `standard_user` in Username, leave Password empty | The text shows in the field |
| 2 | Click Login | The login page stays open. Message: "Epic sadface: Password is required" |

### LOGIN-04: Login with no username asks for the username

- **Priority:** High
- **Preconditions:** common precondition
- **Test data:** `secret_sauce`

| # | Step | Expected result |
|---|---|---|
| 1 | Leave Username empty, type `secret_sauce` in Password | The password shows as dots |
| 2 | Click Login | The login page stays open. Message: "Epic sadface: Username is required" |

### LOGIN-05: Login with a wrong password is refused

- **Priority:** High
- **Preconditions:** common precondition
- **Test data:** `standard_user` / `wrong_password`

| # | Step | Expected result |
|---|---|---|
| 1 | Type `standard_user` in Username and `wrong_password` in Password | The password shows as dots |
| 2 | Click Login | The login page stays open. Message: "Epic sadface: Username and password do not match any user in this service". The message shows in full |
| 3 | Click the show-password eye in the Password field (Edge only) | The eye can be clicked and the password shows as text |

- **Known issues:** #7 (Firefox: the message is cut off at the top and bottom, so step 2 fails), #1 (Edge: the red X icon covers the show-password eye, so step 3 fails)

### LOGIN-06: Locked-out user can't log in and is told why

- **Priority:** High
- **Preconditions:** common precondition
- **Test data:** `locked_out_user` / `secret_sauce`

| # | Step | Expected result |
|---|---|---|
| 1 | Type `locked_out_user` in Username and `secret_sauce` in Password | The password shows as dots |
| 2 | Click Login | The login page stays open. Message: "Epic sadface: Sorry, this user has been locked out." |
| 3 | Type `https://www.saucedemo.com/inventory.html` in the address bar and press Enter | The product list doesn't open. The login page shows a message that you must be logged in |

### LOGIN-07: Closing the error message clears the error state

- **Priority:** Medium
- **Preconditions:** LOGIN-02 has just been run, so the "Username is required" message is showing

| # | Step | Expected result |
|---|---|---|
| 1 | Click the X at the right of the red message | The message disappears. Both fields go back to their normal color and the X icons in the fields disappear |
| 2 | Log in as `standard_user` / `secret_sauce` | The product list opens |

### LOGIN-08: Each of the other test users can log in

- **Priority:** Medium
- **Preconditions:** common precondition. Repeat the steps once for each user below, logging out (Menu > Logout) in between
- **Test data:** `problem_user`, `performance_glitch_user`, `error_user`, `visual_user`, each with `secret_sauce`

| # | Step | Expected result |
|---|---|---|
| 1 | Type the username and `secret_sauce`, then click Login | The product list opens with the heading "Products" and no error message. For `performance_glitch_user`, allow up to 10 seconds |

- **Known issues:** #24 (`performance_glitch_user`: the list takes 4-5 s to load with no loading indicator). The login itself passes. The delay is recorded under #24

---

## Cart

To follow.

## Checkout

To follow, including the data sets not tried in exploration: names with punctuation or accents, spaces only, very long values.

## Logout

To follow.
