# Written test cases: Sauce Demo

App: https://www.saucedemo.com
Author: Kristina
Status: Draft, started 2026-12-08. Login (LOGIN-01 to 07), cart (CART-01 to 12), checkout (CHECKOUT-01 to 13) and logout (LOGOUT-01 to 04) drafted.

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

- **Known issues:** #3 (at step 3 the message is cut off at the top and bottom. The step only asks for a message, so it still passes. Whether the whole message can be read is checked in LOGOUT-02 and LOGOUT-03)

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

**The number on the cart icon** (top right of every page) is the total number of items in the cart. It's not the QTY column on the cart page, which shows how many of each product.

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
| 2 | Click "Add to cart" under the Backpack | The button changes to "Remove". The number on the cart icon shows 1 |
| 3 | Click the cart icon | The cart page lists Sauce Labs Backpack, quantity 1, $29.99, and nothing else |

### CART-02: Add an item from its product page

- **Priority:** High
- **Preconditions:** common precondition

| # | Step | Expected result |
|---|---|---|
| 1 | Click the name Sauce Labs Bike Light on the product list | The Bike Light's own page opens, with its photo, description, $9.99 and "Add to cart" |
| 2 | Click "Add to cart" | The button changes to "Remove". The number on the cart icon shows 1 |
| 3 | Click "Back to products" | The list shows "Remove" under the Bike Light. The number on the cart icon still shows 1 |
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
| 1 | Click the cart icon | The cart lists the Backpack and the Onesie. The number on the cart icon shows 2 |
| 2 | Click "Remove" next to the Onesie | The Onesie disappears from the cart. The Backpack stays. The number on the cart icon shows 1 |
| 3 | Click "Continue Shopping" | On the list, the Onesie shows "Add to cart" and the Backpack shows "Remove" |

### CART-05: Remove an item on the product list

- **Priority:** High
- **Preconditions:** common precondition, then add Sauce Labs Backpack and Sauce Labs Onesie from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Click "Remove" under the Onesie on the list | The button changes back to "Add to cart". The number on the cart icon shows 1 |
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
| 1 | Click the cart icon, then "Continue Shopping" | The product list opens. The Backpack shows "Remove". The number on the cart icon shows 1 |
| 2 | Add Sauce Labs Bike Light, then click the cart icon | The cart lists the Backpack and the Bike Light. The number on the cart icon shows 2 |

### CART-08: Sorting the list keeps the cart buttons on the right items

- **Priority:** Medium
- **Preconditions:** common precondition, then add Sauce Labs Backpack and Sauce Labs Onesie from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Choose "Price (high to low)" in the sort menu | The list is reordered, most expensive first: Fleece Jacket at the top, Onesie at the bottom |
| 2 | Look at the buttons | Only the Backpack and the Onesie show "Remove". The number on the cart icon still shows 2 |
| 3 | Choose "Name (A to Z)" | The list goes back to alphabetical order. The Backpack and the Onesie still show "Remove" |

### CART-09: The cart is kept after logging out and back in as the same user

- **Priority:** Medium
- **Preconditions:** common precondition, then add Sauce Labs Backpack and Sauce Labs Onesie from the list

| # | Step | Expected result |
|---|---|---|
| 1 | Menu > Logout | The login page opens |
| 2 | Log in again as `standard_user` | The product list opens. The number on the cart icon shows 2, and the Backpack and the Onesie show "Remove" |
| 3 | Click the cart icon | The cart lists the Backpack and the Onesie |

### CART-10: The cart belongs to the user: the next user starts with an empty cart

- **Priority:** High
- **Run as:** two customers in the same window: `standard_user` first, then `visual_user` as the second customer. Sauce Demo has only one fault-free account, and `visual_user`'s faults are cosmetic, so they don't get in the way of this case
- **Preconditions:** common precondition

| # | Step | Expected result |
|---|---|---|
| 1 | Add Sauce Labs Backpack and Sauce Labs Bike Light from the list | The number on the cart icon shows 2 |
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

**Common precondition for every checkout case:**
- Open a new InPrivate window (Private in Firefox) and log in as `standard_user`. The cart is empty.
- Add the items the case names from the product list, click the cart icon, then click "Checkout". The "Checkout: Your Information" page is showing, with First Name, Last Name and Zip/Postal Code empty.

**Valid data set:** First Name `Test`, Last Name `Customer`, Zip/Postal Code `12345`. The other data sets come from section 4 of the [test plan](test-plan.md).

