# Test run: Edge

The first run of the [written test cases](test-cases.md), by hand in Microsoft Edge.

| | |
|---|---|
| **Tester** | Kristina |
| **Browser** | Microsoft Edge 158.0.4370.61 (2026-12-09) and 159.0.4402.55 (2026-12-17), 64-bit |
| **OS** | Windows 11 |
| **User** | `standard_user` (LOGIN-06 uses `locked_out_user`, CART-10 also uses `visual_user`) |
| **Date** | 2026-12-09 (LOGIN-01 to CHECKOUT-12) and 2026-12-17 (CHECKOUT-13 and logout) |
| **Case version** | `test-cases.md` as of commit `c9d82d4` on 2026-12-09, and `6758efd` on 2026-12-17 (only wording changed) |

## How to fill it in

- Run each case exactly as written in [test-cases.md](test-cases.md), step by step, and compare each step with its expected result.
- **Result:** `Pass`, `Fail`, `Blocked` (couldn't be run, say why), or `No verdict` (CHECKOUT-11 only, which has no agreed expected result).
- **Failed at step:** the first step that didn't match its expected result.
- **Expected today:** what the known bugs predict for `standard_user` in Edge. A case that fails the way it predicts is still a `Fail`, but it's not a new finding. Anything that differs from this column is a new finding: a new bug, a fixed bug, or a mistake in the case. Note it, and log new bugs as GitHub Issues.
- **Notes:** anything worth keeping, such as an issue number, a screenshot name, or the exact text you saw.

## Summary

The run is finished: all 36 cases were run. The result matches what the known bugs predicted: 28 passes, 7 fails and 1 no verdict.

| | High | Medium | Low | Total |
|---|---|---|---|---|
| Pass | 17 | 10 | 1 | 28 |
| Fail | 5 | 2 | 0 | 7 |
| Blocked | 0 | 0 | 0 | 0 |
| No verdict | 0 | 0 | 1 | 1 |
| **Run** | **22** | **12** | **2** | **36** |

**Why cases failed:** every fail comes from a bug that was already logged.

| Bug | Cases it fails |
|---|---|
| #1 | LOGIN-05 |
| #3 | LOGOUT-02, LOGOUT-03, LOGOUT-04 |
| #16 | CART-12 |
| #32 | CART-10 |
| #34 | CHECKOUT-09 |

**New findings:** no new bugs. One new question, #35 (from LOGIN-06), and one wording fix (CART-07).

## Login

| ID | Title | Priority | Expected today | Result | Failed at step | Notes |
|---|---|---|---|---|---|---|
| LOGIN-01 | Log in with a valid user | High | Pass | Pass | | |
| LOGIN-02 | Login with both fields empty asks for the username | High | Pass | Pass | | |
| LOGIN-03 | Login with no password asks for the password | High | Pass | Pass | | |
| LOGIN-04 | Login with no username asks for the username | High | Pass | Pass | | |
| LOGIN-05 | Login with a wrong password is refused | High | Fail at step 3: #1 (the red X covers Edge's show-password eye) | Fail | 3 | #1, as expected |
| LOGIN-06 | Locked-out user can't log in and is told why | High | Pass | Pass | | Passed on the second try. The first try started with the fields still filled from LOGIN-05, so the password was `wrong_passwordsecret_sauce` and the "do not match" message was correct. Not a bug, but #1 hid it: the covered eye was the only way to see the password. Logged as question #35 |
| LOGIN-07 | Closing the error message clears the error state | Medium | Pass | Pass | | |

## Cart

| ID | Title | Priority | Expected today | Result | Failed at step | Notes |
|---|---|---|---|---|---|---|
| CART-01 | Add an item from the product list | High | Pass | Pass | | |
| CART-02 | Add an item from its product page | High | Pass | Pass | | |
| CART-03 | All six products can be added, and the cart lists them at the right prices | High | Pass | Pass | | |
| CART-04 | Remove an item on the cart page | High | Pass | Pass | | |
| CART-05 | Remove an item on the product list | High | Pass | Pass | | |
| CART-06 | Remove an item on its product page | Medium | Pass | Pass | | |
| CART-07 | Continue Shopping goes back to the list and keeps the cart | Medium | Pass | Pass | | Case wording: "the cart icon shows 2" was easy to confuse with the QTY column (1 per item). Say "the number on the cart icon, top right". Fixed in the test cases |
| CART-08 | Sorting the list keeps the cart buttons on the right items | Medium | Pass | Pass | | |
| CART-09 | The cart is kept after logging out and back in as the same user | Medium | Pass | Pass | | |
| CART-10 | The cart belongs to the user: the next user starts with an empty cart | High | Fail at steps 2-3: #32 (the previous user's items are in the cart) | Fail | 2 | #32, as expected: `visual_user` saw `standard_user`'s 2 items |
| CART-11 | Checkout from the cart opens the information page | High | Pass | Pass | | |
| CART-12 | Checkout can't be started with an empty cart | High | Fail at step 2: #16 (checkout starts with an empty cart) | Fail | 2 | #16, as expected |

## Checkout

| ID | Title | Priority | Expected today | Result | Failed at step | Notes |
|---|---|---|---|---|---|---|
| CHECKOUT-01 | Place an order for one item, from start to finish | High | Pass | Pass | | |
| CHECKOUT-02 | Totals are right with several items | High | Pass | Pass | | |
| CHECKOUT-03 | Totals are right with all six products | Medium | Pass | Pass | | |
| CHECKOUT-04 | First Name is required | High | Pass | Pass | | |
| CHECKOUT-05 | Last Name is required | High | Pass | Pass | | |
| CHECKOUT-06 | Zip/Postal Code is required | High | Pass | Pass | | |
| CHECKOUT-07 | All fields empty | Medium | Pass | Pass | | |
| CHECKOUT-08 | Names with punctuation and accents are accepted | Medium | Pass | Pass | | |
| CHECKOUT-09 | Fields with only spaces are rejected | Medium | Fail at step 2: #34 (spaces are accepted) | Fail | 2 | #34, as expected |
| CHECKOUT-10 | Very long values don't break the page or the receipt | Low | Pass | Pass | | All the long text was accepted. On the receipt the first name wraps with a hyphen (`Abcde-fghij`), and nothing is cut off |
| CHECKOUT-11 | Letters in the zip code | Low | No verdict: record what happens (question #5) | No verdict | | Same as before: the overview opened with no message, the order completed, and the receipt shows `abc` as the zip code. Pending #5 |
| CHECKOUT-12 | Cancel on the information page goes back to the cart | Medium | Pass | Pass | | |
| CHECKOUT-13 | Cancel on the overview page keeps the cart | Medium | Pass | Pass | | |

## Logout

| ID | Title | Priority | Expected today | Result | Failed at step | Notes |
|---|---|---|---|---|---|---|
| LOGOUT-01 | Log out from the menu | High | Pass | Pass | | |
| LOGOUT-02 | Back after logging out doesn't reopen the store | High | Fail at step 1: #3 (message cut off) | Fail | 1 | #3, as expected: the store stayed closed, but the message was cut off |
| LOGOUT-03 | Store pages can't be opened by typing their address after logging out | High | Fail at steps 1, 2, 4, 5, 6: #3 (message cut off everywhere except the cart) | Fail | 1 | #3, as expected: steps 1, 2, 4, 5 and 6 failed because the message was cut off. Step 3 (cart) passed. None of the six pages opened |
| LOGOUT-04 | Log out in the middle of checkout | Medium | Fail at step 2: #3 (message cut off) | Fail | 2 | #3, as expected: the message was cut off. Steps 1, 3 and 4 passed |
