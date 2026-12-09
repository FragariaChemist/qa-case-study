# Exploration notes: Sauce Demo

> **Where we left off (2026-12-07):** Test plan done (`test-plan.md`). Session 1 is complete: bugs #1, #2, #3 and #7, questions #4-#6. Session 2: the warm-up passed, Charter A (`problem_user`) is complete: 9 bugs logged as #8-#16 with screenshots, all rechecked in Firefox. Charter B (`error_user`) is complete: 7 bugs logged as #17-#23, screenshots are in `screenshots/charter-b/` and linked in the issues, all rechecked in Firefox. Charter C (`performance_glitch_user`) is complete: 1 bug logged as #24 (product list takes 4-5 s with no loading indicator), timings and a 10 s Playwright wait are in the Charter C section. Charter D (`visual_user`) is complete: 6 bugs logged as #25-#30 (wrong list prices, dog photo, cart icon, indented names, protruding button, Checkout button on the cart page). The follow-up (menu and logout for `error_user`, `performance_glitch_user` and `visual_user`) is complete: bug #32 (the cart is shared between users on the same browser), question #31 (no sign of who is logged in), and a comment on #3 (affects all users, cut off only when logging out from the product list). Reset App State was left out as a testing aid. Session 2 wrap-up is finished (2026-12-08). Firefox recheck by hand is complete (2026-12-07): #24-#30 and #32 all reproduce, and it found bug #33 (product photos stretch on narrow screens, all users, both browsers). Still to do: the checkout data sets from the test plan (special characters, spaces only, very long values) were not tried, so cover them in the written test cases. **Next step:** write the formal test cases in `test-cases.md` (ID, title, priority, preconditions, steps, expected result per step; see section 3 of the test plan). Login cases LOGIN-01 to LOGIN-07 cart cases CART-01 to CART-12 and checkout cases CHECKOUT-01 to CHECKOUT-13 are drafted (2026-12-08). The checkout cases were checked by script in Edge (all users) and Firefox (`standard_user`). That found bug #34: checkout accepts only spaces for name and zip code. Logout cases LOGOUT-01 to LOGOUT-04 are drafted and checked by script the same way (2026-12-09): no new bugs, but the logged-out message (#3) is cut off for every store page except the cart. Next: think about a PDF receipt step: the confirmation page has a "Generate PDF order" button, and the receipt shows the name and zip code. It could be added to CHECKOUT-01, and to CHECKOUT-09 to show the blank name from #34. After that: run them in Edge, then the High-priority ones in Firefox, then automate the High-priority ones with Playwright.

App: https://www.saucedemo.com (practice store built for testing)

## How the testing is organized

- **Session:** a block of testing time.
- **Charter:** a short, focused mission inside a session (30 to 45 minutes), with one test user and one goal, for example "explore cart and checkout as `error_user` to find which actions fail". Each charter has its own table below: what I tried, what happened, my take.

| Session | What it covered | Findings |
|---|---|---|
| Session 1 (2026-11-23) | General first look at login, cart and checkout with `standard_user` and `locked_out_user`. No charters | Bugs #1, #2, #3, #7. Questions #4-#6 |
| Session 2, Charter A | `problem_user` | Bugs #8-#16 |
| Session 2, Charter B | `error_user` | Bugs #17-#23 |
| Session 2, Charter C | `performance_glitch_user` | Bug #24 |
| Session 2, Charter D | `visual_user` | Bugs #25-#30 |
| Session 2, follow-up (2026-12-07) | Menu and logout for `error_user`, `performance_glitch_user`, `visual_user`. Firefox recheck of #24-#30 and #32 | Bugs #32, #33, question #31 |

