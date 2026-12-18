import { test } from '@playwright/test';
import type { User } from './fixtures';

/**
 * The user coverage table from test-cases.md: which logged bug stops each
 * High case for each user. "all" means every user. A test with a bug here is
 * marked as expected to fail. Keep this in step with the table.
 *
 * Bugs that depend on the browser or the step (LOGIN-05: #1 Edge, #7
 * Firefox; LOGOUT-03: the cart page message fits) are marked in the test
 * itself instead.
 */
const KNOWN_BUGS: Record<string, Partial<Record<User | 'all', string>>> = {
  'CART-01': { visual_user: '#25: wrong prices on the product list' },
  'CART-02': {
    problem_user: "#10: the product page's Add to cart does nothing",
    error_user: '#23: the product page has no description',
  },
  'CART-03': {
    problem_user: "#8: three products can't be added",
    error_user: "#17: three products can't be added",
  },
  'CART-05': {
    problem_user: "#12: Remove on the list doesn't remove",
    error_user: "#20: Remove on the list doesn't remove",
  },
  'CART-10': { all: "#32: the next user gets the previous user's cart" },
  'CART-12': { all: '#16: checkout starts with an empty cart' },
  'CHECKOUT-01': {
    problem_user: "#8: the Bolt T-Shirt can't be added; #9: Last Name types into First Name",
    error_user: "#17: the Bolt T-Shirt can't be added; #19, #18: Last Name and Finish don't work",
  },
  'CHECKOUT-02': {
    problem_user: '#9: Last Name types into First Name',
    error_user: "#19: Last Name can't be typed in",
  },
  'CHECKOUT-04': {
    problem_user: '#9: Last Name types into First Name',
    error_user: "#19: Last Name can't be typed in",
  },
  'CHECKOUT-05': { error_user: '#22: the form continues without a Last Name' },
  'CHECKOUT-06': {
    problem_user: '#9: Last Name types into First Name',
    error_user: "#19: Last Name can't be typed in",
  },
  'LOGOUT-02': { all: '#3: the message is cut off at the top and bottom' },
};

/** Mark the current test as expected to fail if a logged bug stops this case for this user. */
export function expectKnownBugs(caseId: string, user: User) {
  const bugs = KNOWN_BUGS[caseId] ?? {};
  const reason = bugs.all ?? bugs[user];
  test.fail(!!reason, `${caseId} as ${user}: ${reason}`);
}
