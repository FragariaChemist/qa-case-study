import { expect, type Page, type TestInfo } from '@playwright/test';

export const PASSWORD = 'secret_sauce';

/** Log in from the login page and wait for the product list. */
export async function login(page: Page, user = 'standard_user') {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill(user);
  await page.locator('[data-test="password"]').fill(PASSWORD);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/\/inventory\.html$/);
}

/** Menu > Logout. */
export async function logout(page: Page) {
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.locator('[data-test="logout-sidebar-link"]').click();
  await expect(page).toHaveURL('https://www.saucedemo.com/');
}

/**
 * Measure the login error message against the red box around it.
 * The box is a fixed height, so a long message spills out above and below it
 * as white text on a white page (#3, #7). "fits" is true when every line of
 * the text is inside the red box.
 */
export async function measureErrorMessage(page: Page) {
  const message = page.locator('[data-test="error"]');
  await expect(message).toBeVisible();
  return message.evaluate((el) => {
    const box = el.parentElement!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    const text = range.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
    return {
      text: el.textContent ?? '',
      lines: Math.round(text.height / lineHeight),
      boxHeight: Math.round(box.height),
      textHeight: Math.round(text.height),
      fits: text.top >= box.top - 1 && text.bottom <= box.bottom + 1,
    };
  });
}

/** Record the message and a picture of the login form in the report. */
export async function recordErrorMessage(page: Page, testInfo: TestInfo, label: string) {
  const m = await measureErrorMessage(page);
  testInfo.annotations.push({
    type: 'message',
    description: `${label}: "${m.text}" (${m.lines} lines, text ${m.textHeight}px in a ${m.boxHeight}px box, ${m.fits ? 'fits' : 'cut off'})`,
  });
  await testInfo.attach(`${label} - login form`, {
    body: await page.locator('.login-box').screenshot(),
    contentType: 'image/png',
  });
  return m;
}
