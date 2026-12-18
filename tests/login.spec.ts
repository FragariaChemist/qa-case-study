import { test, expect } from './support/fixtures';
import { PASSWORD, recordErrorMessage } from './support/sauce';

// Login: the High cases LOGIN-01 to LOGIN-06 from test-cases.md.
// Each test.step is one numbered step of the written case.

test.describe('Login', () => {
  // Common precondition: on the login page, no one logged in, both fields empty.
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('username')).toHaveValue('');
    await expect(page.getByTestId('password')).toHaveValue('');
  });

  test('LOGIN-01: Log in with a valid user', async ({ page, user }) => {
    await test.step(`1. Type ${user} in Username`, async () => {
      await page.getByTestId('username').fill(user);
      await expect(page.getByTestId('username')).toHaveValue(user);
    });
    await test.step('2. Type the password: it shows as dots', async () => {
      await page.getByTestId('password').fill(PASSWORD);
      await expect(page.getByTestId('password')).toHaveAttribute('type', 'password');
    });
    await test.step('3. Click Login: the product list opens, no error', async () => {
      await page.getByTestId('login-button').click();
      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(page.getByTestId('title')).toHaveText('Products');
      await expect(page.getByTestId('error')).toHaveCount(0);
    });
  });

  // LOGIN-02 to LOGIN-06 use fixed test data, so they give the same result
  // for every account. They run as standard_user only and are skipped for
  // the other users.
  test.describe('Login errors', () => {
    test.skip(({ user }) => user !== 'standard_user', "doesn't depend on the account");

    test('LOGIN-02: Login with both fields empty asks for the username', async ({ page }, testInfo) => {
      // Question #4 (the message names only one of the two fields) is not a fail.
      await test.step('1. Click Login with both fields empty', async () => {
        await page.getByTestId('login-button').click();
        await expect(page).toHaveURL('https://www.saucedemo.com/');
        await expect(page.getByTestId('error')).toHaveText('Epic sadface: Username is required');
        for (const field of [page.getByTestId('username'), page.getByTestId('password')]) {
          await expect(field).toHaveClass(/input_error/); // the field turns red
          const redX = field.locator('xpath=..').locator('svg.error_icon'); // in the field's parent
          await expect(redX).toBeVisible();
        }
        await recordErrorMessage(page, testInfo, 'Both empty');
      });
    });

    test('LOGIN-03: Login with no password asks for the password', async ({ page }) => {
      await test.step('1. Type standard_user, leave Password empty', async () => {
        await page.getByTestId('username').fill('standard_user');
        await expect(page.getByTestId('username')).toHaveValue('standard_user');
      });
      await test.step('2. Click Login: "Password is required"', async () => {
        await page.getByTestId('login-button').click();
        await expect(page).toHaveURL('https://www.saucedemo.com/');
        await expect(page.getByTestId('error')).toHaveText('Epic sadface: Password is required');
      });
    });

    test('LOGIN-04: Login with no username asks for the username', async ({ page }) => {
      await test.step('1. Leave Username empty, type the password', async () => {
        await page.getByTestId('password').fill(PASSWORD);
        await expect(page.getByTestId('password')).toHaveAttribute('type', 'password');
      });
      await test.step('2. Click Login: "Username is required"', async () => {
        await page.getByTestId('login-button').click();
        await expect(page).toHaveURL('https://www.saucedemo.com/');
        await expect(page.getByTestId('error')).toHaveText('Epic sadface: Username is required');
      });
    });

    test('LOGIN-05: Login with a wrong password is refused', async ({ page, browserName }, testInfo) => {
      // Fails in both browsers today, at a different step in each.
      if (browserName === 'firefox') {
        test.fail(true, '#7: the message wraps to three lines and is cut off (step 2)');
      } else {
        test.fail(true, "#1: the red X covers Edge's show-password eye (step 3)");
      }

      await test.step('1. Type standard_user and wrong_password', async () => {
        await page.getByTestId('username').fill('standard_user');
        await page.getByTestId('password').fill('wrong_password');
        await expect(page.getByTestId('password')).toHaveAttribute('type', 'password');
      });
      await test.step('2. Click Login: refused, and the whole message can be read', async () => {
        await page.getByTestId('login-button').click();
        await expect(page).toHaveURL('https://www.saucedemo.com/');
        const message = await recordErrorMessage(page, testInfo, 'Wrong password');
        expect(message.text).toBe('Epic sadface: Username and password do not match any user in this service');
        expect(message.fits, 'the whole message can be read').toBe(true);
      });

      // Step 3 is Edge only: Firefox has no show-password eye.
      if (browserName === 'firefox') return;

      await test.step("3. Edge's show-password eye can be clicked", async () => {
        // Edge draws its eye at the right end of the field while you type.
        // The eye is part of the browser, not the page, so a test can't see
        // it. Instead, check what a click on that spot would reach: the
        // field (the eye works) or the site's red X lying on top of it.
        await page.getByTestId('password').fill('');
        await page.getByTestId('password').pressSequentially('abc');
        const reached = await page.getByTestId('password').evaluate((field) => {
          const box = field.getBoundingClientRect();
          const clicked = document.elementFromPoint(box.right - 9, box.top + box.height / 2);
          if (clicked === field) return 'the Password field';
          if (clicked?.closest('svg.error_icon')) return "the site's red X icon";
          return `something else (${clicked?.tagName.toLowerCase()})`;
        });
        testInfo.annotations.push({ type: 'eye spot', description: `A click where Edge's eye is reaches ${reached}` });
        expect(reached, "a click on Edge's eye reaches the field").toBe('the Password field');
      });
    });

    test("LOGIN-06: Locked-out user can't log in and is told why", async ({ page }, testInfo) => {
      await test.step('1. Type locked_out_user and the password', async () => {
        await page.getByTestId('username').fill('locked_out_user');
        await page.getByTestId('password').fill(PASSWORD);
        await expect(page.getByTestId('password')).toHaveAttribute('type', 'password');
      });
      await test.step('2. Click Login: "this user has been locked out"', async () => {
        await page.getByTestId('login-button').click();
        await expect(page).toHaveURL('https://www.saucedemo.com/');
        await expect(page.getByTestId('error')).toHaveText('Epic sadface: Sorry, this user has been locked out.');
        await recordErrorMessage(page, testInfo, 'Locked out');
      });
      await test.step('3. Go to /inventory.html: the product list does not open', async () => {
        await page.goto('/inventory.html');
        await expect(page).toHaveURL('https://www.saucedemo.com/');
        await expect(page.getByTestId('error')).toHaveText(/when you are logged in/);
        // The written case only asks for a message here, not the whole
        // message, so whether it fits is recorded but not checked (#3).
        await recordErrorMessage(page, testInfo, '/inventory.html');
      });
    });
  });
});
