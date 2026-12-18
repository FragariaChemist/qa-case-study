import { test, expect } from './support/fixtures';
import { expectKnownBugs } from './support/known-bugs';
import {
  PRODUCTS, login, logout, addButton, removeButton, cartBadge, cartIcon, cartRows, cartRow, expectInCart,
} from './support/sauce';

// Written cases: test-cases.md, Cart section (the High cases). Each test
// starts in a new browser context, which matches the "new private window"
// precondition: the cart starts empty. Each test runs once per test user
// (playwright.config.ts) and is marked as expected to fail where the user
// coverage table lists a bug (support/known-bugs.ts).

test.describe('Cart', () => {
  // Common precondition: logged in as standard_user, cart icon has no number.
  test.beforeEach(async ({ page, user }) => {
    await login(page, user);
    await expect(cartBadge(page)).toHaveCount(0);
  });

  test('CART-01: Add an item from the product list', async ({ page, user }) => {
    expectKnownBugs('CART-01', user);
    const item = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Backpack' });
    await test.step('1. Find the Backpack: $29.99 and "Add to cart"', async () => {
      await expect(item.locator('[data-test="inventory-item-price"]')).toHaveText('$29.99');
      await expect(addButton(page, 'Sauce Labs Backpack')).toHaveText('Add to cart');
    });
    await test.step('2. Add it: the button says "Remove", the cart icon shows 1', async () => {
      await addButton(page, 'Sauce Labs Backpack').click();
      await expect(removeButton(page, 'Sauce Labs Backpack')).toHaveText('Remove');
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('3. Open the cart: only the Backpack, quantity 1, $29.99', async () => {
      await cartIcon(page).click();
      await expect(cartRows(page)).toHaveCount(1);
      await expectInCart(page, 'Sauce Labs Backpack');
    });
  });

  test('CART-02: Add an item from its product page', async ({ page, user }) => {
    expectKnownBugs('CART-02', user);
    await test.step("1. Click the Bike Light's name: its own page opens", async () => {
      await page.locator('[data-test="inventory-item-name"]', { hasText: 'Sauce Labs Bike Light' }).click();
      await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
      // The address changes before the page is drawn: wait for the product page itself.
      await expect(page.locator('[data-test="back-to-products"]')).toBeVisible();
      await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Bike Light');
      await expect(page.locator('[data-test="item-sauce-labs-bike-light-img"]')).toBeVisible();
      await expect(page.locator('[data-test="inventory-item-desc"]')).not.toBeEmpty();
      await expect(page.locator('[data-test="inventory-item-price"]')).toHaveText('$9.99');
      await expect(page.locator('[data-test="add-to-cart"]')).toHaveText('Add to cart');
    });
    await test.step('2. Add to cart: the button says "Remove", the cart icon shows 1', async () => {
      await page.locator('[data-test="add-to-cart"]').click();
      await expect(page.locator('[data-test="remove"]')).toHaveText('Remove');
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('3. Back to products: "Remove" under the Bike Light, still 1', async () => {
      await page.locator('[data-test="back-to-products"]').click();
      await expect(removeButton(page, 'Sauce Labs Bike Light')).toBeVisible();
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('4. Open the cart: the Bike Light, quantity 1, $9.99', async () => {
      await cartIcon(page).click();
      await expectInCart(page, 'Sauce Labs Bike Light');
    });
  });

  test('CART-03: All six products can be added, and the cart lists them at the right prices', async ({ page, user }) => {
    expectKnownBugs('CART-03', user);
    await test.step('1. Add all six, top to bottom: each says "Remove", the count reaches 6', async () => {
      for (const [i, p] of PRODUCTS.entries()) {
        await addButton(page, p.name).click();
        await expect(removeButton(page, p.name)).toHaveText('Remove');
        await expect(cartBadge(page)).toHaveText(String(i + 1));
      }
    });
    await test.step('2. Open the cart: all six, quantity 1, right prices', async () => {
      await cartIcon(page).click();
      await expect(cartRows(page)).toHaveCount(6);
      for (const p of PRODUCTS) await expectInCart(page, p.name);
    });
  });

  test('CART-04: Remove an item on the cart page', async ({ page, user }) => {
    expectKnownBugs('CART-04', user);
    await addButton(page, 'Sauce Labs Backpack').click();
    await addButton(page, 'Sauce Labs Onesie').click();

    await test.step('1. Open the cart: the Backpack and the Onesie, count 2', async () => {
      await cartIcon(page).click();
      await expect(cartRows(page)).toHaveCount(2);
      await expectInCart(page, 'Sauce Labs Backpack');
      await expectInCart(page, 'Sauce Labs Onesie');
      await expect(cartBadge(page)).toHaveText('2');
    });
    await test.step('2. Remove the Onesie: the Backpack stays, count 1', async () => {
      await removeButton(page, 'Sauce Labs Onesie').click();
      await expect(cartRow(page, 'Sauce Labs Onesie')).toHaveCount(0);
      await expectInCart(page, 'Sauce Labs Backpack');
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('3. Continue Shopping: Onesie "Add to cart", Backpack "Remove"', async () => {
      await page.locator('[data-test="continue-shopping"]').click();
      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(addButton(page, 'Sauce Labs Onesie')).toBeVisible();
      await expect(removeButton(page, 'Sauce Labs Backpack')).toBeVisible();
    });
  });

  test('CART-05: Remove an item on the product list', async ({ page, user }) => {
    expectKnownBugs('CART-05', user);
    await addButton(page, 'Sauce Labs Backpack').click();
    await addButton(page, 'Sauce Labs Onesie').click();

    await test.step('1. Remove the Onesie on the list: "Add to cart" again, count 1', async () => {
      await removeButton(page, 'Sauce Labs Onesie').click();
      await expect(addButton(page, 'Sauce Labs Onesie')).toHaveText('Add to cart');
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('2. Open the cart: only the Backpack', async () => {
      await cartIcon(page).click();
      await expect(cartRows(page)).toHaveCount(1);
      await expectInCart(page, 'Sauce Labs Backpack');
    });
  });

  test('CART-10: The cart belongs to the user: the next user starts with an empty cart', async ({ page, user }) => {
    expectKnownBugs('CART-10', user);
    // The second customer is visual_user, or standard_user when the first one is visual_user.
    const secondUser = user === 'visual_user' ? 'standard_user' : 'visual_user';

    await test.step('1. Add the Backpack and the Bike Light: count 2', async () => {
      await addButton(page, 'Sauce Labs Backpack').click();
      await addButton(page, 'Sauce Labs Bike Light').click();
      await expect(cartBadge(page)).toHaveText('2');
    });
    await test.step(`2. Log out, log in as ${secondUser}: no count, all "Add to cart"`, async () => {
      await logout(page);
      await login(page, secondUser);
      await expect(cartBadge(page)).toHaveCount(0);
      for (const p of PRODUCTS) await expect(addButton(page, p.name)).toBeVisible();
    });
    await test.step('3. Open the cart: it is empty', async () => {
      await cartIcon(page).click();
      await expect(cartRows(page)).toHaveCount(0);
    });
  });

  test('CART-11: Checkout from the cart opens the information page', async ({ page, user }) => {
    expectKnownBugs('CART-11', user);
    await addButton(page, 'Sauce Labs Backpack').click();

    await test.step('1. Open the cart: the Backpack and a Checkout button', async () => {
      await cartIcon(page).click();
      await expectInCart(page, 'Sauce Labs Backpack');
      await expect(page.locator('[data-test="checkout"]')).toBeVisible();
    });
    await test.step('2. Checkout: "Your Information" opens with empty fields', async () => {
      await page.locator('[data-test="checkout"]').click();
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
      await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Your Information');
      for (const field of ['firstName', 'lastName', 'postalCode']) {
        await expect(page.locator(`[data-test="${field}"]`)).toHaveValue('');
      }
    });
  });

  test("CART-12: Checkout can't be started with an empty cart", async ({ page, user }) => {
    expectKnownBugs('CART-12', user);

    await test.step('1. Open the cart: no items', async () => {
      await cartIcon(page).click();
      await expect(cartRows(page)).toHaveCount(0);
    });
    await test.step("2. Checkout doesn't start: the button is disabled, or the cart page stays", async () => {
      const checkout = page.locator('[data-test="checkout"]');
      if (await checkout.isDisabled()) return;
      await checkout.click();
      await expect(page, 'checkout should not start with an empty cart').toHaveURL(/\/cart\.html$/);
    });
  });
});
