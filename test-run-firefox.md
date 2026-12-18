# Test run: Firefox

The second run of the [written test cases](test-cases.md): the 22 High-priority cases, by hand in Firefox. The Edge run is in [test-run-edge.md](test-run-edge.md).

| | |
|---|---|
| **Tester** | Kristina |
| **Browser** | Mozilla Firefox 162.0.1, 64-bit, new private window for each case |
| **OS** | Windows 11 |
| **User** | `standard_user` (LOGIN-06 uses `locked_out_user`, CART-10 also uses `visual_user`) |
| **Date** | 2026-12-18 |
| **Case version** | `test-cases.md` as of commit `3f14d79` |

## How to fill it in

Same rules as the [Edge run](test-run-edge.md#how-to-fill-it-in). **Expected today** starts from the Edge result. A difference from Edge is worth a note, because it may be a Firefox-only behaviour (for example, Firefox has no show-password eye, so #1 may look different).

## Summary

The run is finished: all 22 High cases were run. The result matches what the known bugs predicted: 17 passes and 5 fails, the same count as the High cases in Edge.

| | High |
|---|---|
| Pass | 17 |
| Fail | 5 |
| Blocked | 0 |
| **Run** | **22** |

**Why cases failed:** every fail comes from a bug that was already logged.

| Bug | Cases it fails |
|---|---|
| #3 | LOGOUT-02, LOGOUT-03 |
| #7 | LOGIN-05 |
| #16 | CART-12 |
| #32 | CART-10 |

**Differences from Edge:** LOGIN-05 fails for a different reason (#7, the cut-off message, instead of #1, the red X over Edge's eye). LOGIN-06 passed with the message in full.

**New findings:** none.

## High-priority cases

| ID | Title | Priority | Expected today | Result | Failed at step | Notes |
|---|---|---|---|---|---|---|
| LOGIN-01 | Log in with a valid user | High | Pass | Pass | | |
| LOGIN-02 | Login with both fields empty asks for the username | High | Pass | Pass | | |
| LOGIN-03 | Login with no password asks for the password | High | Pass | Pass | | |
| LOGIN-04 | Login with no username asks for the username | High | Pass | Pass | | |
| LOGIN-05 | Login with a wrong password is refused | High | Fail at step 2: #7 (message cut off at the top and bottom). Step 3 is Edge only, so skip it | Fail | 2 | #7, as expected: message cut off. Step 3 skipped (Edge only) |
| LOGIN-06 | Locked-out user can't log in and is told why | High | Pass | Pass | | Message not cut off in Firefox |
| CART-01 | Add an item from the product list | High | Pass | Pass | | |
| CART-02 | Add an item from its product page | High | Pass | Pass | | |
| CART-03 | All six products can be added, and the cart lists them at the right prices | High | Pass | Pass | | |
| CART-04 | Remove an item on the cart page | High | Pass | Pass | | |
| CART-05 | Remove an item on the product list | High | Pass | Pass | | |
| CART-10 | The cart belongs to the user: the next user starts with an empty cart | High | Fail at steps 2-3: #32 (the previous user's items are in the cart) | Fail | 2 | #32, as expected |
| CART-11 | Checkout from the cart opens the information page | High | Pass | Pass | | |
| CART-12 | Checkout can't be started with an empty cart | High | Fail at step 2: #16 (checkout starts with an empty cart) | Fail | 2 | #16, as expected |
| CHECKOUT-01 | Place an order for one item, from start to finish | High | Pass | Pass | | |
| CHECKOUT-02 | Totals are right with several items | High | Pass | Pass | | |
| CHECKOUT-04 | First Name is required | High | Pass | Pass | | |
| CHECKOUT-05 | Last Name is required | High | Pass | Pass | | |
| CHECKOUT-06 | Zip/Postal Code is required | High | Pass | Pass | | |
| LOGOUT-01 | Log out from the menu | High | Pass | Pass | | |
| LOGOUT-02 | Back after logging out doesn't reopen the store | High | Fail at step 1: #3 (message cut off) | Fail | 1 | #3, as expected: the store stayed closed, but the message ("You can only access '/inventory.html' when you are logged in") was cut off at the top and bottom of the red box |
| LOGOUT-03 | Store pages can't be opened by typing their address after logging out | High | Fail at steps 1, 2, 4, 5, 6: #3 (message cut off everywhere except the cart) | Fail | 1 | #3. All six pages stayed closed: each showed "Epic sadface: You can only access '<page>' when you are logged in". Kristina reported that the message is cut off at the top and bottom when it runs past three lines. A Playwright check the same day (`tests/logout.spec.ts`, Firefox and Edge) measured each step: steps 1, 2, 4, 5 and 6 run to three lines (about 56px of text in a 45px red box) and are cut off; step 3, the cart, is two lines and fits. Step 2's message says `'/inventory-item.html'`, without the `?id=4` |
