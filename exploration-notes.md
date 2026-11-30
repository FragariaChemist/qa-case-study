# Exploration notes: Sauce Demo

> **Where we left off (2026-11-30):** Test plan done (`test-plan.md`). Session 1 is complete: bugs #1, #2, #3 and #7, questions #4-#6. Session 2: the warm-up passed, and Charter A (`problem_user`) is complete: 9 bugs logged as #8-#16 with screenshots, all rechecked in Firefox. Next: Charter B (`error_user`, with DevTools Console open), then Charters C and D, then write the formal test cases.

App: https://www.saucedemo.com (practice store built for testing)
Session 1, 2026-11-23. Kristina's first-look notes, kept close to her own words.

## Login page

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | Clicked Login with username and password empty | Both fields turned red with red X icons on the right. Red message under them: "Epic sadface: Username is required" | Works, but both fields are required and the message only names username. **Observation:** should it say both are required? |
| 2 | Username only, then Login | Message changed to "Password is required" | Looks OK |
| 3 | Password only, then Login | Message said "Username is required" | Looks OK |
| 4 | Correct username and password (without closing the error first) | Logged in | Looks OK |
| 5 | `standard_user` with a wrong password | "Username and password do not match any user in this service" | Looks correct |
| 6 | Clicked the X on the red message | Message cleared, fields went back to their normal color | Looks OK |
| 7 | `locked_out_user` / `secret_sauce` | "Sorry, this user has been locked out." | Looks correct: blocked, with a clear reason |

## Product list and product page (`standard_user`)

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | Every option in the sort dropdown | Each sorted correctly | Looks OK |
| 2 | Clicked a product's name, and its photo | Both open a page for just that item, with description and price | Looks OK |
| 3 | Add to cart on the product page | Button turned into a red Remove button; a number in a red circle appeared on the cart icon (top right) | Looks OK |

## Cart

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | Clicked the cart icon | Cart page lists the item with quantity and price; Remove and Continue Shopping (lower left), Checkout in green (right) | Looks OK |
| 2 | Remove | Works | Looks OK |
| 3 | Continue Shopping | Works | Looks OK |

## Checkout: your information

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | Clicked Checkout | Page asks for first name, last name and zip code | Looks OK |
| 2 | Typed letters in the zip code field | Accepted, no error | **Observation:** no zip code format check (does a later step catch it?) |
| 3 | Left one field blank | Red error names the missing field | Looks OK |
| 4 | Left two fields blank | Error names only one of them | Same pattern as login |

## Checkout: overview and finish

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | Continue to the overview page | Right item and price; tax and total correct ($15.99 + $1.28 tax = $17.27); free shipping; payment info already filled in | Looks OK |
| 2 | Finish | "Thank you for your order", cart icon empty | Looks OK |
| 3 | PDF receipt | Generated with the correct name, item, price, tax and total. Zip code shows as "abc" | Confirms letters in the zip code are accepted all the way through |
| 4 | Back Home | Returns to the product list | Looks OK |

## Menu

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | Reset App State with an item in the cart | Item removed from the cart, cart number gone. But the item's button still says "Remove" even though the cart is empty | **Bug:** page and cart are out of sync |
| 2 | Logout | Works | Looks OK |
| 3 | Browser Back after logout | Stays on the login page (good). Shows "Epic sadface: You can only access '/inventory.html' when you are logged in". Text is cut off at the top and bottom, and both fields turn red | Access is blocked correctly. **Bug:** message text is clipped. **Observation:** wording isn't user friendly |

## Possible bugs (logged as GitHub Issues #1-#3, plus #7)
- **Password "view" eye is blocked by the error X.** After a wrong-password error, the red X icon sits on top of the eye, so you can't click it to reveal the password. (`standard_user`, login page) **Update 2026-11-25:** the eye is Edge's own show-password button (it only shows while typing in the field), so this is Edge only. Reproduced; see Issue #1.
- **Reset App State doesn't reset the "Remove" buttons.** The cart empties, but the item's button still says "Remove". (`standard_user`, product list)
- **Logged-out message is cut off.** After logout + browser Back, the error text is clipped at the top and bottom. (`standard_user`, login page)
- **Wrong-password error is cut off in Firefox.** (Found 2026-11-25 during the Firefox recheck.) The message wraps to three lines and the top and bottom are clipped. Fine in Edge. Probably the same fixed-height error box as the logged-out message. The logged-out message is cut off in Firefox too. See Issues #7 and #3.

