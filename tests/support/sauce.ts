import { expect, type Page, type TestInfo } from '@playwright/test';

// Shared steps and page parts for the Sauce Demo tests, used by every spec
// file. page.getByTestId('x') finds the element with data-test="x" (set up in
// playwright.config.ts).

export const PASSWORD = 'secret_sauce';

// ---------------------------------------------------------------------------
// Log in and log out
// ---------------------------------------------------------------------------

/** Log in from the login page and wait for the product list. */
export async function login(page: Page, user: string) {
  await page.goto('/');
  await page.getByTestId('username').fill(user);
  await page.getByTestId('password').fill(PASSWORD);
  await page.getByTestId('login-button').click();
  await expect(page).toHaveURL(/\/inventory\.html$/);
}

/** Menu > Logout, and wait for the login page. */
export async function logout(page: Page) {
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.getByTestId('logout-sidebar-link').click();
  await expect(page).toHaveURL('https://www.saucedemo.com/');
}

// ---------------------------------------------------------------------------
// The red error message on the login page
// ---------------------------------------------------------------------------

/**
 * Measure the login page's error message against the red box around it.
 *
 * The red box is a fixed 45px tall, and each line of text is about 20px. Two
 * lines fit; a third spills out above and below the box as white text on a
 * white page, so it can't be read (#3, #7). `fits` is true when all of the
 * text is inside the box.
 */
export async function measureErrorMessage(page: Page) {
  const message = page.getByTestId('error');
  await expect(message).toBeVisible();

  // This part runs inside the browser, where the page's layout can be measured.
  return message.evaluate((element) => {
    const redBox = element.parentElement!.getBoundingClientRect();
    const textRange = document.createRange();
    textRange.selectNodeContents(element);
    const text = textRange.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
    return {
      text: element.textContent ?? '',
      lines: Math.round(text.height / lineHeight),
      boxHeight: Math.round(redBox.height),
      textHeight: Math.round(text.height),
      // Allow 1px either way for rounding.
      fits: text.top >= redBox.top - 1 && text.bottom <= redBox.bottom + 1,
    };
  });
}

/**
 * Measure the error message (see above), and record it in the report: its
 * exact text, whether it fits, and a picture of the login form.
 */
export async function recordErrorMessage(page: Page, testInfo: TestInfo, label: string) {
  const m = await measureErrorMessage(page);
  const fitsOrNot = m.fits ? 'fits' : 'cut off';
  testInfo.annotations.push({
    type: 'message',
    description: `${label}: "${m.text}" (${m.lines} lines, text ${m.textHeight}px in a ${m.boxHeight}px box, ${fitsOrNot})`,
  });
  await testInfo.attach(`${label} - login form`, {
    body: await page.locator('.login-box').screenshot(),
    contentType: 'image/png',
  });
  return m;
}

// ---------------------------------------------------------------------------
// Products and the cart
// ---------------------------------------------------------------------------

/** The six products, top to bottom on the list, and their prices (test-cases.md, Cart section). */
export const PRODUCTS = [
  { name: 'Sauce Labs Backpack', price: '$29.99' },
  { name: 'Sauce Labs Bike Light', price: '$9.99' },
  { name: 'Sauce Labs Bolt T-Shirt', price: '$15.99' },
  { name: 'Sauce Labs Fleece Jacket', price: '$49.99' },
  { name: 'Sauce Labs Onesie', price: '$7.99' },
  { name: 'Test.allTheThings() T-Shirt (Red)', price: '$15.99' },
] as const;

/** One of the product names above. A misspelt name is flagged by the editor. */
export type ProductName = (typeof PRODUCTS)[number]['name'];

export function priceOf(name: ProductName) {
  return PRODUCTS.find((product) => product.name === name)!.price;
}

/**
 * A product's "Add to cart" and "Remove" buttons on the product list. The
 * site names them after the product: "Sauce Labs Bike Light" has
 * data-test="add-to-cart-sauce-labs-bike-light".
 */
export function addButton(page: Page, name: ProductName) {
  return page.getByTestId(`add-to-cart-${name.toLowerCase().replaceAll(' ', '-')}`);
}
export function removeButton(page: Page, name: ProductName) {
  return page.getByTestId(`remove-${name.toLowerCase().replaceAll(' ', '-')}`);
}

/** The cart icon (top right), and the number on it. */
export const cartIcon = (page: Page) => page.getByTestId('shopping-cart-link');
export const cartBadge = (page: Page) => page.getByTestId('shopping-cart-badge');

/**
 * The items listed on the cart page. The checkout overview lists its items
 * the same way, so these work there too.
 */
export const listedItems = (page: Page) => page.getByTestId('cart-list').getByTestId('inventory-item');

export function listedItem(page: Page, name: ProductName) {
  return listedItems(page).filter({ has: page.getByTestId('inventory-item-name').filter({ hasText: name }) });
}

/** The product is listed once, with quantity 1, at its price. */
export async function expectListed(page: Page, name: ProductName) {
  const item = listedItem(page, name);
  await expect(item).toHaveCount(1);
  await expect(item.getByTestId('item-quantity')).toHaveText('1');
  await expect(item.getByTestId('inventory-item-price')).toHaveText(priceOf(name));
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

/** The three fields on "Checkout: Your Information" (their data-test names). */
export type CustomerField = 'firstName' | 'lastName' | 'postalCode';
const CUSTOMER_FIELDS: CustomerField[] = ['firstName', 'lastName', 'postalCode'];

/** The valid data set (test-cases.md, Checkout section). */
export const VALID_CUSTOMER = { firstName: 'Test', lastName: 'Customer', postalCode: '12345' };

/**
 * The checkout precondition: add the items from the product list, open the
 * cart and click Checkout. Ends on "Checkout: Your Information" with every
 * field empty.
 */
export async function startCheckout(page: Page, items: ProductName[]) {
  for (const name of items) {
    await addButton(page, name).click();
  }
  await cartIcon(page).click();
  await page.getByTestId('checkout').click();
  await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');
  for (const field of CUSTOMER_FIELDS) {
    await expect(page.getByTestId(field)).toHaveValue('');
  }
}

/**
 * Type into the information page and check each value shows. A field that
 * isn't given is left empty, for example:
 *   fillCustomer(page, { lastName: 'Customer', postalCode: '12345' })
 */
export async function fillCustomer(page: Page, values: { [field in CustomerField]?: string }) {
  for (const field of CUSTOMER_FIELDS) {
    const value = values[field];
    if (value === undefined) continue;
    await page.getByTestId(field).fill(value);
    await expect(page.getByTestId(field)).toHaveValue(value);
  }
}
