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

/** The six products and their prices (test-cases.md, Cart section). */
export const PRODUCTS = [
  { name: 'Sauce Labs Backpack', price: '$29.99' },
  { name: 'Sauce Labs Bike Light', price: '$9.99' },
  { name: 'Sauce Labs Bolt T-Shirt', price: '$15.99' },
  { name: 'Sauce Labs Fleece Jacket', price: '$49.99' },
  { name: 'Sauce Labs Onesie', price: '$7.99' },
  { name: 'Test.allTheThings() T-Shirt (Red)', price: '$15.99' },
] as const;

export type ProductName = (typeof PRODUCTS)[number]['name'];

/** The site's id for a product's buttons, e.g. "sauce-labs-bike-light". */
const slug = (name: ProductName) => name.toLowerCase().replace(/ /g, '-');

/** A product's "Add to cart" / "Remove" button on the product list. */
export const addButton = (page: Page, name: ProductName) => page.locator(`[data-test="add-to-cart-${slug(name)}"]`);
export const removeButton = (page: Page, name: ProductName) => page.locator(`[data-test="remove-${slug(name)}"]`);

/** The number on the cart icon, and the icon itself. */
export const cartBadge = (page: Page) => page.locator('[data-test="shopping-cart-badge"]');
export const cartIcon = (page: Page) => page.locator('[data-test="shopping-cart-link"]');

/** The rows of the cart page. */
export const cartRows = (page: Page) => page.locator('[data-test="cart-list"] [data-test="inventory-item"]');
export const cartRow = (page: Page, name: ProductName) =>
  cartRows(page).filter({ has: page.locator('[data-test="inventory-item-name"]', { hasText: name }) });

/** One cart row shows the product once, at its price, quantity 1. */
export async function expectInCart(page: Page, name: ProductName) {
  const row = cartRow(page, name);
  await expect(row).toHaveCount(1);
  await expect(row.locator('[data-test="item-quantity"]')).toHaveText('1');
  const price = PRODUCTS.find((p) => p.name === name)!.price;
  await expect(row.locator('[data-test="inventory-item-price"]')).toHaveText(price);
}

/** The valid data set for the checkout information page. */
export const VALID_CUSTOMER = { firstName: 'Test', lastName: 'Customer', postalCode: '12345' };

export const checkoutField = (page: Page, field: keyof typeof VALID_CUSTOMER) => page.locator(`[data-test="${field}"]`);

/**
 * Checkout common precondition: add the items from the product list, open
 * the cart and click Checkout. Ends on "Checkout: Your Information" with
 * every field empty.
 */
export async function startCheckout(page: Page, items: ProductName[]) {
  for (const name of items) await addButton(page, name).click();
  await cartIcon(page).click();
  await page.locator('[data-test="checkout"]').click();
  await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Your Information');
  for (const field of Object.keys(VALID_CUSTOMER) as (keyof typeof VALID_CUSTOMER)[]) {
    await expect(checkoutField(page, field)).toHaveValue('');
  }
}

/** Type the given values into the information page; leave out a field to leave it empty. */
export async function fillCustomer(page: Page, values: Partial<typeof VALID_CUSTOMER>) {
  for (const [field, value] of Object.entries(values) as [keyof typeof VALID_CUSTOMER, string][]) {
    await checkoutField(page, field).fill(value);
    await expect(checkoutField(page, field)).toHaveValue(value);
  }
}