## Observations (not bugs, questions for the product owner; Issues #4-#6)
- Form validation reports one missing field at a time, not all of them (login page and checkout page).
- Zip code accepts letters, and they print on the receipt ("abc"). Is any format expected?
- Logged-out message shows a technical path ("/inventory.html") and turns the fields red although the user typed nothing wrong. Suggest plain wording like "Please log in to continue."

# Session 2: the other test users

Planned 2026-11-27. Main browser Edge; recheck anything odd in Firefox before logging it.

**How each session works:** log in as the user and walk the same path as Session 1 (login, product list, product page, cart, checkout, receipt, menu, logout). Anything that differs from `standard_user` goes in the table. To compare side by side, keep `standard_user` logged in in a normal Edge window and the test user in an InPrivate window (Ctrl+Shift+N), since each window keeps its own login.

## Warm-up: product list buttons (`standard_user`, 10 min)

**Charter:** Explore Add to cart and Remove *on the product list page* to find out whether they match what the product page does. This fills the gap from Session 1 and sets the baseline for the other users.

Ideas to try:
- Add two or three items from the list; check the cart number and the cart page
- Remove one from the list; does the product page agree, and the cart?
- Add from the list, Remove from the product page (and the other way round)
- Sort the list after adding; do the buttons still match?

Run 2026-11-30, Edge.

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | Added 3 items from the product list | Cart number went to 3; all 3 items listed on the cart page | Looks OK |
| 2 | Removed 1 item from the list | Cart number dropped; that item's product page shows "Add to cart"; cart page correct | Looks OK |
| 3 | Added from the list, removed on the product page (and the other way round) | Buttons, cart number and cart page all stayed in sync | Looks OK |
| 4 | Sorted Price (high to low) with 2 items in the cart | Remove buttons stayed on the right items | Looks OK |

**Result:** the list and product page buttons agree with each other and with the cart. This is the baseline for the other users.

## Charter A: `problem_user` (45 min)

**Charter:** Explore the whole shopping path as `problem_user` to find which features break compared with `standard_user`.

Ideas to try:
- Product photos and names: does each one open the right item?
- Sorting: does every option actually sort?
- Add to cart and Remove, from both the list and the product page
- Checkout form: type in each field and check what you typed is what shows
- Do the overview page and receipt show the right item, price and total?

Run 2026-11-30, Edge (InPrivate, `standard_user` open alongside).

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | Compared the product list with `standard_user` | Every product photo is the same picture of a dog. Names and prices look the same | **Bug:** customers can't see what they're buying |
| 2 | Clicked product names and photos on the list | Each opens a *different* item. E.g. Backpack (name or photo) opens the Fleece Jacket. On the page that opens, the photo matches that (wrong) item | **Bug:** links go to the wrong product |
| 3 | Clicked the Fleece Jacket (name or photo) | Opens an "ITEM NOT FOUND" page (`/inventory-item.html?id=6`): dog photo, a description that reads like a phone recording ("your call could not be completed as dialled... 4 T 1"), and price "$√-1" | **Bug:** broken link to a non-existent item, and the page shows nonsense instead of a proper "not found" message |
| 4 | Add to cart on the ITEM NOT FOUND page, then opened the cart | Cart number went up, but the cart page is empty | **Bug:** you can add an item that doesn't exist; cart number and cart disagree |
| 5 | Remove on the ITEM NOT FOUND page | Nothing happens; cart number stays. Back on the list, no item shows a Remove button | **Bug:** the phantom item can't be removed, so the cart number is stuck |
| 6 | Menu > Reset App State, to clear the stuck number | Cart number clears | Reset App State looks like a testing aid, not something a customer would use. As a customer, there's no way to clear the stuck number |
| 7 | Logged out and back in as `problem_user` | Cart number still shows | The stuck number survives logout; confirms **high** severity |
| 8 | Clicked each product name to map where it goes | Backpack → Fleece Jacket; Bolt T-Shirt → Onesie; Onesie → Red T-Shirt; Bike Light → Bolt T-Shirt; Fleece Jacket → ITEM NOT FOUND; Red T-Shirt → Backpack | Full map for the wrong-link bug (row 2). No item opens its own page |
| 9 | Each of the 4 sort options | The dropdown opens; clicking an option closes it, but the option isn't selected and the list doesn't re-sort | **Bug:** sorting doesn't work at all |
| 10 | Add to cart on all 6 from the list | Works for Backpack, Onesie, Bike Light. Does nothing for Bolt T-Shirt, Fleece Jacket, Red T-Shirt | **Bug:** half the products can't be added from the list |
| 11 | Remove on the list for the 3 added items | Does nothing for all 3 | **Bug:** can't remove anything from the list |
| 12 | Remove on the cart page | Works | Workaround for row 11 |
| 13 | Add to cart on the product pages of Bolt T-Shirt, Fleece Jacket and Red T-Shirt | Does nothing on all 3 | **Bug (critical):** 3 of the 6 products can't be bought at all |
| 14 | Remove on a product page (Onesie) | Does nothing. The list page does show Remove for the Onesie, so the add itself registered | **Bug:** Remove doesn't work on the product page either; only the cart page can remove |
| 15 | Cart page with several items | Names and prices correct | Looks OK |
| 16 | Checkout: typed a first name, then moved to Last Name and typed | Each letter typed in Last Name replaces the whole First Name (only the last letter shows there); Last Name stays empty | **Bug (critical):** last name can't be entered, so checkout can't continue. No one can complete an order as `problem_user` |
| 17 | Reset, added only the phantom item, opened the (empty) cart, clicked Checkout | Checkout page opens | **Possible bug:** checkout starts with an empty cart. Then blocked by row 16 |
| 18 | Same as row 17, as `standard_user` | Completes a whole order with an empty cart | **Bug (all users, not just `problem_user`):** an order can be placed with nothing in it |
| 19 | Clicked straight into Last Name (First Name empty) and typed | Letters still go into First Name | Confirms row 16 doesn't depend on typing First Name first |
| 20 | Menu: All Items, Logout, browser Back after logout | All the same as `standard_user` in Session 1 | Looks OK |
| 21 | "Back to products" link on a product page | Returns to the list | Looks OK |

