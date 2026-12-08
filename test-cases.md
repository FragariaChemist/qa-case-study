# Written test cases: Sauce Demo

App: https://www.saucedemo.com
Author: Kristina
Status: Draft, started 2026-12-08. Login (LOGIN-01 to 07) and cart (CART-01 to 12) drafted. Checkout and logout to follow.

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

## Which users

Every case is written for, and run as, `standard_user`: the normal customer. The only exceptions are cases that need a particular kind of account. LOGIN-06 needs a locked-out account, and CART-10 needs a second customer.

Sauce Demo's other test users (`problem_user`, `error_user`, `performance_glitch_user`, `visual_user`) are broken on purpose, to give testers something to find. A real store wouldn't have them, so they aren't repeated through every written case. They're covered in three other places instead:
- **Exploratory testing:** one charter per user, in the [exploration notes](exploration-notes.md)
- **Automated tests:** the Playwright tests for the High cases run once for each user, so breadth costs no extra manual runs
- **[User coverage](#user-coverage):** a table at the end showing which logged bug stops each case for each user

So the known issues listed under a case are only the ones that affect `standard_user`.

All test users use the password `secret_sauce`.

---

## Login

**Common precondition for every login case:** the browser is on https://www.saucedemo.com, no one is logged in, and the Username and Password fields are empty.

| ID | Title | Priority |
|---|---|---|
| LOGIN-01 | Log in with a valid user | High |
| LOGIN-02 | Login with both fields empty asks for the username | High |
| LOGIN-03 | Login with no password asks for the password | High |
| LOGIN-04 | Login with no username asks for the username | High |
| LOGIN-05 | Login with a wrong password is refused | High |
| LOGIN-06 | Locked-out user can't log in and is told why | High |
| LOGIN-07 | Closing the error message clears the error state | Medium |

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

---

## Cart

**Common precondition for every cart case:**
- Open a new InPrivate window (Private in Firefox), so the cart starts empty. Logging out doesn't empty the cart (#32), and Reset App State leaves stale buttons (#2), so neither of those gives a clean start.
- Log in as `standard_user`. The product list is showing and the cart icon has no number.

**Products and prices** (from the cart and checkout pages, which use the real prices):

| Product | Price |
|---|---|
| Sauce Labs Backpack | $29.99 |
| Sauce Labs Bike Light | $9.99 |
| Sauce Labs Bolt T-Shirt | $15.99 |
| Sauce Labs Fleece Jacket | $49.99 |
| Sauce Labs Onesie | $7.99 |
| Test.allTheThings() T-Shirt (Red) | $15.99 |

| ID | Title | Priority |
|---|---|---|
| CART-01 | Add an item from the product list | High |
| CART-02 | Add an item from its product page | High |
| CART-03 | All six products can be added, and the cart lists them at the right prices | High |
| CART-04 | Remove an item on the cart page | High |
| CART-05 | Remove an item on the product list | High |
| CART-06 | Remove an item on its product page | Medium |
| CART-07 | Continue Shopping goes back to the list and keeps the cart | Medium |
| CART-08 | Sorting the list keeps the cart buttons on the right items | Medium |
| CART-09 | The cart is kept after logging out and back in as the same user | Medium |
| CART-10 | The cart belongs to the user: the next user starts with an empty cart | High |
| CART-11 | Checkout from the cart opens the information page | High |
| CART-12 | Checkout can't be started with an empty cart | High |

### CART-01: Add an item from the product list

- **Priority:** High
- **Preconditions:** common precondition

| # | Step | Expected result |
|---|---|---|
| 1 | Find Sauce Labs Backpack on the product list | It shows the price $29.99 and an "Add to cart" button |
| 2 | Click "Add to cart" under the Backpack | The button changes to "Remove". The cart icon shows 1 |
| 3 | Click the cart icon | The cart page lists Sauce Labs Backpack, quantity 1, $29.99, and nothing else |

### CART-02: Add an item from its product page

- **Priority:** High
- **Preconditions:** common precondition

| # | Step | Expected result |
|---|---|---|
| 1 | Click the name Sauce Labs Bike Light on the product list | The Bike Light's own page opens, with its photo, description, $9.99 and "Add to cart" |
| 2 | Click "Add to cart" | The button changes to "Remove". The cart icon shows 1 |
| 3 | Click "Back to products" | The list shows "Remove" under the Bike Light. The cart icon still shows 1 |
| 4 | Click the cart icon | The cart page lists Sauce Labs Bike Light, quantity 1, $9.99 |

### CART-03: All six products can be added, and the cart lists them at the right prices

- **Priority:** High
- **Preconditions:** common precondition

| # | Step | Expected result |
|---|---|---|
| 1 | Click "Add to cart" on each of the six products on the list, from top to bottom | Each button changes to "Remove" as you click it. The cart icon counts up by one each time, ending at 6 |
| 2 | Click the cart icon | The cart page lists all six products, each with quantity 1 and the price in the table above |

### CART-04: Remove an item on the cart page

- **Priority:** High
- **Preconditions:** common precondition, then add Sauce Labs Backpack and Sauce Labs Onesie from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Click the cart icon | The cart lists the Backpack and the Onesie. The cart icon shows 2 |
| 2 | Click "Remove" next to the Onesie | The Onesie disappears from the cart. The Backpack stays. The cart icon shows 1 |
| 3 | Click "Continue Shopping" | On the list, the Onesie shows "Add to cart" and the Backpack shows "Remove" |

### CART-05: Remove an item on the product list

- **Priority:** High
- **Preconditions:** common precondition, then add Sauce Labs Backpack and Sauce Labs Onesie from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Click "Remove" under the Onesie on the list | The button changes back to "Add to cart". The cart icon shows 1 |
| 2 | Click the cart icon | The cart lists only the Backpack |

### CART-06: Remove an item on its product page

- **Priority:** Medium
- **Preconditions:** common precondition, then add Sauce Labs Backpack from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Click the name Sauce Labs Backpack | The Backpack's page opens with a "Remove" button |
| 2 | Click "Remove" | The button changes to "Add to cart". The cart icon has no number |
| 3 | Click the cart icon | The cart is empty |

### CART-07: Continue Shopping goes back to the list and keeps the cart

- **Priority:** Medium
- **Preconditions:** common precondition, then add Sauce Labs Backpack from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Click the cart icon, then "Continue Shopping" | The product list opens. The Backpack shows "Remove". The cart icon shows 1 |
| 2 | Add Sauce Labs Bike Light, then click the cart icon | The cart lists the Backpack and the Bike Light. The cart icon shows 2 |

### CART-08: Sorting the list keeps the cart buttons on the right items

- **Priority:** Medium
- **Preconditions:** common precondition, then add Sauce Labs Backpack and Sauce Labs Onesie from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Choose "Price (high to low)" in the sort menu | The list is reordered, most expensive first: Fleece Jacket at the top, Onesie at the bottom |
| 2 | Look at the buttons | Only the Backpack and the Onesie show "Remove". The cart icon still shows 2 |
| 3 | Choose "Name (A to Z)" | The list goes back to alphabetical order. The Backpack and the Onesie still show "Remove" |

### CART-09: The cart is kept after logging out and back in as the same user

- **Priority:** Medium
- **Preconditions:** common precondition, then add Sauce Labs Backpack and Sauce Labs Onesie from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Menu > Logout | The login page opens |
| 2 | Log in again as `standard_user` | The product list opens. The cart icon shows 2, and the Backpack and the Onesie show "Remove" |
| 3 | Click the cart icon | The cart lists the Backpack and the Onesie |

### CART-10: The cart belongs to the user: the next user starts with an empty cart

- **Priority:** High
- **Run as:** two customers in the same window: `standard_user` first, then `visual_user` as the second customer. Sauce Demo has only one fault-free account, and `visual_user`'s faults are cosmetic, so they don't get in the way of this case
- **Preconditions:** common precondition

| # | Step | Expected result |
|---|---|---|
| 1 | Add Sauce Labs Backpack and Sauce Labs Bike Light from the list | The cart icon shows 2 |
| 2 | Menu > Logout, then log in as `visual_user` | The product list opens. The cart icon has no number and every product shows "Add to cart" |
| 3 | Click the cart icon | The cart is empty |

- **Known issues:** #32 (all users: the previous user's items are in the cart, so steps 2 and 3 fail)

### CART-11: Checkout from the cart opens the information page

- **Priority:** High
- **Preconditions:** common precondition, then add Sauce Labs Backpack from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Click the cart icon | The cart lists the Backpack, with a "Checkout" button |
| 2 | Click "Checkout" | The "Checkout: Your Information" page opens, with empty First Name, Last Name and Zip/Postal Code fields |

### CART-12: Checkout can't be started with an empty cart

- **Priority:** High
- **Preconditions:** common precondition (nothing in the cart)

| # | Step | Expected result |
|---|---|---|
| 1 | Click the cart icon | The cart page shows no items |
| 2 | Click "Checkout" | Checkout doesn't start: the button is disabled, or a message says the cart is empty |

- **Known issues:** #16 (all users: checkout starts and a whole order can be placed with an empty cart, so step 2 fails)

## Checkout

To follow, including the data sets not tried in exploration: names with punctuation or accents, spaces only, very long values.

## Logout

To follow.

---

## User coverage

What to expect when a case is run as each of Sauce Demo's test users. The automated tests run these combinations, and this table is what their results are checked against. It's built from the bugs found in exploratory testing.

- **–** no logged bug stops the case for that user
- **#n** the case fails because of that logged bug

`locked_out_user` can't log in, so it has no column. It's covered by LOGIN-06. The login error cases (LOGIN-02 to 07) don't depend on which account is used, so they aren't listed.

| Case | `standard_user` | `problem_user` | `error_user` | `performance_glitch_user` | `visual_user` |
|---|---|---|---|---|---|
| LOGIN-01 Log in | – | – | – | – (slow, #24) | – |
| CART-01 Add from list | – | – | – | – | #25 |
| CART-02 Add from product page | – | #10 | – | – | – |
| CART-03 All six products | – | #8 | #17 | – | – |
| CART-04 Remove on cart page | – | – | – | – | – |
| CART-05 Remove on list | – | #12 | #20 | – | – |
| CART-06 Remove on product page | – | #10, #12 | #20 | – | – |
| CART-07 Continue Shopping | – | – | – | – | – |
| CART-08 Sort with items in cart | – | #15 | #21 | – | – |
| CART-09 Cart kept over logout | – | – | – | – | – |
| CART-10 Cart belongs to the user | #32 | #32 | #32 | #32 | #32 |
| CART-11 Checkout from cart | – | – | – | – | – (#30 on narrow windows) |
| CART-12 No checkout with empty cart | #16 | #16 | #16 | #16 | #16 |

For `performance_glitch_user`, every step that loads the product list takes 4-5 seconds (#24). The cases still pass with a 10-second wait.

Bugs that only change how a page looks, such as #13 (every photo is a dog) and #27-#29 (`visual_user` layout), don't stop any step, so they aren't in the table.