**Tax** is 8% of the item total, rounded to the cent. Prices are in the table under [Cart](#cart).

| ID | Title | Priority |
|---|---|---|
| CHECKOUT-01 | Place an order for one item, from start to finish | High |
| CHECKOUT-02 | Totals are right with several items | High |
| CHECKOUT-03 | Totals are right with all six products | Medium |
| CHECKOUT-04 | First Name is required | High |
| CHECKOUT-05 | Last Name is required | High |
| CHECKOUT-06 | Zip/Postal Code is required | High |
| CHECKOUT-07 | All fields empty | Medium |
| CHECKOUT-08 | Names with punctuation and accents are accepted | Medium |
| CHECKOUT-09 | Fields with only spaces are rejected | Medium |
| CHECKOUT-10 | Very long values don't break the page or the receipt | Low |
| CHECKOUT-11 | Letters in the zip code | Low |
| CHECKOUT-12 | Cancel on the information page goes back to the cart | Medium |
| CHECKOUT-13 | Cancel on the overview page keeps the cart | Medium |

### CHECKOUT-01: Place an order for one item, from start to finish

- **Priority:** High
- **Preconditions:** common precondition, with Sauce Labs Bolt T-Shirt in the cart

| # | Step | Expected result |
|---|---|---|
| 1 | Fill in the valid data set | Each value shows in its field |
| 2 | Click "Continue" | The "Checkout: Overview" page opens. It lists the Bolt T-Shirt, quantity 1, $15.99, with payment and shipping information |
| 3 | Check the totals | Item total: $15.99. Tax: $1.28. Total: $17.27 |
| 4 | Click "Finish" | The "Checkout: Complete!" page shows "Thank you for your order!". The cart icon has no number |
| 5 | Click "Generate PDF order" and open the downloaded PDF | An "Order Receipt" with today's date. Ship To: `Test Customer`, `12345`. Items: Sauce Labs Bolt T-Shirt, $15.99. Item total $15.99, Tax $1.28, Total $17.27 |
| 6 | Click "Back Home" | The product list opens. Every product shows "Add to cart" |
| 7 | Click the cart icon | The cart is empty |

### CHECKOUT-02: Totals are right with several items

- **Priority:** High
- **Preconditions:** common precondition, with Sauce Labs Backpack, Sauce Labs Bike Light and Sauce Labs Onesie in the cart

| # | Step | Expected result |
|---|---|---|
| 1 | Fill in the valid data set and click "Continue" | The overview lists the Backpack ($29.99), the Bike Light ($9.99) and the Onesie ($7.99), each with quantity 1 |
| 2 | Check the totals | Item total: $47.97. Tax: $3.84. Total: $51.81 |

### CHECKOUT-03: Totals are right with all six products

- **Priority:** Medium
- **Preconditions:** common precondition, with all six products in the cart
- **Why:** the larger total checks the tax rounding. 8% of $129.94 is $10.3952, which should round to $10.40

| # | Step | Expected result |
|---|---|---|
| 1 | Fill in the valid data set and click "Continue" | The overview lists all six products, each with quantity 1 and its price |
| 2 | Check the totals | Item total: $129.94. Tax: $10.40. Total: $140.34 |

### CHECKOUT-04: First Name is required

- **Priority:** High
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart

| # | Step | Expected result |
|---|---|---|
| 1 | Leave First Name empty. Type `Customer` in Last Name and `12345` in Zip/Postal Code | Each value shows in its field. First Name stays empty |
| 2 | Click "Continue" | The information page stays open. Message: "Error: First Name is required" |

### CHECKOUT-05: Last Name is required

- **Priority:** High
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart

| # | Step | Expected result |
|---|---|---|
| 1 | Type `Test` in First Name and `12345` in Zip/Postal Code. Leave Last Name empty | Each value shows in its field |
| 2 | Click "Continue" | The information page stays open. Message: "Error: Last Name is required" |

### CHECKOUT-06: Zip/Postal Code is required

- **Priority:** High
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart

| # | Step | Expected result |
|---|---|---|
| 1 | Type `Test` in First Name and `Customer` in Last Name. Leave Zip/Postal Code empty | Each value shows in its field |
| 2 | Click "Continue" | The information page stays open. Message: "Error: Postal Code is required" |

### CHECKOUT-07: All fields empty

- **Priority:** Medium
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart

| # | Step | Expected result |
|---|---|---|
| 1 | Leave all three fields empty and click "Continue" | The information page stays open. A message names the first missing field: "Error: First Name is required" |

- **Known issues:** question #4 (the message names only one of the three missing fields)

### CHECKOUT-08: Names with punctuation and accents are accepted

- **Priority:** Medium
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart
- **Test data:** First Name `José`, Last Name `O'Brien-Smith`, Zip/Postal Code `12345`

| # | Step | Expected result |
|---|---|---|
| 1 | Type the test data | Each value shows in its field exactly as typed, including the accent, the apostrophe and the hyphen |
| 2 | Click "Continue" | The overview opens. No error message |
| 3 | Click "Finish" | "Thank you for your order!" |

### CHECKOUT-09: Fields with only spaces are rejected

- **Priority:** Medium
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart
- **Test data:** one space in each field

| # | Step | Expected result |
|---|---|---|
| 1 | Type one space in First Name, Last Name and Zip/Postal Code | The fields look empty |
| 2 | Click "Continue" | The information page stays open with a "required" message, the same as for an empty field. A name made of spaces isn't a name |

- **Known issues:** #34 (all users: the spaces are accepted, the overview opens, and Finish places the order, so step 2 fails). Found by script on 2026-12-08, in Edge and Firefox. The PDF receipt for that order has a blank Ship To: no name and no zip code (checked by script on 2026-12-09, Edge)

### CHECKOUT-10: Very long values don't break the page or the receipt

- **Priority:** Low
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart
- **Test data:** First Name and Last Name: 100 characters each (`Abcdefghij` typed 10 times). Zip/Postal Code: 25 digits (`1234567890123456789012345`)
- **Checked by script on 2026-12-08** in Edge and Firefox: there's no length limit, the text scrolls inside each field, and the order completes. The receipt step was checked on 2026-12-09 in Edge: the long names wrap onto extra lines and nothing is cut off. Passes

| # | Step | Expected result |
|---|---|---|
| 1 | Paste the test data into the three fields | Either the full value is accepted, or the field stops at a set length. The text stays inside its field and nothing on the page overlaps |
| 2 | Click "Continue" | Either the overview opens, or a message says which field is too long. No blank page or browser error |
| 3 | If the overview opened, click "Finish" | "Thank you for your order!" |
| 4 | Click "Generate PDF order" and open the downloaded PDF | Ship To shows the full names and zip code, as accepted in step 1. Long values wrap onto extra lines inside the page. Nothing is cut off and nothing overlaps the items or totals |

### CHECKOUT-11: Letters in the zip code

- **Priority:** Low
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart
- **Test data:** First Name `Test`, Last Name `Customer`, Zip/Postal Code `abc`
- **No agreed expected result.** Whether the zip code should be checked is an open question for the product owner (#5). Record what happens. If the product owner answers, put the answer here as the expected result

| # | Step | Expected result |
|---|---|---|
| 1 | Type the test data and click "Continue" | Today the overview opens, with no message (Session 1, and checked by script on 2026-12-08). Pending #5 |

### CHECKOUT-12: Cancel on the information page goes back to the cart

- **Priority:** Medium
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart

| # | Step | Expected result |
|---|---|---|
| 1 | Type `Test` in First Name, then click "Cancel" | The cart page opens and still lists the Backpack. The number on the cart icon shows 1 |

### CHECKOUT-13: Cancel on the overview page keeps the cart

- **Priority:** Medium
- **Preconditions:** common precondition, with Sauce Labs Backpack in the cart

| # | Step | Expected result |
|---|---|---|
| 1 | Fill in the valid data set and click "Continue" | The overview opens |
| 2 | Click "Cancel" | The order isn't placed. The product list opens, and the number on the cart icon still shows 1 |
| 3 | Click the cart icon | The cart still lists the Backpack |

## Logout

**Common precondition for every logout case:** open a new InPrivate window (Private in Firefox) and log in as `standard_user`. The product list is showing.

Logging out doesn't empty the cart. That's covered under [Cart](#cart): CART-09 (the same user gets their cart back) and CART-10 (the next user must not see it, #32).

| ID | Title | Priority |
|---|---|---|
| LOGOUT-01 | Log out from the menu | High |
| LOGOUT-02 | Back after logging out doesn't reopen the store | High |
| LOGOUT-03 | Store pages can't be opened by typing their address after logging out | High |
| LOGOUT-04 | Log out in the middle of checkout | Medium |

### LOGOUT-01: Log out from the menu

- **Priority:** High
- **Preconditions:** common precondition

| # | Step | Expected result |
|---|---|---|
| 1 | Click the menu button (three lines, top left) | The menu opens and lists Logout |
| 2 | Click Logout | The login page opens: the address is `https://www.saucedemo.com/`, Username and Password are empty, and there's no message |

### LOGOUT-02: Back after logging out doesn't reopen the store

- **Priority:** High
- **Preconditions:** common precondition, then Menu > Logout

| # | Step | Expected result |
|---|---|---|
| 1 | Click the browser's Back button | The login page stays open, and the product list doesn't show. A message says you need to log in, and the whole message can be read |

- **Known issues:** #3 (the message is cut off at the top and bottom, so step 1 fails). Question #6 (the message shows a technical page path and turns both fields red)

### LOGOUT-03: Store pages can't be opened by typing their address after logging out

- **Priority:** High
- **Preconditions:** common precondition, then Menu > Logout
- **Test data:** these addresses, each typed in the address bar after `https://www.saucedemo.com`

| # | Step | Expected result |
|---|---|---|
| 1 | Go to `/inventory.html` (product list) | The login page opens instead, with a message saying you need to log in. The whole message can be read |
| 2 | Go to `/inventory-item.html?id=4` (a product page) | Same as step 1 |
| 3 | Go to `/cart.html` (cart) | Same as step 1 |
| 4 | Go to `/checkout-step-one.html` (Your Information) | Same as step 1 |
| 5 | Go to `/checkout-step-two.html` (overview) | Same as step 1 |
| 6 | Go to `/checkout-complete.html` (order confirmation) | Same as step 1 |

- **Known issues:** #3 (the message is cut off on every page except the cart, so steps 1, 2, 4, 5 and 6 fail. Access is blocked on all six). Question #6

### LOGOUT-04: Log out in the middle of checkout

- **Priority:** Medium
- **Preconditions:** common precondition, then add Sauce Labs Backpack from the list, click the cart icon, click "Checkout", and type `Test` in First Name

| # | Step | Expected result |
|---|---|---|
| 1 | Menu > Logout | The login page opens, with Username and Password empty |
| 2 | Click the browser's Back button | The checkout page doesn't reopen. The login page stays open with a message saying you need to log in, and the whole message can be read |
| 3 | Log in again as `standard_user` | The product list opens. The number on the cart icon shows 1, and the Backpack shows "Remove" |
| 4 | Click the cart icon, then "Checkout" | The cart lists the Backpack. The "Checkout: Your Information" page opens with every field empty: `Test` from before the logout isn't kept |

- **Known issues:** #3 (the message in step 2 is cut off, so step 2 fails). Question #6

---

## User coverage

What to expect when a case is run as each of Sauce Demo's test users. The automated tests run these combinations, and this table is what their results are checked against. It's built from the bugs found in exploratory testing.

- **–** no logged bug stops the case for that user
- **#n** the case fails because of that logged bug

`locked_out_user` can't log in, so it has no column. It's covered by LOGIN-06. The login error cases (LOGIN-02 to 07) and the checkout data cases (CHECKOUT-07 to 11) don't depend on which account is used, so they aren't listed.

| Case | `standard_user` | `problem_user` | `error_user` | `performance_glitch_user` | `visual_user` |
|---|---|---|---|---|---|
| LOGIN-01 Log in | – | – | – | – (slow, #24) | – |
| CART-01 Add from list | – | – | – | – | #25 |
| CART-02 Add from product page | – | #10 | #23 | – | – |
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
| CHECKOUT-01 One item, start to finish | – | #8, #9 | #17, #19, #18 | – | – |
| CHECKOUT-02 Totals, several items | – | #9 | #19 | – | – |
| CHECKOUT-03 Totals, all six products | – | #8, #9 | #17, #19 | – | – |
| CHECKOUT-04 First Name required | – | #9 | #19 | – | – |
| CHECKOUT-05 Last Name required | – | – | #22 | – | – |
| CHECKOUT-06 Zip required | – | #9 | #19 | – | – |
| CHECKOUT-12 Cancel on information page | – | – | – | – | – |
| CHECKOUT-13 Cancel on overview | – | #9 | #19 | – | – |
| LOGOUT-01 Log out from the menu | – | – | – | – | – |
| LOGOUT-02 Back after logout | #3 | #3 | #3 | #3 | #3 |
| LOGOUT-03 Store pages by address | #3 | #3 | #3 | #3 | #3 |
| LOGOUT-04 Log out during checkout | #3 | #3 | #3 | #3 (slow, #24) | #3 |

The checkout rows were checked by script on 2026-12-08, for all five users in Edge (`standard_user` in Firefox too). They match the table. The logout rows were checked the same way on 2026-12-09, and they match too. The CHECKOUT-01 receipt step was checked by script on 2026-12-09 in Edge, for the three users it passes for: the receipt is right for each.

For `problem_user`, #9 makes Last Name type into First Name, so any case that fills in the form fails there. For `error_user`, #19 stops anything being typed in Last Name. #22 lets the form continue without it, and then #18 stops Finish. CHECKOUT-01 also uses the Bolt T-Shirt, which these two users can't add to the cart at all (#8, #17), so for them the overview is empty before the form problems even start.

For `performance_glitch_user`, every step that loads the product list takes 4-5 seconds (#24). The cases still pass with a 10-second wait.

For `error_user`, every product page is missing its description (#23, the part that fails to render), so CART-02 fails at step 1. Found when the automated tests were first run for every user on 2026-12-18, in Edge and Firefox.

Bugs that only change how a page looks, such as #13 (every photo is a dog) and #27-#29 (`visual_user` layout), don't stop any step, so they aren't in the table.