**Firefox recheck (2026-11-30):** every bug above behaves the same in Firefox (same photos, same wrong links and ITEM NOT FOUND page, sort does nothing, Bolt T-Shirt can't be added, Remove does nothing on the list, phantom item survives logout, Last Name writes into First Name, empty order completes as `standard_user`).

**Logged as GitHub Issues (2026-11-30):**
- Critical: #8 (3 products can't be added anywhere, rows 10 and 13), #9 (Last Name writes into First Name, rows 16 and 19)
- High: #10 (wrong links, rows 2 and 8), #11 (phantom item stuck in the cart, rows 4-7), #12 (Remove only works on the cart page, rows 11, 12 and 14)
- Medium: #13 (same dog photo, row 1), #14 (ITEM NOT FOUND page, row 3), #15 (sorting does nothing, row 9), #16 (empty order can be placed, all users, rows 17 and 18)

## Charter B: `error_user` (45 min)

**Charter:** Explore cart and checkout as `error_user` to find which actions fail, and whether the site tells the customer something went wrong.

Ideas to try:
- Every button once: Add to cart, Remove, sort, Checkout, Continue, Finish
- When something does nothing, is there a message, or does it fail silently?
- Open DevTools (F12) > Console and note any red errors that appear when a button fails
- Can the customer still finish an order some other way (the workaround decides the severity)?

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | | | |

## Charter C: `performance_glitch_user` (30 min)

**Charter:** Explore the main path as `performance_glitch_user` to find which steps are slow, how slow, and whether anything breaks while waiting.

Ideas to try:
- Time each step with a stopwatch (or DevTools > Network, "Finish" time at the bottom): login, opening a product, cart, checkout, Finish, logout. Time the same steps as `standard_user` to compare
- Click a button twice while the page is still loading; does it add the item twice or break?
- Press Back or refresh during a slow load
- Is there any sign that something is loading, or does the page just look frozen?

These timings also set the wait times for the Playwright tests later.

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | | | |

## Charter D: `visual_user` (30 min)

**Charter:** Compare each page as `visual_user` side by side with `standard_user` to find what looks wrong or out of place.

Ideas to try:
- Go page by page, side by side: logo, product photos, prices, buttons, cart icon, menu
- Check that prices and names match between the two users, not only how they look
- Resize the window narrower and wider; does anything overlap or move oddly?
- Take a screenshot of each difference you find (needed for the Issue anyway)

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | | | |

## Session 2 wrap-up
- Bugs found (log as GitHub Issues with severity, after the Firefox recheck):
- Questions for the product owner:
- Ideas for written test cases:
