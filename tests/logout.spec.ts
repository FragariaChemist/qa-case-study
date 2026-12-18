import { test, expect } from './support/fixtures';
import { expectKnownBugs } from './support/known-bugs';
import { login, logout, recordErrorMessage } from './support/sauce';

// Written cases: test-cases.md, Logout section. Each test runs once per test
// user; #3 affects every user the same way.
// Tests marked test.fail() fail today because of a logged bug. Playwright
// reports them as "expected to fail"; if the bug is fixed, the test passes
// and Playwright flags it, so the mark can be removed.

const loggedOutMessage = /^Epic sadface: You can only access '\/[\w-]+\.html' when you are logged in\.$/;

test.describe('Logout', () => {
  test.beforeEach(async ({ page, user }) => {
    await login(page, user);
  });

  test('LOGOUT-01: Log out from the menu', async ({ page }) => {
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await expect(page.locator('[data-test="logout-sidebar-link"]')).toBeVisible();

    await page.locator('[data-test="logout-sidebar-link"]').click();
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.locator('[data-test="username"]')).toHaveValue('');
    await expect(page.locator('[data-test="password"]')).toHaveValue('');
    await expect(page.locator('[data-test="error"]')).toHaveCount(0);
  });

  test("LOGOUT-02: Back after logging out doesn't reopen the store", async ({ page, user }, testInfo) => {
    expectKnownBugs('LOGOUT-02', user);
    await logout(page);

    await page.goBack();
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.locator('[data-test="inventory-container"]')).toHaveCount(0);
    const m = await recordErrorMessage(page, testInfo, 'Back');
    expect(m.text).toMatch(loggedOutMessage);
    expect(m.fits, 'the whole message can be read').toBe(true);
  });

  // LOGOUT-03: one test per step, so each page gets its own result.
  const pages = [
    { step: 1, path: '/inventory.html', name: 'product list', cutOff: true },
    { step: 2, path: '/inventory-item.html?id=4', name: 'a product page', cutOff: true },
    { step: 3, path: '/cart.html', name: 'cart', cutOff: false },
    { step: 4, path: '/checkout-step-one.html', name: 'Your Information', cutOff: true },
    { step: 5, path: '/checkout-step-two.html', name: 'overview', cutOff: true },
    { step: 6, path: '/checkout-complete.html', name: 'order confirmation', cutOff: true },
  ];

  for (const p of pages) {
    test(`LOGOUT-03 step ${p.step}: ${p.path} (${p.name}) can't be opened after logging out`, async ({ page }, testInfo) => {
      test.fail(p.cutOff, '#3: the message runs to three lines and is cut off');
      await logout(page);

      await page.goto(p.path);
      await expect(page).toHaveURL('https://www.saucedemo.com/');
      await expect(page.locator('[data-test="login-button"]')).toBeVisible();
      const m = await recordErrorMessage(page, testInfo, p.path);
      expect(m.text).toMatch(loggedOutMessage);
      expect(m.fits, 'the whole message can be read').toBe(true);
    });
  }
});
