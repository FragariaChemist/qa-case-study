import { test, expect } from './support/fixtures';
import { expectKnownBugs } from './support/known-bugs';
import { login, logout, recordErrorMessage } from './support/sauce';

// Logout: the High cases LOGOUT-01 to LOGOUT-03 from test-cases.md.
// Each test runs once per test user.

/** The message the login page shows when you open a store page logged out. */
const loggedOutMessage = /^Epic sadface: You can only access '\/[\w-]+\.html' when you are logged in\.$/;

test.describe('Logout', () => {
  // Common precondition: logged in, the product list is showing.
  test.beforeEach(async ({ page, user }) => {
    await login(page, user);
  });

  test('LOGOUT-01: Log out from the menu', async ({ page }) => {
    await test.step('1. Open the menu: it lists Logout', async () => {
      await page.getByRole('button', { name: 'Open Menu' }).click();
      await expect(page.getByTestId('logout-sidebar-link')).toBeVisible();
    });
    await test.step('2. Click Logout: the login page, empty fields, no message', async () => {
      await page.getByTestId('logout-sidebar-link').click();
      await expect(page).toHaveURL('https://www.saucedemo.com/');
      await expect(page.getByTestId('username')).toHaveValue('');
      await expect(page.getByTestId('password')).toHaveValue('');
      await expect(page.getByTestId('error')).toHaveCount(0);
    });
  });

  test("LOGOUT-02: Back after logging out doesn't reopen the store", async ({ page, user }, testInfo) => {
    expectKnownBugs('LOGOUT-02', user);
    await logout(page);

    await test.step('1. Browser Back: the login page stays, the whole message can be read', async () => {
      await page.goBack();
      await expect(page).toHaveURL('https://www.saucedemo.com/');
      await expect(page.getByTestId('inventory-container')).toHaveCount(0);
      const message = await recordErrorMessage(page, testInfo, 'Back');
      expect(message.text).toMatch(loggedOutMessage);
      expect(message.fits, 'the whole message can be read').toBe(true);
    });
  });

  // LOGOUT-03 is one test per step, so each page gets its own result. Every
  // page's message is cut off (#3) except the cart's, which is short enough
  // to fit in the red box.
  const storePages = [
    { step: 1, path: '/inventory.html', name: 'product list', cutOff: true },
    { step: 2, path: '/inventory-item.html?id=4', name: 'a product page', cutOff: true },
    { step: 3, path: '/cart.html', name: 'cart', cutOff: false },
    { step: 4, path: '/checkout-step-one.html', name: 'Your Information', cutOff: true },
    { step: 5, path: '/checkout-step-two.html', name: 'overview', cutOff: true },
    { step: 6, path: '/checkout-complete.html', name: 'order confirmation', cutOff: true },
  ];

  for (const storePage of storePages) {
    test(`LOGOUT-03 step ${storePage.step}: ${storePage.path} (${storePage.name}) can't be opened after logging out`, async ({ page }, testInfo) => {
      if (storePage.cutOff) {
        test.fail(true, '#3: the message runs to three lines and is cut off');
      }
      await logout(page);

      await page.goto(storePage.path);
      await expect(page).toHaveURL('https://www.saucedemo.com/');
      await expect(page.getByTestId('login-button')).toBeVisible();
      const message = await recordErrorMessage(page, testInfo, storePage.path);
      expect(message.text).toMatch(loggedOutMessage);
      expect(message.fits, 'the whole message can be read').toBe(true);
    });
  }
});
