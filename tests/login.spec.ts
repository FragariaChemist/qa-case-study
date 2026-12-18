import { type Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { PASSWORD, recordErrorMessage } from './support/sauce';

// Written cases: test-cases.md, Login section (the High cases, LOGIN-01 to LOGIN-06).
// Each test.step is a numbered step of the written case, so the report shows
// the step that failed. Tests marked test.fail() fail today because of a
// logged bug; see the note at the top of logout.spec.ts.

const username = (page: Page) => page.locator('[data-test="username"]');
const password = (page: Page) => page.locator('[data-test="password"]');
const loginButton = (page: Page) => page.locator('[data-test="login-button"]');
const errorMessage = (page: Page) => page.locator('[data-test="error"]');

/** The login page is still showing: same address, Login button visible. */
async function expectStillOnLoginPage(page: Page) {
  await expect(page).toHaveURL('https://www.saucedemo.com/');
  await expect(loginButton(page)).toBeVisible();
}

test.describe('Login', () => {
  // Common precondition: on the login page, no one logged in, both fields empty.
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(username(page)).toHaveValue('');
    await expect(password(page)).toHaveValue('');
  });

  test('LOGIN-01: Log in with a valid user', async ({ page, user }) => {
    await test.step(`1. Type ${user} in Username`, async () => {
      await username(page).fill(user);
      await expect(username(page)).toHaveValue(user);
    });
    await test.step('2. Type the password: it shows as dots', async () => {
      await password(page).fill(PASSWORD);
      await expect(password(page)).toHaveAttribute('type', 'password');
    });
    await test.step('3. Click Login: the product list opens, no error', async () => {
      await loginButton(page).click();
      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(page.locator('[data-test="title"]')).toHaveText('Products');
      await expect(errorMessage(page)).toHaveCount(0);
    });
  });

  // LOGIN-02 to LOGIN-06 don't depend on the account (they use fixed test
  // data), so they run as standard_user only, as the user coverage table says.
  test.describe('Login errors', () => {
    test.skip(({ user }) => user !== 'standard_user', "doesn't depend on the account");

    test('LOGIN-02: Login with both fields empty asks for the username', async ({ page }, testInfo) => {
      // Question #4 (the message names only one of the two fields) is not a fail.
      await test.step('1. Click Login with both fields empty', async () => {
        await loginButton(page).click();
        await expectStillOnLoginPage(page);
        await expect(errorMessage(page)).toHaveText('Epic sadface: Username is required');
        for (const field of [username(page), password(page)]) {
          await expect(field).toHaveClass(/input_error/);
          await expect(field.locator('xpath=..').locator('svg.error_icon')).toBeVisible();
        }
        await recordErrorMessage(page, testInfo, 'Both empty');
      });
    });

    test('LOGIN-03: Login with no password asks for the password', async ({ page }) => {
      await test.step('1. Type standard_user, leave Password empty', async () => {
        await username(page).fill('standard_user');
        await expect(username(page)).toHaveValue('standard_user');
      });
      await test.step('2. Click Login: "Password is required"', async () => {
        await loginButton(page).click();
        await expectStillOnLoginPage(page);
        await expect(errorMessage(page)).toHaveText('Epic sadface: Password is required');
      });
    });

    test('LOGIN-04: Login with no username asks for the username', async ({ page }) => {
      await test.step('1. Leave Username empty, type the password', async () => {
        await password(page).fill(PASSWORD);
        await expect(password(page)).toHaveAttribute('type', 'password');
      });
      await test.step('2. Click Login: "Username is required"', async () => {
        await loginButton(page).click();
        await expectStillOnLoginPage(page);
        await expect(errorMessage(page)).toHaveText('Epic sadface: Username is required');
      });
    });

    test('LOGIN-05: Login with a wrong password is refused', async ({ page, browserName }, testInfo) => {
      const isFirefox = browserName === 'firefox';
      test.fail(true, isFirefox
        ? '#7: the message wraps to three lines and is cut off (step 2)'
        : "#1: the red X covers Edge's show-password eye (step 3)");

      await test.step('1. Type standard_user and wrong_password', async () => {
        await username(page).fill('standard_user');
        await password(page).fill('wrong_password');
        await expect(password(page)).toHaveAttribute('type', 'password');
      });
      await test.step('2. Click Login: refused, and the whole message can be read', async () => {
        await loginButton(page).click();
        await expectStillOnLoginPage(page);
        const m = await recordErrorMessage(page, testInfo, 'Wrong password');
        expect(m.text).toBe('Epic sadface: Username and password do not match any user in this service');
        expect(m.fits, 'the whole message can be read').toBe(true);
      });
      if (isFirefox) return; // Step 3 is Edge only: Firefox has no show-password eye.

      await test.step("3. Edge's show-password eye can be clicked", async () => {
        // Edge draws its eye at the right end of the field while you type in it.
        // The eye belongs to the browser, not the page, so the test checks what
        // a click at that spot would reach: the field (eye usable) or the
        // site's red X lying over it.
        await password(page).fill('');
        await password(page).pressSequentially('abc');
        const reached = await password(page).evaluate((field) => {
          const r = field.getBoundingClientRect();
          const el = document.elementFromPoint(r.right - 9, r.top + r.height / 2);
          if (el === field) return 'the Password field';
          return el?.closest('svg.error_icon') ? "the site's red X icon" : `something else (${el?.tagName.toLowerCase()})`;
        });
        testInfo.annotations.push({ type: 'eye spot', description: `A click where Edge's eye is reaches ${reached}` });
        expect(reached, "a click on Edge's eye reaches the field").toBe('the Password field');
      });
    });

    test("LOGIN-06: Locked-out user can't log in and is told why", async ({ page }, testInfo) => {
      await test.step('1. Type locked_out_user and the password', async () => {
        await username(page).fill('locked_out_user');
        await password(page).fill(PASSWORD);
        await expect(password(page)).toHaveAttribute('type', 'password');
      });
      await test.step('2. Click Login: "this user has been locked out"', async () => {
        await loginButton(page).click();
        await expectStillOnLoginPage(page);
        await expect(errorMessage(page)).toHaveText('Epic sadface: Sorry, this user has been locked out.');
        await recordErrorMessage(page, testInfo, 'Locked out');
      });
      await test.step('3. Go to /inventory.html: the product list does not open', async () => {
        await page.goto('/inventory.html');
        await expectStillOnLoginPage(page);
        await expect(errorMessage(page)).toHaveText(/when you are logged in/);
        // The written case doesn't ask for the whole message here, so it's
        // recorded but not checked (it is cut off, #3).
        await recordErrorMessage(page, testInfo, '/inventory.html');
      });
    });
  });
});