Where to find things:
- Bugs and questions are [GitHub Issues](../../issues), labelled `bug` or `question`, plus a severity label (Critical, High, Medium, Low). Severity is based on what the customer can still do. See section 7 of the [test plan](test-plan.md).
- Screenshots are in the `screenshots/` folder, one subfolder per session or charter.
- A **bug** is something that clearly fails. A **question** is something that might be intended and needs an answer from the product owner.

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
| 1 | Add to cart on the list page: Sauce Labs Bolt T-Shirt | Button did nothing. No message on the page. Console: red `Uncaught Error: Failed to add item to the cart.` | Silent failure: the customer isn't told. Need to check for a workaround (product page) |
| 2 | Add to cart on the list page: Sauce Labs Fleece Jacket | Same: nothing happens, same console error | Same as row 1 |
| 3 | Add to cart on the list page: Test.allTheThings() T-Shirt (Red) | Same: nothing happens, same console error | Same as row 1. Three of six products fail the same way |
| 4 | Add to cart on the list page: Backpack, Bike Light, Onesie | All three added, correct items in the cart | Works. Only 3 of 6 products are affected |
| 5 | Add to cart from the product page: Bolt T-Shirt, Fleece Jacket, Red T-Shirt | All three fail the same way: nothing happens, no message. Console: `Uncaught Error: Failed to add item to the cart.` | No workaround on the product page, so these 3 products can't be bought at all |
| 6 | Opened a product page by clicking an item's image or name on the list | Console shows red `Error: This component failed to render!` on every product page load. Page looks fine visually | Hidden error: nothing visible to the customer. Low impact unless it shows up later. Need to check if it happens for `standard_user` too |
| 7 | Remove on the list page: all 3 items in the cart (Backpack, Bike Light, Onesie) | Nothing happens on any of them. Button stays "Remove", badge stays at 3, item stays in the cart. Console: red `Uncaught Error: Failed to remove item from cart.` (3 errors) | Silent failure. Need to check if Remove works from the cart page or the product page |
| 8 | Remove on the cart page | Works: item removed, badge drops, and the list page shows "Add to cart" again | Workaround exists, so the list-page failure is High, not Critical |
| 9 | Remove on a product page (item already in the cart) | Nothing happens. Badge unchanged, item stays in the cart. Console: red `Failed to remove item from cart.` | Same silent failure as the list page. Only the cart page works for Remove |
| 10 | Sort dropdown: tried the options (Name A-Z / Z-A, Price low-high / high-low) | The dropdown opens, but choosing any option shows a browser popup: "Sorting is broken! This error has been reported to Backtrace." No option reorders the list | The only failure so far that shows the customer a message, but it is developer wording and "Backtrace" means nothing to a shopper. Sorting can't be used at all, no workaround |
| 11 | Checkout form: typed in Last Name | Typed text doesn't appear in the field. Console: red `Uncaught TypeError: Cannot read properties of undefined (reading 'value')` at `onChange` (4 errors). Zip/Postal Code takes text normally | Silent failure. Last Name is a required field, so this may block checkout entirely. Need to check First Name, Continue with Last Name empty, and whether pasting works |
| 12 | Last Name: pasted a name, and tried entering it before and after the other fields | Paste fails the same way, same console error. Order of entry makes no difference: Last Name never accepts text | Last Name is permanently unusable, no workaround |
| 13 | Continue with First Name and Zip filled in, Last Name empty | Goes through to the next step. No "Last Name is required" message | The required-field check is missing, so the customer can order without a last name. Possibly a side effect of the broken field. Check that `standard_user` gets the message |
| 14 | First Name: typed letters and numbers | Accepts both | Probably intended on this practice site, but a real store would reject digits in a name. Log as a question, not a bug. The same question applies to Last Name and Zip/Postal Code (what should each field accept?) |
| 15 | Checkout overview: Backpack, Bike Light, Onesie | Page shows item total 47.97, tax 3.84, total 51.81. Tax is 8% of 47.97, so the tax and grand total are consistent. Onesie price read as 9.99, which makes the items add up to 49.97, not 47.97 | **To verify:** Onesie is normally 7.99 (29.99 + 9.99 + 7.99 = 47.97). Compare the Onesie price on the list, product, cart and overview pages before calling this a bug. **Verified:** prices are correct (Onesie is 7.99, my misread), so no bug |
| 16 | Clicked Finish | Nothing happens, no message. Console: red `Uncaught TypeError: Da.cesetRart is not a function` (2 errors) | The order can't be placed at all, with no message. No workaround yet (check Finish again, and from a fresh login) |
| 17 | Retried Finish, then logged out and back in and tried again | Still fails the same way | No workaround: `error_user` can never complete an order. Critical |
| 18 | `standard_user` comparison: opened product pages with Console open | No `This component failed to render!` error | Row 6 is specific to `error_user`. Hidden error, no visible effect |
| 19 | `standard_user` comparison: Continue with Last Name empty | Shows "Last Name is required" | Confirms row 13: `error_user` skips the required-field check, so an order can go through with no last name |
| 20 | Logged out from the menu, logged back in as `error_user` | Logout works. The 3 items are still in the cart | Looks correct: a cart that persists for a real user is normal (unlike the phantom item in Charter A, #11) |

**Logged as GitHub Issues (2026-12-01):**
- Critical: #17 (3 products can't be added to the cart, rows 1-5), #18 (Finish does nothing, so no order can be placed, rows 16-17)
- High: #19 (Last Name can't be typed or pasted into, rows 11-12), #20 (Remove fails on the list and product pages, only the cart page works, rows 7-9)
- Medium: #21 (sorting fails with a developer-style popup, row 10), #22 (no "Last Name is required" check, so the order proceeds with no last name, rows 13 and 19)
- Low: #23 (`This component failed to render!` on every product page, `error_user` only, rows 6 and 18)
- Question (not filed): what should First Name, Last Name and Zip accept? Row 14
- Related to Charter A: #17 matches #8 and #20 matches #12 in symptom, but this is a different user.

**Firefox recheck (2026-12-03):** all seven bugs (#17-#23) behave the same in Firefox as in Edge: 3 products can't be added, Finish does nothing, Last Name can't be typed in, Remove fails on the list and product pages, sort shows the Backtrace popup, no "Last Name is required" check, and the `This component failed to render!` console error on product pages. Checked by hand; a scripted run gave the same results as extra confirmation.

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
| 1 | Login as `performance_glitch_user` | About 4-5 s to the product list, no spinner or message, the page looks frozen | Slow with no sign of loading. `standard_user` takes under 0.1 s |
| 2 | Product page, Add to cart, cart, Checkout, overview, Finish, logout | All instant, order accepted, cart cleared | Only the product list is slow |
| 3 | Back to products (from a product page and from the order confirmation) | About 4-5 s each time, again with no loading indicator | Every list load is slow, not just login |
| 4 | F5 on the product list | The screen goes white, the list returns after about 4-5 s | Same delay, and the blank white page makes it look worse |
| 5 | Rapid Add to cart / Remove clicks | Works as intended, no duplicates | Nothing breaks from fast clicking |
| 6 | Clicked repeatedly on Login, on Back to products (from a product page), and on the return link after completing an order | Each one stretches the wait for the product list from about 4 s to about 9 s | Repeated clicks stack the delay, so an impatient customer waits longer. Same effect on all three |

**Timings (DevTools-style, scripted in Firefox, 3 runs each, 2026-12-03):**

| Step | `standard_user` | `performance_glitch_user` |
|---|---|---|
| Login to product list | 0.07-0.08 s | **5.1 s** |
| Product page, Add to cart, cart, Checkout, Continue, Finish | 0.05-0.08 s each | 0.05-0.09 s each |
| Back to products | 0.05-0.10 s | **5.05-5.10 s** |
| F5 on the product list | 0.2-0.7 s | **5.25-5.28 s** |
| Logout | instant by hand | instant by hand (the script read about 1 s for both users, probably the menu animation) |

**For the Playwright tests:** use a 10 s timeout for anything that loads the product list (double the measured 5 s, and it covers the stacked 9 s case). Everything else can use the default wait.

**Logged as GitHub Issues (2026-12-03):**
- Medium: #24 (product list takes about 4-5 s to load with no loading indicator, rows 1, 3, 4, 6)

## Charter D: `visual_user` (30 min)

**Charter:** Compare each page as `visual_user` side by side with `standard_user` to find what looks wrong or out of place.

Ideas to try:
- Go page by page, side by side: logo, product photos, prices, buttons, cart icon, menu
- Check that prices and names match between the two users, not only how they look
- Resize the window narrower and wider; does anything overlap or move oddly?
- Take a screenshot of each difference you find (needed for the Issue anyway)

| # | What I tried | What happened | My take |
|---|---|---|---|
| 1 | Product list as `visual_user`, compared with `standard_user` | Every price differs from the real one, and the prices change on every load of the list. Some lose the second decimal digit, such as $69.6, $48.4 and $61.3 | Wrong prices on the page customers browse from |
| 2 | Opened each product page | All six prices are correct | The list and the product pages disagree |
| 3 | Added items from the list, then looked at the cart and overview (script) | The cart and overview use the real prices and the totals are correct ($47.97, tax $3.84, total $51.81) | The customer sees one price on the list and pays another. The wrong prices only affect the list |
| 4 | Backpack photo on the list | Shows the dog photo, not the backpack. The product page shows the right photo. The other five photos are fine | One wrong photo, list only. Similar to #13 for `problem_user` |
| 5 | Cart icon on the product list, then on every other page, then with the window made narrow | Cart icon and badge sit about 29 px too low and about 246 px from the right edge on every page after login. On a narrow window the icon drifts toward the center of the page, where `standard_user` stays right-aligned | Layout only, it still works. Script confirmed it at 1280, 768, 480 and 375 px |
| 6 | Product names on the product list | Bolt T-Shirt and Fleece Jacket names are indented compared with the other four. The script shows the text is right-aligned in its box | Layout only |
| 7 | Add to cart buttons on the product list | The button on the Red T-Shirt is shifted right and sticks out past its card | Layout only, it can still be clicked |
| 8 | Checkout button on the cart page, wide and narrow window | The button is at the top of the screen: top right corner on a wide window, and stretched across the whole top on a narrow one, covering the Swag Labs title. Still clickable | Medium: it works, but customers would notice and it covers the header. Continue Shopping is fine (it is full-width on narrow windows for `standard_user` too) |
| 9 | Login page, product pages, menu, Your Information, checkout overview, confirmation page | Nothing differs from `standard_user` except the cart icon (row 5) | No further visual bugs. Script compared position, size, text, colours, fonts and images at 4 widths |

Screenshots are in `screenshots/charter-d/`. Found by hand and from a screen recording (Edge), and checked with a script in Firefox 144 at 1280, 768, 480 and 375 px. The script did not cover hover or focus states or animations.

**Logged as GitHub Issues (2026-12-03):**
- High: #25 (list prices wrong and changing on every load, rows 1-3)
- Medium: #26 (Backpack shows a dog photo on the list, row 4)
- Medium: #30 (Checkout button on the cart page is at the top of the screen and covers the header on narrow windows, row 8)
- Low: #27 (cart icon out of place on every page and drifts to the center on narrow windows, row 5), #28 (Bolt T-Shirt and Fleece Jacket names indented, row 6), #29 (Red T-Shirt button sticks out of its card, row 7). Logged as separate issues because each can be fixed and retested on its own

## Follow-up: menu and logout for the other users (20 min)

**Charter:** Run the menu and logout checks from Session 1 as `error_user`, `performance_glitch_user` and `visual_user`, to find whether they behave like `standard_user` and `problem_user`.

Known from Session 1 (`standard_user`), so check whether each user matches: after logout, browser Back shows a message that is cut off at the top and bottom (#3).

**Reset App State is out of scope.** It is a testing aid, not something a customer would use, so it isn't checked here. #2 stays as logged from Session 1.

Same four steps for each user, in Edge:
1. **All Items:** from the cart page, Menu > All Items
2. **About:** Menu > About, then browser Back
3. **Cart after logout:** add items, Logout, log back in as the same user. Are the items still in the cart?
4. **Back after logout:** Logout, then browser Back. Is access blocked? Is the message cut off?

| # | User | What I tried | What happened | My take |
|---|---|---|---|---|
| 1 | `error_user` | Menu > All Items from the cart page | Opens the product list | Looks OK |
| 2 | `error_user` | Menu > About, then Back | Back in the store, still logged in | Looks OK |
| 3 | `error_user` | 2 items in the cart, Logout, log back in | Items still in the cart | Looks OK |
| 4 | `error_user` | Logout, then browser Back | Stays on the login page. The message is cut off at the top and bottom | Access blocked correctly. Same as #3 |
| 5 | `performance_glitch_user` | Menu > All Items from the cart page | The product list takes a while to show | Same slow list load as #24 |
| 6 | `performance_glitch_user` | Menu > About, then Back | Product list loads at normal speed | Looks OK. Back skips the slow load, probably because the browser shows its cached copy of the page |
| 7 | `performance_glitch_user` | Items in the cart, Logout, log back in | Items still in the cart | Looks OK |
| 8 | `performance_glitch_user` | Logout, then browser Back | Stays on the login page. The message is cut off at the top and bottom | Access blocked correctly. Same as #3 |
| 9 | `visual_user` | Menu > All Items from the cart page | Opens the product list | Looks OK |
| 10 | `visual_user` | Menu > About, then Back | Back in the store, still logged in | Looks OK |
| 11 | `visual_user` | Items in the cart, Logout, log back in | Items still in the cart | Looks OK |
| 12 | `visual_user` | Logout from the cart page, then browser Back | Stays on the login page. Message reads "You can only access '/cart.html' when you are logged in." on 2 lines, not cut off | Access blocked correctly. Not cut off this time, see the note below the table |
| 13 | `error_user`, then `performance_glitch_user`, `visual_user`, `standard_user` | Added 2 items as `error_user`, logged out, logged in as each of the other users | The same 2 items were in every user's cart | **Bug:** the cart belongs to the browser, not the user. Whoever logs in next on the same computer sees, and can order, the previous person's items. Logged as #32 (High), recording in `screenshots/session-2-followup/` |
| 14 | All users | Looked for who I'm logged in as, on every page | No username or name shown anywhere | **Observation:** most sites show your name or login. Without it, a shared computer gives no sign that you're in someone else's account. Ties in with row 13. Logged as question #31 |
| 15 | All users | Product list in Firefox with the window made narrow | Photos stretch sideways | **Bug:** confirmed by script in Firefox and Edge, see below. Logged as #33 (Low) |

**Is the logged-out message always cut off? (script, 2026-12-07):** It depends on the page you log out from, not on the user. Logged out from the product list, the message names `/inventory.html`, wraps to 3 lines and is cut off at the top and bottom. Logged out from the cart page, it names `/cart.html`, fits on 2 lines and shows in full. All five users behave the same way. Checked with a script in Edge at 1334 px wide for `standard_user`, `problem_user`, `error_user`, `performance_glitch_user` and `visual_user`, from both pages. Firefox was not run (its Playwright browser isn't installed). For #3: the box has a fixed height that fits 2 lines, so any longer page path will be cut off.

**Firefox recheck by hand (2026-12-07):** #24 (`performance_glitch_user`), #25-#30 (`visual_user`) and #32 (shared cart) all reproduce in Firefox, same as in Edge. A comment is on each issue.
- #27 cart icon: the drift toward the center looked milder in Firefox. A script in Firefox 132 and Edge at 1280, 768, 480 and 375 px measured the icon 204 px from the right edge at every width in both browsers (20 px for `standard_user`). The fixed gap is what puts it near the middle on a narrow window, so the two browsers match.
- New, #33 (Low): from about 480 px wide, the product photos on the list stretch sideways to about twice their width. Same for `standard_user` and `visual_user`, in Firefox and Edge. Wide windows are fine. Screenshots are in `screenshots/session-2-followup/`.

## Session 2 wrap-up
Session 2 is complete (2026-12-07).

- Bugs found in Session 2: 25, all logged as GitHub Issues (#8-#30, #32, #33). Every one reproduces in both Edge and Firefox: Charters A and B were rechecked during the charters, and Charters C and D and the follow-up were rechecked by hand on 2026-12-07. Charter C was also timed with a script.
  - Critical (4): #8, #9 (`problem_user`), #17, #18 (`error_user`)
  - High (7): #10, #11, #12 (`problem_user`), #19, #20 (`error_user`), #25 (`visual_user`), #32 (all users: the cart is shared between users on the same browser)
  - Medium (9): #13, #14, #15 (`problem_user`), #16 (all users), #21, #22 (`error_user`), #24 (`performance_glitch_user`), #26, #30 (`visual_user`)
  - Low (5): #23 (`error_user`), #27, #28, #29 (`visual_user`), #33 (all users: product photos stretch on narrow screens)
- Not covered in Session 2, so it goes into the written test cases: the checkout data sets from the test plan (names with punctuation or accents, spaces only, very long values). Reset App State was left out on purpose as a testing aid; #2 stands as logged in Session 1.
- Questions for the product owner:
  - Logged in the follow-up: #31 (no sign of who is logged in, which matters more because of #32)
  - What should First Name, Last Name and Zip/Postal Code accept? Today First Name takes digits and Zip takes letters (Charter B row 14, and #5)
  - When two products have the same price, how should they be ordered in the price sorts? Today the Bolt T-Shirt and Red T-Shirt (both $15.99) appear alphabetically, in the same order for low-to-high and high-to-low. Is that the intended rule?
  - Is the 4-5 s product list load for `performance_glitch_user` intended? If so, should the page still show a loading indicator? (#24)
  - Still open from Session 1: #4 (forms report only one missing field at a time), #5 (Zip accepts letters), #6 (logged-out message shows a technical path)
- Ideas for written test cases:
  - Add to cart and Remove from the list page, the product page and the cart page, for each of the six products and each user
  - Checkout form: every required field empty one at a time, and the message shown; the order can't be placed with an empty cart (#16)
  - Complete an order end to end and check the confirmation page
  - Price consistency: the same price for each product on the list, the product page, the cart and the checkout overview, with item total, tax and total
  - Sorting: all four options, including the tie order for price; a check that the sort changes the list order, not only that the dropdown opens
  - Cart persistence over logout and login, and Reset App State
  - The cart belongs to the user: log out, log in as a different user, and the cart is empty (#32)
  - Product photos and links: each product's list entry opens its own page with its own photo, name and price
  - Console errors on the main path (add, remove, checkout, Finish) for each user
  - Waits: a 10 s timeout for anything that loads the product list (Charter C); the default for everything else
  - Layout at 1280 / 768 / 480 / 375 px wide: cart icon, Checkout button and Add to cart buttons in the right place, product photos keep their shape (#33)
  - Checkout data sets not tried yet: names with punctuation or accents, spaces only, very long values
